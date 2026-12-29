import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import {
  FilePurpose,
  PayrollRunStatus,
  Role,
} from '@prisma/client';
import { Queue, Worker } from 'bullmq';
import {
  AUDIT_ACTIONS,
  DEFAULT_CURRENCY,
  ERROR_CODES,
  SETTING_KEYS,
} from '@hrms/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { AppLoggerService } from '../common/logging/app-logger.service.js';
import { S3StorageService } from '../files/s3-storage.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import {
  MESSAGE_GATEWAY,
  type MessageGateway,
} from '../messaging/message-gateway.interface.js';
import {
  decryptAesGcm,
  maskBankAccount,
  sha256Hex,
} from '../common/crypto/crypto.util.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import {
  dayUnitsToDecimalStr,
  decimalToDayUnits,
  formatMonthShortYear,
  toSafePaise,
} from '../payroll/payroll-calc.util.js';
import type { PayrollAuditMeta } from '../payroll/payroll.service.js';
import { PayslipPdfService } from './payslip-pdf.service.js';
import { renderPayslipHtml } from './payslip-template.util.js';

export const PAYSLIP_PDF_QUEUE = 'payslip-pdf';

@Injectable()
export class PayslipService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new AppLoggerService();
  private queue: Queue | null = null;
  private worker: Worker | null = null;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(SettingsService) private readonly settings: SettingsService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
    @Inject(S3StorageService) private readonly storage: S3StorageService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(MESSAGE_GATEWAY) private readonly messageGateway: MessageGateway,
    @Inject(PayslipPdfService) private readonly pdf: PayslipPdfService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.config.nodeEnv === 'test') return;
    try {
      const connection = { url: this.config.redisUrl };
      this.queue = new Queue(PAYSLIP_PDF_QUEUE, { connection });
      this.worker = new Worker(
        PAYSLIP_PDF_QUEUE,
        async (job) => {
          const { runId, actorId, correlationId } = job.data as {
            runId: string;
            actorId: string;
            correlationId?: string | null;
          };
          return this.generateRunPayslips(runId, { actorId, correlationId });
        },
        { connection, concurrency: 1 },
      );
      this.worker.on('failed', (job, err) => {
        this.logger.error(
          { event: 'PAYSLIP_PDF_JOB_FAILED', jobId: job?.id, error: err.message },
          err.stack,
          'PayslipService',
        );
      });
    } catch (err) {
      this.logger.error(
        {
          event: 'PAYSLIP_QUEUE_INIT_FAILED',
          error: err instanceof Error ? err.message : String(err),
        },
        undefined,
        'PayslipService',
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close().catch(() => undefined);
    await this.queue?.close().catch(() => undefined);
  }

  async requestPublishPayslips(runId: string, meta: PayrollAuditMeta) {
    const run = await this.prisma.payrollRun.findFirst({
      where: { id: runId, deletedAt: null },
      include: {
        items: { where: { deletedAt: null }, select: { id: true } },
      },
    });
    if (!run) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Payroll run not found',
        details: {},
      });
    }
    if (run.status === PayrollRunStatus.DRAFT) {
      throw new ConflictException({
        code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
        message: 'Payroll run must be LOCKED before publishing payslips',
        details: { status: run.status },
      });
    }

    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.PAYSLIPS_PUBLISH_REQUESTED,
      entityType: 'payroll_run',
      entityId: runId,
      correlationId: meta.correlationId,
      after: { itemCount: run.items.length },
      ip: meta.ip,
      device: meta.device,
    });

    if (this.queue) {
      await this.queue.add(
        'publish-run',
        { runId, actorId: meta.actorId, correlationId: meta.correlationId },
        {
          jobId: `payslips-${runId}-${Date.now()}`,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: 50,
          removeOnFail: 50,
        },
      );
      return {
        runId,
        queued: true,
        itemCount: run.items.length,
        status: run.status,
      };
    }

    // Fallback when queue unavailable (e.g., NODE_ENV=test)
    const result = await this.generateRunPayslips(runId, meta);
    return {
      runId,
      queued: false,
      ...result,
    };
  }

  async generateRunPayslips(
    runId: string,
    meta: { actorId: string; correlationId?: string | null },
  ): Promise<{ generated: number; skipped: number; failed: number; status: PayrollRunStatus }> {
    const run = await this.prisma.payrollRun.findFirst({
      where: { id: runId, deletedAt: null },
      include: {
        items: {
          where: { deletedAt: null },
          include: {
            user: {
              select: {
                id: true,
                employeeCode: true,
                name: true,
                email: true,
                designation: true,
                dateOfJoining: true,
                bankIfsc: true,
                department: { select: { name: true } },
              },
            },
            payslips: { where: { deletedAt: null }, select: { id: true } },
          },
          orderBy: { user: { employeeCode: 'asc' } },
        },
      },
    });
    if (!run || run.status === PayrollRunStatus.DRAFT) {
      throw new ConflictException({
        code: ERROR_CODES.PAYROLL_LOCK_BLOCKED,
        message: 'Payroll run must be LOCKED or PUBLISHED',
        details: {},
      });
    }

    const companyName = process.env.COMPANY_NAME?.trim() || 'Swadesh HRMS';
    const ym = `${run.year}${String(run.month).padStart(2, '0')}`;
    const periodLabel = formatMonthShortYear(run.year, run.month);
    const publishedNow = new Date();
    const publishedLabel = publishedNow.toISOString().slice(0, 10);

    let generated = 0;
    let skipped = 0;
    let failed = 0;

    for (const item of run.items) {
      if (item.payslips.length > 0) {
        skipped++;
        continue;
      }

      try {
        const payslipNo = `PS-${ym}-${item.user.employeeCode}`;
        let bankMasked = '—';
        if (item.bankSnapshotEnc) {
          try {
            bankMasked =
              maskBankAccount(
                decryptAesGcm(item.bankSnapshotEnc, this.config.bankEncryptionKey),
              ) ?? '—';
          } catch {
            bankMasked = '****';
          }
        }

        const eObj = (item.earnings ?? {}) as Record<string, unknown>;
        const earningsLines: Array<{ label: string; amountPaise: number }> = [
          { label: 'Basic', amountPaise: toSafePaise((eObj.basicPaise ?? 0) as number | string) },
          { label: 'HRA', amountPaise: toSafePaise((eObj.hraPaise ?? 0) as number | string) },
        ];
        if (Array.isArray(eObj.otherAllowances)) {
          for (const a of eObj.otherAllowances as Array<Record<string, unknown>>) {
            earningsLines.push({
              label: String(a.name ?? 'Allowance'),
              amountPaise: toSafePaise((a.amountPaise ?? 0) as number | string),
            });
          }
        }
        const earnAdj = toSafePaise((eObj.earningAdjustmentsPaise ?? 0) as number | string);
        if (earnAdj !== 0) {
          earningsLines.push({ label: 'Earning Adjustments', amountPaise: earnAdj });
        }
        const postLockAdj = toSafePaise((eObj.postLockPaidDaysAdjustmentsPaise ?? 0) as number | string);
        if (postLockAdj !== 0) {
          earningsLines.push({ label: 'Prior-Period Paid Days Adj.', amountPaise: postLockAdj });
        }

        const dObj = (item.deductions ?? {}) as Record<string, unknown>;
        const deductionLines: Array<{ label: string; amountPaise: number }> = [];
        const pushIfPos = (label: string, val: unknown) => {
          const p = toSafePaise((val ?? 0) as number | string);
          if (p > 0) deductionLines.push({ label, amountPaise: p });
        };
        pushIfPos('Provident Fund (PF)', dObj.pfPaise);
        pushIfPos('ESI', dObj.esiPaise);
        pushIfPos('Professional Tax (PT)', dObj.ptPaise);
        pushIfPos('TDS', dObj.tdsPaise);
        if (Array.isArray(dObj.otherDeductions)) {
          for (const d of dObj.otherDeductions as Array<Record<string, unknown>>) {
            pushIfPos(String(d.name ?? 'Deduction'), d.amountPaise);
          }
        }
        pushIfPos('Deduction Adjustments', dObj.deductionAdjustmentsPaise);

        const html = renderPayslipHtml({
          payslipNo,
          companyName,
          year: run.year,
          month: run.month,
          employeeCode: item.user.employeeCode,
          employeeName: item.user.name,
          departmentName: item.user.department?.name ?? 'Unassigned',
          designation: item.user.designation ?? '',
          dateOfJoining: item.user.dateOfJoining.toISOString().slice(0, 10),
          bankAccountMasked: bankMasked,
          bankIfsc: item.user.bankIfsc ?? '—',
          paidDays: dayUnitsToDecimalStr(decimalToDayUnits(item.paidDays)),
          lopDays: dayUnitsToDecimalStr(decimalToDayUnits(item.lopDays)),
          calendarDays: run.calendarDays,
          earningsLines,
          deductionLines,
          reimbursementsAddedPaise: toSafePaise(item.reimbursementsAdded),
          grossPaise: toSafePaise(item.gross),
          totalDeductionsPaise: toSafePaise(item.totalDeductions),
          netPayPaise: toSafePaise(item.netPay),
          paymentStatus: item.paymentStatus,
          utr: item.utr,
          publishedAtLabel: publishedLabel,
        });

        const pdfBuffer = await this.pdf.renderHtmlToPdfBuffer(html);
        const storageKey = `payslips/${run.year}/${String(run.month).padStart(2, '0')}/${item.userId}/${randomUUID()}.pdf`;

        await this.storage.putPrivateObject({
          key: storageKey,
          body: pdfBuffer,
          contentType: 'application/pdf',
        });

        await this.prisma.$transaction(async (tx) => {
          const file = await tx.fileObject.create({
            data: {
              ownerId: item.userId,
              storageKey,
              originalFilename: `${payslipNo}.pdf`,
              mime: 'application/pdf',
              size: pdfBuffer.length,
              sha256: sha256Hex(pdfBuffer),
              purpose: FilePurpose.PAYSLIP,
            },
          });
          await tx.payslip.create({
            data: {
              payrollItemId: item.id,
              fileId: file.id,
              publishedAt: publishedNow,
            },
          });
          await this.notifications.create(
            {
              userId: item.userId,
              title: `Payslip published (${periodLabel})`,
              body: `Your payslip ${payslipNo} is now available to download.`,
              entityType: 'payslip',
              entityId: item.id,
            },
            tx,
          );
        });

        // Best-effort email notification after commit (SMTP failure never rolls back publish)
        if (item.user.email) {
          await this.messageGateway
            .sendEmail({
              to: item.user.email,
              subject: `Payslip Published — ${periodLabel} (${payslipNo})`,
              text: `Hello ${item.user.name},\n\nYour payslip ${payslipNo} for ${periodLabel} has been published. Please sign in to the HRMS portal or mobile app to download it securely.`,
            })
            .catch(() => undefined);
        }

        generated++;
      } catch (err) {
        failed++;
        this.logger.error(
          {
            event: 'PAYSLIP_ITEM_GENERATION_FAILED',
            runId,
            payrollItemId: item.id,
            error: err instanceof Error ? err.message : String(err),
          },
          undefined,
          'PayslipService',
        );
      }
    }

    let finalStatus = run.status;
    if (failed === 0) {
      await this.prisma.payrollRun.update({
        where: { id: runId },
        data: { status: PayrollRunStatus.PUBLISHED },
      });
      finalStatus = PayrollRunStatus.PUBLISHED;
    }

    await this.audit.log({
      actorId: meta.actorId,
      action: AUDIT_ACTIONS.PAYSLIPS_PUBLISHED,
      entityType: 'payroll_run',
      entityId: runId,
      correlationId: meta.correlationId,
      after: { generated, skipped, failed, status: finalStatus },
    });

    return { generated, skipped, failed, status: finalStatus };
  }

  async listOwnPayslips(actor: AuthUser, year?: number) {
    const rows = await this.prisma.payslip.findMany({
      where: {
        deletedAt: null,
        payrollItem: {
          userId: actor.id,
          deletedAt: null,
          ...(year ? { run: { year, deletedAt: null } } : { run: { deletedAt: null } }),
        },
      },
      include: {
        payrollItem: {
          include: {
            run: { select: { month: true, year: true, calendarDays: true } },
            user: { select: { employeeCode: true } },
          },
        },
      },
      orderBy: [
        { payrollItem: { run: { year: 'desc' } } },
        { payrollItem: { run: { month: 'desc' } } },
      ],
    });

    return {
      items: rows.map((p) => {
        const ym = `${p.payrollItem.run.year}${String(p.payrollItem.run.month).padStart(2, '0')}`;
        return {
          id: p.id,
          payslipNo: `PS-${ym}-${p.payrollItem.user.employeeCode}`,
          month: p.payrollItem.run.month,
          year: p.payrollItem.run.year,
          periodLabel: formatMonthShortYear(p.payrollItem.run.year, p.payrollItem.run.month),
          paidDays: dayUnitsToDecimalStr(decimalToDayUnits(p.payrollItem.paidDays)),
          lopDays: dayUnitsToDecimalStr(decimalToDayUnits(p.payrollItem.lopDays)),
          currency: DEFAULT_CURRENCY,
          grossPaise: toSafePaise(p.payrollItem.gross),
          totalDeductionsPaise: toSafePaise(p.payrollItem.totalDeductions),
          reimbursementsAddedPaise: toSafePaise(p.payrollItem.reimbursementsAdded),
          netPayPaise: toSafePaise(p.payrollItem.netPay),
          paymentStatus: p.payrollItem.paymentStatus,
          publishedAt: p.publishedAt.toISOString(),
        };
      }),
    };
  }

  async getDownloadUrl(
    actor: AuthUser,
    payslipId: string,
    disposition: string | undefined,
    meta: PayrollAuditMeta,
  ) {
    const payslip = await this.prisma.payslip.findFirst({
      where: { id: payslipId, deletedAt: null },
      include: {
        file: true,
        payrollItem: {
          select: {
            userId: true,
            run: { select: { year: true, month: true } },
            user: { select: { employeeCode: true } },
          },
        },
      },
    });
    if (!payslip) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Payslip not found',
        details: {},
      });
    }

    // Strict RBAC (Section 2.1): owner OR HR only. Admin & Manager get 403 for others' payslips.
    const isOwner = payslip.payrollItem.userId === actor.id;
    const isHr = actor.role === Role.HR;
    if (!isOwner && !isHr) {
      await this.audit.log({
        actorId: actor.id,
        action: AUDIT_ACTIONS.PAYSLIP_ACCESS_DENIED,
        entityType: 'payslip',
        entityId: payslipId,
        correlationId: meta.correlationId,
        after: { targetUserId: payslip.payrollItem.userId, actorRole: actor.role },
        ip: meta.ip,
        device: meta.device,
      });
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'You are not allowed to access this payslip',
        details: {},
      });
    }

    const disp = disposition === 'inline' ? 'inline' : 'attachment';
    const ttl = Math.min(
      300,
      await this.settings.getNumber(SETTING_KEYS.SIGNED_URL_TTL_SECONDS, 300),
    );
    const ym = `${payslip.payrollItem.run.year}${String(payslip.payrollItem.run.month).padStart(2, '0')}`;
    const filename = `PS-${ym}-${payslip.payrollItem.user.employeeCode}.pdf`;

    await this.audit.log({
      actorId: actor.id,
      action: AUDIT_ACTIONS.PAYSLIP_ACCESSED,
      entityType: 'payslip',
      entityId: payslipId,
      correlationId: meta.correlationId,
      after: { disposition: disp },
      ip: meta.ip,
      device: meta.device,
    });

    return this.storage.getSignedDownloadUrl({
      key: payslip.file.storageKey,
      expiresInSeconds: ttl,
      disposition: disp,
      filename,
    });
  }
}
