import { Injectable } from '@nestjs/common';

export const VIRUS_SCANNER = Symbol('VIRUS_SCANNER');

export interface ScanResult {
  clean: boolean;
  reason?: string;
}

export interface VirusScanner {
  scan(buffer: Buffer, filename: string): Promise<ScanResult>;
}

/**
 * Local/MVP placeholder virus scanner hook. Production deployments can bind
 * a ClamAV or cloud malware scanner implementation behind VIRUS_SCANNER.
 */
@Injectable()
export class NoopDevVirusScanner implements VirusScanner {
  async scan(_buffer: Buffer, _filename: string): Promise<ScanResult> {
    return { clean: true };
  }
}
