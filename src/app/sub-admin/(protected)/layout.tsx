import { requireSubAdmin } from '@/lib/auth/admin';
import { SubAdminHeader } from '@/components/sub-admin/SubAdminHeader';

export default async function ProtectedSubAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireSubAdmin();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171717]">
      <SubAdminHeader profile={profile} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
