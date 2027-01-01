'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useContactModal } from '@/components/layout/ContactModalProvider';

export function Footer() {
  const contactModal = useContactModal();

  return (
    <footer className="mt-auto border-t-2 border-[#171717] bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#525252]">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <Link href="/" aria-label="RGPVERSE - Your Academic Universe">
            <Image
              src="/rgpverse-logo.jpeg"
              alt="RGPVERSE - Your Academic Universe"
              width={1600}
              height={534}
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>
          <p className="font-medium">
            © {new Date().getFullYear()} RGPVERSE — RGPV Question Paper Library.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/about" className="hover:text-[#171717] hover:underline">
            About
          </Link>
          <button
            type="button"
            onClick={() => contactModal?.openContactModal()}
            className="hover:text-[#171717] hover:underline cursor-pointer"
          >
            Contact
          </button>
          <Link
            href="/privacy-policy"
            className="hover:text-[#171717] hover:underline"
          >
            Privacy
          </Link>
          <Link
            href="/sub-admin/login"
            className="hover:text-[#171717] underline font-semibold"
          >
            Sub-Admin Login
          </Link>
          <Link
            href="/admin/login"
            className="hover:text-[#171717] underline font-semibold"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
