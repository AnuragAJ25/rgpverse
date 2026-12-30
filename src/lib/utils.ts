import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getPublicPaperUrl(filePath: string): string {
  if (!filePath) return '';
  if (filePath.startsWith('/') || filePath.startsWith('http')) {
    return filePath;
  }
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  if (!baseUrl) return '';
  return `${baseUrl}/storage/v1/object/public/question-papers-public/${filePath}`;
}
