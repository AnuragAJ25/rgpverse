import { describe, it, expect } from 'vitest';
import {
  ADSTERRA_CONFIG,
  isAdExcludedPath,
  isSocialBarAllowedPath,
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

  it('allows Social Bar only on subject detail and mid-sem 1/2 routes', () => {
    // Allowed routes
    expect(isSocialBarAllowedPath('/subjects/cs-402-operating-systems')).toBe(
      true
    );
    expect(
      isSocialBarAllowedPath('/subjects/cs-402-operating-systems/mid-sem-1')
    ).toBe(true);
    expect(
      isSocialBarAllowedPath('/subjects/cs-402-operating-systems/mid-sem-2')
    ).toBe(true);

    // Excluded public routes
    expect(isSocialBarAllowedPath('/')).toBe(false);
    expect(isSocialBarAllowedPath('/years')).toBe(false);
    expect(isSocialBarAllowedPath('/years/first-year')).toBe(false);
    expect(isSocialBarAllowedPath('/branches')).toBe(false);
    expect(isSocialBarAllowedPath('/branches/cse')).toBe(false);
    expect(
      isSocialBarAllowedPath('/branches/cse/semesters/semester-4')
    ).toBe(false);
    expect(isSocialBarAllowedPath('/about')).toBe(false);
    expect(isSocialBarAllowedPath('/contact')).toBe(false);
    expect(isSocialBarAllowedPath('/privacy-policy')).toBe(false);
    expect(isSocialBarAllowedPath('/terms')).toBe(false);
    expect(isSocialBarAllowedPath('/contribute')).toBe(false);
    expect(isSocialBarAllowedPath('/subjects')).toBe(false);
    expect(
      isSocialBarAllowedPath('/subjects/cs-402-operating-systems/other')
    ).toBe(false);

    // Excluded admin / sub-admin routes
    expect(isSocialBarAllowedPath('/admin')).toBe(false);
    expect(isSocialBarAllowedPath('/admin/login')).toBe(false);
    expect(isSocialBarAllowedPath('/sub-admin')).toBe(false);
    expect(isSocialBarAllowedPath('/sub-admin/login')).toBe(false);
    expect(isSocialBarAllowedPath(null)).toBe(false);
  });
});
