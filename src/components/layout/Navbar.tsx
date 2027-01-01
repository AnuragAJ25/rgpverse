'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail } from 'lucide-react';
import { useContactModal } from '@/components/layout/ContactModalProvider';

export function Navbar() {
  const contactModal = useContactModal();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F6F2] border-b-2 border-[#171717] nb-animate-nav">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 md:py-0 md:h-20 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href="/"
          className="order-1 flex items-center group transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          aria-label="RGPVERSE - Your Academic Universe"
        >
          <Image
            src="/rgpverse-logo.jpeg"
            alt="RGPVERSE - Your Academic Universe"
            width={1600}
            height={534}
            priority
            className="h-9 sm:h-12 md:h-14 w-auto object-contain transition-transform duration-200 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <p className="order-3 md:order-2 basis-full w-full md:basis-auto md:w-auto md:flex-1 pt-1.5 pb-0.5 md:py-0 text-center font-heading font-bold text-sm sm:text-lg lg:text-xl tracking-tight text-[#171717] leading-snug">
          LNCT Mid-Sem Question Paper Bank
        </p>

        <button
          type="button"
          onClick={() => contactModal?.openContactModal()}
          className="order-2 md:order-3 nb-btn bg-[#FFD43B] hover:bg-[#FFD43B]/90 px-3.5 sm:px-4 py-2 text-xs sm:text-sm shrink-0"
        >
          <Mail className="w-4 h-4" />
          <span>Contact</span>
        </button>
      </div>
    </header>
  );
}
