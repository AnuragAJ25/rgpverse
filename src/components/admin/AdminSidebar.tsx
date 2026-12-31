'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  FileText,
  BookOpen,
  GitBranch,
  Calendar,
  Layers,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  GraduationCap,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { AdminProfile } from '@/types/database';
import { cn } from '@/lib/utils';

const adminNav = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/contributions', label: 'Contributions', icon: Inbox },
  { href: '/admin/question-papers', label: 'Question Papers', icon: FileText },
  { href: '/admin/sub-admins', label: 'Sub-Admins', icon: Users },
  { href: '/admin/subjects', label: 'Subjects', icon: BookOpen },
  { href: '/admin/branches', label: 'Branches', icon: GitBranch },
  { href: '/admin/semesters', label: 'Semesters', icon: Calendar },
  { href: '/admin/schemes', label: 'Schemes', icon: Layers },
  { href: '/admin/analytics', label: 'Analytics & Logs', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({ profile }: { profile: AdminProfile }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success('Signed out securely');
    } catch {
      // Proceed to login redirect even if local client signOut fails
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white border-b-2 lg:border-b-0 lg:border-r-2 border-[#171717] flex flex-col">
      <div className="p-4 border-b-2 border-[#171717] flex items-center justify-between lg:justify-start gap-3">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#FFD43B] border-2 border-[#171717] rounded shadow-[2px_2px_0px_0px_#171717] flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="font-heading font-bold text-base block">
              RGPVERSE
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#525252]">
              Admin Panel
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="lg:hidden nb-btn bg-[#F7F6F2] px-2.5 py-1 text-xs"
        >
          Public Site
        </Link>
      </div>

      <nav className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible flex-1">
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-md border-2 text-sm font-heading font-bold whitespace-nowrap transition-all',
                active
                  ? 'bg-[#FFD43B] border-[#171717] shadow-[2px_2px_0px_0px_#171717]'
                  : 'border-transparent hover:border-[#171717] hover:bg-[#F7F6F2]'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t-2 border-[#171717] space-y-3 bg-[#F7F6F2]">
        <div className="text-xs">
          <p className="font-heading font-bold truncate">{profile.full_name}</p>
          <p className="text-[#525252] truncate">{profile.email}</p>
          <span className="inline-block mt-1 nb-badge bg-[#B8E0F5] text-[10px]">
            {profile.role}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="nb-btn bg-white px-2.5 py-1.5 text-xs flex-1"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="nb-btn bg-[#FF9B9B] px-2.5 py-1.5 text-xs flex-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
