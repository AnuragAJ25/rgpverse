'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { LogOut, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { AdminProfile } from '@/types/database';

export function SubAdminHeader({ profile }: { profile: AdminProfile }) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success('Signed out securely');
    } catch {
      // Redirect regardless
    } finally {
      router.push('/sub-admin/login');
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-[#171717]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/sub-admin" aria-label="RGPVERSE Sub-Admin Portal">
            <Image
              src="/rgpverse-logo.jpeg"
              alt="RGPVERSE - Your Academic Universe"
              width={1600}
              height={534}
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>
          <span className="hidden sm:inline-flex nb-badge bg-[#B8E0F5]">
            Sub-Admin
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:block text-right text-xs leading-tight">
            <p className="font-heading font-bold">{profile.full_name}</p>
            <p className="text-[#525252]">{profile.email}</p>
          </div>
          <Link href="/" className="nb-btn bg-[#F7F6F2] px-3 py-1.5 text-xs">
            <ExternalLink className="w-3.5 h-3.5" /> Site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="nb-btn bg-[#FF9B9B] px-3 py-1.5 text-xs"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
