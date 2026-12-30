import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F6F2] border-b-2 border-[#171717]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group"
          aria-label="RGPVERSE Home"
        >
          <div className="w-10 h-10 bg-[#FFD43B] border-2 border-[#171717] rounded-md shadow-[3px_3px_0px_0px_#171717] flex items-center justify-center group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
            <GraduationCap className="w-6 h-6 text-[#171717]" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-heading font-bold text-xl tracking-tight text-[#171717]">
              RGPVERSE
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#525252] mt-0.5">
              RGPV QUESTION PAPER LIBRARY
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
