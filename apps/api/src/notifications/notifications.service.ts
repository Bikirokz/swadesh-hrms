import {
  Controller,
  Get,
  Global,
  HttpCode,
  HttpStatus,
  Inject,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { ERROR_CODES } from '@hrms/shared';
import { CurrentUser } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import {
  NoopDevPushGateway,
  PUSH_GATEWAY,
  type PushGateway,
} from './push-gateway.interface.js';

export interface CreateNotificationInput {
  userId: string;
  title: string;
  body: string;
  entityType: string;
  entityId?: string | null;
}

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(PUSH_GATEWAY) private readonly pushGateway: PushGateway,
  ) {}

  async create(
    input: CreateNotificationInput,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const client = tx ?? this.prisma;
    await client.notification.create({
      data: {
        userId: input.userId,
        title: input.title,
        body: input.body,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
      },
    });
    if (!tx) {
      await this.pushGateway.send(input).catch(() => undefined);
    }
  }

  async notifyPush(input: CreateNotificationInput): Promise<void> {
    await this.pushGateway.send(input).catch(() => undefined);
  }

  async listForUser(userId: string, limit = 50) {
    const items = await this.prisma.notification.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: Math.min(100, Math.max(1, limit)),
    });
    return {
      items: items.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        entityType: n.entityType,
        entityId: n.entityId,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
    };
  }

  async markRead(userId: string, notificationId: string) {
    const existing = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.NOT_FOUND,
        message: 'Notification not found',
        details: {},
      });
    }
    const updated = await this.prisma.notification.update({
      where: { id: notificationId },
      data: { readAt: existing.readAt ?? new Date() },
    });
    return {
      id: updated.id,
      readAt: updated.readAt ? updated.readAt.toISOString() : null,
    };
  }
}

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List own in-app notifications' })
  async list(@CurrentUser() user: AuthUser) {
    return this.notifications.listForUser(user.id);
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOperation({ summary: 'Mark own notification as read' })
  async markRead(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.notifications.markRead(user.id, id);
  }
}

@Global()
@Module({
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    {
      provide: PUSH_GATEWAY,
      useClass: NoopDevPushGateway,
    },
  ],
  exports: [NotificationsService, PUSH_GATEWAY],
})
export class NotificationsModule {}
