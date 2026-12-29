import { Inject, Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { AppConfigService } from '../config/app-config.service.js';
import type {
  EmailMessage,
  MessageGateway,
  SmsMessage,
} from './message-gateway.interface.js';

@Injectable()
export class DevMessageGatewayService implements MessageGateway {
  private readonly logger = new Logger(DevMessageGatewayService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(@Inject(AppConfigService) private readonly config: AppConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.smtp.host,
      port: this.config.smtp.port,
      secure: false,
    });
  }

  async sendEmail(message: EmailMessage): Promise<void> {
    await this.transporter.sendMail({
      from: this.config.smtp.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    this.logger.log({
      event: 'EMAIL_DISPATCHED',
      toDomain: message.to.split('@')[1] ?? 'unknown',
      subject: message.subject,
    });
  }

  async sendSms(message: SmsMessage): Promise<void> {
    // Local dev console stub: never log OTP or password contents.
    this.logger.log({
      event: 'SMS_STUB_DISPATCHED',
      recipientSuffix: message.to.slice(-4),
      length: message.body.length,
    });
  }
}
