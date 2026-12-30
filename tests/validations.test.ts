import { describe, it, expect } from 'vitest';
import {
  contributionMetadataSchema,
  detectFileTypeFromBytes,
  generateReferenceId,
} from '../src/lib/validations/contribution';
import { checkRateLimit } from '../src/lib/rate-limit';
import { slugify } from '../src/lib/utils';

describe('RGPVERSE Validation & Security Helpers', () => {
  it('detects valid JPEG magic bytes and rejects spoofed text files', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(detectFileTypeFromBytes(jpegHeader)).toBe('image/jpeg');

    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectFileTypeFromBytes(pngHeader)).toBe('image/png');

    const pdfHeader = Buffer.from('%PDF-1.7\n%....');
    expect(detectFileTypeFromBytes(pdfHeader)).toBe('application/pdf');

    const maliciousScript = Buffer.from('<script>alert(1)</script>');
    expect(detectFileTypeFromBytes(maliciousScript)).toBeNull();
  });

  it('generates valid RGPV reference IDs', () => {
    const ref = generateReferenceId();
    expect(ref).toMatch(/^RGPV-\d{4}-[A-F0-9]{8}$/);
  });

  it('validates contribution metadata and requires confirmation', () => {
    const validUuid = '11111111-1111-4111-8111-111111111111';
    const ok = contributionMetadataSchema.safeParse({
      academicYearId: validUuid,
      branchId: validUuid,
      semesterId: validUuid,
      subjectId: validUuid,
      examinationTypeId: validUuid,
      examYear: 2024,
      confirmed: true,
    });
    expect(ok.success).toBe(true);

    const missingConfirm = contributionMetadataSchema.safeParse({
      academicYearId: validUuid,
      branchId: validUuid,
      semesterId: validUuid,
      subjectId: validUuid,
      examinationTypeId: validUuid,
      examYear: 2024,
      confirmed: false,
    });
    expect(missingConfirm.success).toBe(false);
  });

  it('enforces sliding-window rate limits', () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it('slugifies subject codes cleanly', () => {
    expect(slugify('CS-501 Theory of Computation')).toBe(
      'cs-501-theory-of-computation'
    );
  });
});
