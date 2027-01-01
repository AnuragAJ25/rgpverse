const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE_URL =
  rawSiteUrl && !rawSiteUrl.includes('localhost')
    ? rawSiteUrl.replace(/\/+$/, '')
    : 'https://www.rgpverse.online';

export const CONTRIBUTION_EMAIL =
  process.env.NEXT_PUBLIC_CONTRIBUTION_EMAIL?.trim() || 'rgpverse@gmail.com';

export const INSTAGRAM_HANDLE = '@rgpverse';
export const INSTAGRAM_URL =
  'https://www.instagram.com/rgpverse?dmpr=c3prd2JmM2t5NXNl';
