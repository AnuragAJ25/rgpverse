import Link from 'next/link';
import { ChevronRight, ArrowLeft, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
}

export function Breadcrumbs({
  items,
  backHref,
  backLabel = 'Back',
}: BreadcrumbsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border-2 border-[#171717] rounded font-heading font-bold hover:bg-[#FFD43B] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>

        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <ChevronRight className="w-4 h-4 text-[#525252]" />
            {item.href ? (
              <Link
                href={item.href}
                className="px-2.5 py-1 bg-white border-2 border-[#171717] rounded font-heading font-bold hover:bg-[#B8E0F5] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="px-2.5 py-1 bg-[#FFD43B] border-2 border-[#171717] rounded font-heading font-bold">
                {item.label}
              </span>
            )}
          </div>
        ))}
      </nav>

      {backHref && (
        <Link
          href={backHref}
          className="nb-btn bg-white px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>
      )}
    </div>
  );
}
