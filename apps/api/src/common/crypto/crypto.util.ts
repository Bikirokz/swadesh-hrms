import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from 'node:crypto';

const AES_ALGO = 'aes-256-gcm';
const IV_BYTES = 12;

export function encryptAesGcm(plaintext: string, hexKey: string): string {
  const key = Buffer.from(hexKey, 'hex');
  if (key.length !== 32) {
    throw new Error('BANK_ENCRYPTION_KEY must decode to 32 bytes');
  }
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(AES_ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptAesGcm(payload: string, hexKey: string): string {
  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format');
  }
  const [ivHex, tagHex, dataHex] = parts;
  const key = Buffer.from(hexKey, 'hex');
  if (key.length !== 32) {
    throw new Error('BANK_ENCRYPTION_KEY must decode to 32 bytes');
  }
  const decipher = createDecipheriv(AES_ALGO, key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export function maskBankAccount(accountNo: string | null | undefined): string | null {
  if (!accountNo) return null;
  const trimmed = accountNo.trim();
  if (trimmed.length <= 4) return '****';
  return `${'*'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

export function sha256Hex(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

export function generateRandomHex(bytes = 32): string {
  return randomBytes(bytes).toString('hex');
}

export function generateOtp6(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function generateTempPassword(length = 12): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const all = `${letters}${digits}`;
  const chars = [
    letters[randomInt(0, letters.length)],
    digits[randomInt(0, digits.length)],
  ];
  for (let i = 2; i < length; i++) {
    chars.push(all[randomInt(0, all.length)]);
  }
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function validatePasswordPolicy(password: string): boolean {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

/**
 * Neutralises CSV formula injection for cells starting with =, +, -, @, tab, or CR.
 */
export function neutralizeCsvCell(value: string): string {
  const str = String(value ?? '');
  const trimmed = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(trimmed)) {
    return `"${trimmed.replace(/"/g, '""')}"`;
  }
  return trimmed;
}

/**
 * Detects file MIME strictly from magic bytes (never extension or client MIME).
 * Supports only PDF, JPEG, and PNG per Roadmap Section 6.4.
 */
export function detectAllowedDocumentMime(
  buffer: Buffer,
): 'application/pdf' | 'image/jpeg' | 'image/png' | null {
  if (buffer.length >= 5) {
    // %PDF-
    if (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d
    ) {
      return 'application/pdf';
    }
  }
  if (buffer.length >= 3) {
    // FF D8 FF (JPEG)
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return 'image/jpeg';
    }
  }
  if (buffer.length >= 8) {
    // 89 50 4E 47 0D 0A 1A 0A (PNG)
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return 'image/png';
    }
  }
  return null;
}

export function sanitizeFilename(raw: string): string {
  const base = raw.split(/[/\\]/).pop() ?? 'file';
  const cleaned = base
    .replace(/[^\w.\- ()]/g, '_')
    .replace(/\.{2,}/g, '.')
    .trim()
    .slice(0, 180);
  return cleaned || 'file';
}

export function getCompanyLocalDate(timeZone = 'Asia/Kolkata', now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function getRequestIp(req: {
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
}): string | null {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip ?? null;
}

export function getCorrelationId(req: {
  headers?: Record<string, string | string[] | undefined>;
}): string | null {
  const cid = req.headers?.['x-correlation-id'];
  if (typeof cid === 'string' && cid.trim()) return cid.trim();
  return null;
}
