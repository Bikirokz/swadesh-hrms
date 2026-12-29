import {
  constantTimeEquals,
  decryptAesGcm,
  detectAllowedDocumentMime,
  encryptAesGcm,
  generateOtp6,
  generateTempPassword,
  maskBankAccount,
  neutralizeCsvCell,
  sanitizeFilename,
  validatePasswordPolicy,
} from '../../src/common/crypto/crypto.util.js';

describe('Phase 1 Crypto, Validation, Magic-Byte & CSV Utilities', () => {
  const testHexKey =
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

  it('encrypts and decrypts bank account numbers with AES-256-GCM and masks last 4', () => {
    const acct = '12345678901234';
    const enc = encryptAesGcm(acct, testHexKey);
    expect(enc).not.toContain(acct);
    expect(enc.split(':')).toHaveLength(3);
    expect(decryptAesGcm(enc, testHexKey)).toBe(acct);
    expect(maskBankAccount(acct)).toBe('**********1234');
    expect(maskBankAccount('1234')).toBe('****');
    expect(maskBankAccount(null)).toBeNull();
  });

  it('enforces password policy and generates compliant temp passwords & 6-digit OTPs', () => {
    expect(validatePasswordPolicy('short1')).toBe(false);
    expect(validatePasswordPolicy('onlyletters')).toBe(false);
    expect(validatePasswordPolicy('123456789')).toBe(false);
    expect(validatePasswordPolicy('ValidPass1')).toBe(true);

    for (let i = 0; i < 20; i++) {
      expect(validatePasswordPolicy(generateTempPassword(12))).toBe(true);
      expect(generateOtp6()).toMatch(/^\d{6}$/);
    }
  });

  it('performs constant-time comparison', () => {
    expect(constantTimeEquals('abc123', 'abc123')).toBe(true);
    expect(constantTimeEquals('abc123', 'abc124')).toBe(false);
    expect(constantTimeEquals('short', 'muchlonger')).toBe(false);
  });

  it('neutralises CSV formula injection cells', () => {
    expect(neutralizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(neutralizeCsvCell('+1+2')).toBe("'+1+2");
    expect(neutralizeCsvCell('-100')).toBe("'-100");
    expect(neutralizeCsvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(neutralizeCsvCell('normal text')).toBe('normal text');
  });

  it('validates file magic bytes strictly for PDF, JPEG, and PNG', () => {
    expect(detectAllowedDocumentMime(Buffer.from('%PDF-1.4 sample'))).toBe(
      'application/pdf',
    );
    expect(
      detectAllowedDocumentMime(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00])),
    ).toBe('image/jpeg');
    expect(
      detectAllowedDocumentMime(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]),
      ),
    ).toBe('image/png');
    // MZ executable renamed to .pdf must be rejected
    expect(detectAllowedDocumentMime(Buffer.from('MZ\x90\x00fake-pdf'))).toBeNull();
    expect(detectAllowedDocumentMime(Buffer.from('plain text'))).toBeNull();
  });

  it('sanitizes filenames against path traversal', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFilename('C:\\temp\\my doc?.pdf')).toBe('my doc_.pdf');
  });
});
