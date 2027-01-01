'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail } from 'lucide-react';
import { useContactModal } from '@/components/layout/ContactModalProvider';

export function Navbar() {
  const contactModal = useContactModal();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F6F2] border-b-2 border-[#171717] nb-animate-nav">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center group transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 min-w-0"
          aria-label="RGPVERSE - Your Academic Universe"
        >
          <Image
            src="/rgpverse-logo.jpeg"
            alt="RGPVERSE - Your Academic Universe"
            width={1600}
            height={534}
            priority
            className="h-10 sm:h-14 w-auto object-contain transition-transform duration-200 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={() => contactModal?.openContactModal()}
          className="nb-btn bg-[#FFD43B] hover:bg-[#FFD43B]/90 px-3.5 sm:px-4 py-2 text-xs sm:text-sm shrink-0"
        >
          <Mail className="w-4 h-4" />
          <span>Contact</span>
        </button>
      </div>
    </header>
  );
}
