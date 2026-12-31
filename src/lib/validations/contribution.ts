import { z } from 'zod';
import crypto from 'crypto';

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const SUB_ADMIN_ALLOWED_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const;

export const SUB_ADMIN_ALLOWED_EXTENSIONS = [
  'pdf',
  'jpg',
  'jpeg',
  'png',
] as const;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const contributionMetadataSchema = z.object({
  contributorName: z.string().trim().max(100).optional().or(z.literal('')),
  contributorEmail: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(150)
    .optional()
    .or(z.literal('')),
  academicYearId: z.string().uuid('Please select an academic year'),
  branchId: z.string().uuid('Please select a branch'),
  semesterId: z.string().uuid('Please select a semester'),
  subjectId: z.string().uuid('Please select a subject'),
  examinationTypeId: z.string().uuid('Please select an examination type'),
  examYear: z.coerce
    .number()
    .int()
    .min(2005, 'Exam year must be 2005 or later')
    .max(new Date().getFullYear() + 1, 'Invalid exam year'),
  examSession: z.string().trim().max(60).optional().or(z.literal('')),
  paperTitle: z.string().trim().max(160).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  confirmed: z.literal(true, {
    error: 'You must confirm that this submission is accurate and shareable.',
  }),
  turnstileToken: z.string().optional(),
});

export type ContributionMetadataInput = z.infer<typeof contributionMetadataSchema>;

/**
 * Inspects file magic bytes to prevent spoofed MIME types / extensions.
 */
export function detectFileTypeFromBytes(
  buffer: Buffer
): (typeof ALLOWED_MIME_TYPES)[number] | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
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

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

export function getExtensionForMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'application/pdf':
      return 'pdf';
    default:
      return 'bin';
  }
}

export type SubAdminValidatedFile =
  | {
      ok: true;
      mime: (typeof SUB_ADMIN_ALLOWED_MIMES)[number];
      extension: (typeof SUB_ADMIN_ALLOWED_EXTENSIONS)[number];
    }
  | { ok: false; error: string };

/**
 * Validates Sub-Admin upload file extension, declared MIME type, and actual magic bytes.
 * Rejects unsupported, spoofed, or mismatched files.
 */
export function validateSubAdminUploadFile(
  fileName: string,
  declaredMime: string,
  buffer: Buffer
): SubAdminValidatedFile {
  if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: 'File size must be between 1 byte and 10 MB.',
    };
  }

  const rawExt = fileName.split('.').pop()?.toLowerCase() || '';
  if (
    !SUB_ADMIN_ALLOWED_EXTENSIONS.includes(
      rawExt as (typeof SUB_ADMIN_ALLOWED_EXTENSIONS)[number]
    )
  ) {
    return {
      ok: false,
      error:
        'Unsupported file extension. Allowed formats: PDF, JPG, JPEG, PNG.',
    };
  }

  const ext = rawExt as (typeof SUB_ADMIN_ALLOWED_EXTENSIONS)[number];
  const detectedMime = detectFileTypeFromBytes(buffer);

  if (
    !detectedMime ||
    !SUB_ADMIN_ALLOWED_MIMES.includes(
      detectedMime as (typeof SUB_ADMIN_ALLOWED_MIMES)[number]
    )
  ) {
    return {
      ok: false,
      error:
        'Invalid or unsupported file signature. Allowed formats: PDF, JPG, JPEG, PNG.',
    };
  }

  // Verify extension matches detected magic-byte MIME type
  const extMatchesDetected =
    (detectedMime === 'application/pdf' && ext === 'pdf') ||
    (detectedMime === 'image/jpeg' && (ext === 'jpg' || ext === 'jpeg')) ||
    (detectedMime === 'image/png' && ext === 'png');

  if (!extMatchesDetected) {
    return {
      ok: false,
      error:
        'File extension does not match the actual file content. Upload rejected.',
    };
  }

  // Verify browser-declared MIME type (when provided) matches detected magic-byte MIME type
  const normalizedDeclared = declaredMime.trim().toLowerCase();
  if (
    normalizedDeclared &&
    normalizedDeclared !== 'application/octet-stream' &&
    normalizedDeclared !== detectedMime
  ) {
    return {
      ok: false,
      error:
        'Declared MIME type does not match the actual file content. Upload rejected.',
    };
  }

  return {
    ok: true,
    mime: detectedMime as (typeof SUB_ADMIN_ALLOWED_MIMES)[number],
    extension: ext,
  };
}

export function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `RGPV-${year}-${randomPart}`;
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24);
}
