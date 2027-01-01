import { describe, it, expect } from 'vitest';
import {
  ADSTERRA_CONFIG,
  isAdExcludedPath,
} from '../src/components/ads/adsterra-config';

describe('Adsterra Ads Configuration & Route Exclusions', () => {
  it('uses the exact Adsterra script URLs and Native Banner container ID', () => {
    expect(ADSTERRA_CONFIG.nativeBanner.scriptSrc).toBe(
      'https://bauval.org/21/bdcded114d24b4ad556cd38ae5119cac'
    );
    expect(ADSTERRA_CONFIG.nativeBanner.containerId).toBe(
      'container-bdcded114d24b4ad556cd38ae5119cac'
    );
    expect(ADSTERRA_CONFIG.socialBar.scriptSrc).toBe(
      'https://bauval.org/14/0986b100a8b19d4a40393dd5ae1198cb'
    );
  });

  it('excludes admin and sub-admin routes from loading ads', () => {
    expect(isAdExcludedPath('/admin')).toBe(true);
    expect(isAdExcludedPath('/admin/login')).toBe(true);
    expect(isAdExcludedPath('/admin/contributions')).toBe(true);
    expect(isAdExcludedPath('/sub-admin')).toBe(true);
    expect(isAdExcludedPath('/sub-admin/login')).toBe(true);

    expect(isAdExcludedPath('/')).toBe(false);
    expect(isAdExcludedPath('/years')).toBe(false);
    expect(isAdExcludedPath('/years/first-year')).toBe(false);
    expect(isAdExcludedPath('/branches')).toBe(false);
    expect(isAdExcludedPath('/branches/cse')).toBe(false);
    expect(isAdExcludedPath('/subjects/cs-402-operating-systems')).toBe(false);
    expect(isAdExcludedPath(null)).toBe(false);
  });
});
