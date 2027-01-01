import { describe, it, expect } from 'vitest';
import {
  contributionMetadataSchema,
  detectFileTypeFromBytes,
  generateReferenceId,
  MAX_FILE_SIZE_BYTES,
  validateSubAdminUploadFile,
} from '../src/lib/validations/contribution';
import { resolveFirstYearSubjects } from '../src/lib/first-year';
import { sortSubjectsByCode } from '../src/lib/subject-sort';
import { MOCK_SUBJECTS } from '../src/lib/mock/data';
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

  it('validates Sub-Admin uploads for PDF, JPG, JPEG, and PNG and rejects spoofed or oversized files', () => {
    const pdfBuf = Buffer.from('%PDF-1.7\n%sample');
    const jpgBuf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webpBuf = Buffer.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    const scriptBuf = Buffer.from('<script>alert(1)</script>');

    expect(validateSubAdminUploadFile('paper.pdf', 'application/pdf', pdfBuf)).toEqual({
      ok: true,
      mime: 'application/pdf',
      extension: 'pdf',
    });
    expect(validateSubAdminUploadFile('page1.jpg', 'image/jpeg', jpgBuf)).toEqual({
      ok: true,
      mime: 'image/jpeg',
      extension: 'jpg',
    });
    expect(validateSubAdminUploadFile('page2.JPEG', 'image/jpeg', jpgBuf)).toEqual({
      ok: true,
      mime: 'image/jpeg',
      extension: 'jpeg',
    });
    expect(validateSubAdminUploadFile('scan.png', 'image/png', pngBuf)).toEqual({
      ok: true,
      mime: 'image/png',
      extension: 'png',
    });

    // Spoofed MIME / mismatched extension / unsupported WebP / oversized
    expect(validateSubAdminUploadFile('evil.pdf', 'application/pdf', scriptBuf).ok).toBe(false);
    expect(validateSubAdminUploadFile('fake.jpg', 'image/jpeg', pngBuf).ok).toBe(false);
    expect(validateSubAdminUploadFile('scan.png', 'application/pdf', pngBuf).ok).toBe(false);
    expect(validateSubAdminUploadFile('photo.webp', 'image/webp', webpBuf).ok).toBe(false);

    const oversized = Buffer.alloc(MAX_FILE_SIZE_BYTES + 1);
    oversized.set(pdfBuf, 0);
    expect(validateSubAdminUploadFile('huge.pdf', 'application/pdf', oversized).ok).toBe(false);
  });

  it('resolves all 10 First Year Group A & B subjects without duplicates', () => {
    const resolved = resolveFirstYearSubjects(
      MOCK_SUBJECTS,
      new Set(['sem-1', 'sem-2'])
    );
    expect(resolved).toHaveLength(10);
    const groupA = resolved.filter((r) => r.slot.group === 'group_a');
    const groupB = resolved.filter((r) => r.slot.group === 'group_b');
    expect(groupA.map((r) => r.slot.code)).toEqual([
      'BT101',
      'BT102',
      'BT103',
      'BT104',
      'BT105',
    ]);
    expect(groupB.map((r) => r.slot.code)).toEqual([
      'BT201',
      'BT202',
      'BT203',
      'BT204',
      'BT205',
    ]);
    expect(groupA[2].slot.categoryCode).toBe('HSMC-1');
    expect(groupA[2].slot.name).toBe('English for Communication');
    expect(groupB[3].slot.categoryCode).toBe('ESC-5');
    expect(groupB[3].slot.name).toBe('Basic Civil Engineering & Mechanics');
  });

  it('sorts subjects numerically by course number (301/401/501 first)', () => {
    const sem3EE = sortSubjectsByCode([
      { subject_code: 'EE302' },
      { subject_code: 'EE305' },
      { subject_code: 'ES301' },
      { subject_code: 'EE304' },
      { subject_code: 'EE303' },
    ]);
    expect(sem3EE.map((s) => s.subject_code)).toEqual([
      'ES301',
      'EE302',
      'EE303',
      'EE304',
      'EE305',
    ]);

    const sem4AIDS = sortSubjectsByCode([
      { subject_code: 'AD405' },
      { subject_code: 'BT401' },
      { subject_code: 'AD402' },
    ]);
    expect(sem4AIDS.map((s) => s.subject_code)).toEqual([
      'BT401',
      'AD402',
      'AD405',
    ]);

    const sem4ME = sortSubjectsByCode([
      { subject_code: 'ME-403' },
      { subject_code: 'ES-401' },
      { subject_code: 'ME-402' },
    ]);
    expect(sem4ME.map((s) => s.subject_code)).toEqual([
      'ES-401',
      'ME-402',
      'ME-403',
    ]);
  });
});
