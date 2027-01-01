'use client';

import { Suspense, useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  GA_MEASUREMENT_ID,
  isExcludedAdminPath,
  isGaEnabled,
  trackPageView,
} from '@/lib/analytics/ga4';

function GoogleAnalyticsPageTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isGaEnabled()) return;
    if (!pathname || isExcludedAdminPath(pathname)) return;

    const search = searchParams?.toString();
    const fullPath = search ? `${pathname}?${search}` : pathname;

    if (lastTrackedPathRef.current === fullPath) {
      return;
    }

    lastTrackedPathRef.current = fullPath;

    // Defer slightly so Next.js updates document.title for the new route
    const timer = window.setTimeout(() => {
      trackPageView(fullPath, document.title, window.location.href);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname, searchParams]);

  return null;
}

export function GoogleAnalytics() {
  const pathname = usePathname();

  if (!isGaEnabled() || (pathname && isExcludedAdminPath(pathname))) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
          GA_MEASUREMENT_ID
        )}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = window.gtag || gtag;
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            send_page_view: false
          });
        `}
      </Script>
      <Suspense fallback={null}>
        <GoogleAnalyticsPageTracker />
      </Suspense>
    </>
  );
}
