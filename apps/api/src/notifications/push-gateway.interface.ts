import { Injectable } from '@nestjs/common';

export const PUSH_GATEWAY = Symbol('PUSH_GATEWAY');

export interface PushPayload {
  userId: string;
  title: string;
  body: string;
  entityType: string;
  entityId?: string | null;
}

export interface PushGateway {
  send(payload: PushPayload): Promise<void>;
}

/**
 * Approved Phase 3 stub adapter. Live Firebase Cloud Messaging requires a separate
 * ADR and Project Owner approval before installing Firebase dependencies or credentials.
 */
@Injectable()
export class NoopDevPushGateway implements PushGateway {
  async send(_payload: PushPayload): Promise<void> {
    // Intentionally no-op in Phase 3.
  }
}
