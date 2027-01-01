'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { ADSTERRA_CONFIG, isAdExcludedPath } from '@/components/ads/adsterra-config';

export function SocialBarAd() {
  const pathname = usePathname();

  if (!ADSTERRA_CONFIG.enableSocialBar || isAdExcludedPath(pathname)) {
    return null;
  }

  return (
    <Script
      id="adsterra-social-bar"
      src={ADSTERRA_CONFIG.socialBar.scriptSrc}
      strategy="afterInteractive"
      data-cfasync="false"
    />
  );
}
