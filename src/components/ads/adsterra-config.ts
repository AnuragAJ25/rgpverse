export const ADSTERRA_CONFIG = {
  enableNativeBanner: true,
  enableSocialBar: true,
  nativeBanner: {
    scriptSrc: 'https://bauval.org/21/bdcded114d24b4ad556cd38ae5119cac',
    containerId: 'container-bdcded114d24b4ad556cd38ae5119cac',
  },
  socialBar: {
    scriptSrc: 'https://bauval.org/14/0986b100a8b19d4a40393dd5ae1198cb',
  },
} as const;

export function isAdExcludedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/sub-admin' ||
    pathname.startsWith('/sub-admin/')
  );
}

const SOCIAL_BAR_ALLOWED_REGEX = /^\/subjects\/[^/]+(?:\/mid-sem-[12])?\/?$/;

export function isSocialBarAllowedPath(pathname: string | null): boolean {
  if (!pathname || isAdExcludedPath(pathname)) return false;
  return SOCIAL_BAR_ALLOWED_REGEX.test(pathname);
}
