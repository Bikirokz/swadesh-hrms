import { Injectable } from '@nestjs/common';

export const PLAY_INTEGRITY_VERIFIER = Symbol('PLAY_INTEGRITY_VERIFIER');

export interface PlayIntegrityResult {
  valid: boolean;
  reason?: string;
}

export interface PlayIntegrityVerifier {
  verify(token: string | undefined, deviceId?: string | null): Promise<PlayIntegrityResult>;
}

/**
 * Default adapter used when require_play_integrity is false or in local/CI environments.
 * Production deployments enabling Play Integrity bind a real server verifier behind this token.
 */
@Injectable()
export class NoopPlayIntegrityVerifier implements PlayIntegrityVerifier {
  async verify(token: string | undefined): Promise<PlayIntegrityResult> {
    if (!token || !token.trim()) {
      return { valid: false, reason: 'Play Integrity token is required' };
    }
    return { valid: true };
  }
}
