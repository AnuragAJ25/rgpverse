'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ADSTERRA_CONFIG, isAdExcludedPath } from '@/components/ads/adsterra-config';
import { cn } from '@/lib/utils';

interface NativeBannerAdProps {
  className?: string;
}

export function NativeBannerAd({ className }: NativeBannerAdProps) {
  const pathname = usePathname();
  const isExcluded = isAdExcludedPath(pathname);

  useEffect(() => {
    if (!ADSTERRA_CONFIG.enableNativeBanner || isExcluded) return;
    if (typeof document === 'undefined') return;

    const { scriptSrc } = ADSTERRA_CONFIG.nativeBanner;
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-adsterra-native="true"], script[src="${scriptSrc}"]`
    );

    if (existingScript) return;

    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-adsterra-native', 'true');
    document.body.appendChild(script);
  }, [isExcluded]);

  if (!ADSTERRA_CONFIG.enableNativeBanner || isExcluded) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={cn(
        'w-full max-w-full overflow-x-hidden border-t-2 border-dashed border-[#171717]/20 pt-5',
        className
      )}
    >
      <p className="text-[10px] font-heading font-bold uppercase tracking-wider text-[#525252] mb-2">
        Sponsored
      </p>
      <div className="w-full min-h-[90px] overflow-hidden rounded-md bg-white/60 border border-[#171717]/15 p-2">
        <div
          id={ADSTERRA_CONFIG.nativeBanner.containerId}
          className="w-full max-w-full"
        />
      </div>
    </aside>
  );
}
