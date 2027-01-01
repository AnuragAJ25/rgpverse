'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  ADSTERRA_CONFIG,
  isSocialBarAllowedPath,
} from '@/components/ads/adsterra-config';

export function SocialBarAd() {
  const pathname = usePathname();
  const isAllowed =
    ADSTERRA_CONFIG.enableSocialBar && isSocialBarAllowedPath(pathname);

  useEffect(() => {
    if (!isAllowed || typeof document === 'undefined') return;

    const { scriptSrc } = ADSTERRA_CONFIG.socialBar;
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-adsterra-social-bar="true"], script[src="${scriptSrc}"]`
    );

    if (existingScript) return;

    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-adsterra-social-bar', 'true');
    document.body.appendChild(script);
  }, [isAllowed]);

  return null;
}
