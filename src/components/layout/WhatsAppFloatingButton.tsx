'use client';

import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics/ga4';

const WHATSAPP_CHANNEL_URL =
  'https://whatsapp.com/channel/0029VbEjKmh7T8bS5Rubut2i';

export function WhatsAppFloatingButton() {
  const pathname = usePathname();

  if (
    pathname === '/admin' ||
    pathname?.startsWith('/admin/') ||
    pathname === '/sub-admin' ||
    pathname?.startsWith('/sub-admin/')
  ) {
    return null;
  }

  return (
    <a
      href={WHATSAPP_CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join RGPVERSE on WhatsApp"
      onClick={() =>
        trackEvent('external_link_click', {
          link_domain: 'whatsapp.com',
          link_label: 'RGPVERSE on WhatsApp',
        })
      }
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white border-2 border-[#171717] shadow-[3px_3px_0px_0px_#171717] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#171717] active:translate-y-0 px-3 py-2 sm:px-3.5 sm:py-2 text-xs font-heading font-bold whitespace-nowrap transition-all duration-200 max-w-[calc(100vw-2rem)]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-4 h-4 shrink-0 text-white"
        aria-hidden="true"
      >
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.188.109-1.922-.125-.453-.141-1.031-.328-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.328-.313.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
      </svg>
      <span>RGPVERSE on WhatsApp</span>
    </a>
  );
}
