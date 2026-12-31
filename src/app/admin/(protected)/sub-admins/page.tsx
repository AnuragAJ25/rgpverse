import { createClient } from '@/lib/supabase/server';
import { SubAdminManagerClient } from '@/components/admin/SubAdminManagerClient';
import type { AdminProfile } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminSubAdminsPage() {
  const db = await createClient();
  const { data } = db
    ? await db
        .from('admin_profiles')
        .select('id, email, full_name, role, is_active, created_at')
        .eq('role', 'sub_admin')
        .order('created_at', { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl">
          Sub-Admin Management
        </h1>
        <p className="text-sm text-[#525252]">
          Create and manage Sub-Admin accounts authorized to upload question
          paper PDFs for your review.
        </p>
      </div>

      <SubAdminManagerClient
        initialSubAdmins={(data ?? []) as AdminProfile[]}
      />
    </div>
  );
}
