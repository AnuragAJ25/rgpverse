import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  if (typeof body.isActive !== 'boolean') {
    return NextResponse.json(
      { error: 'isActive boolean is required.' },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  // Strictly only allow toggling accounts whose role is 'sub_admin'
  const { data: updated, error } = await supabase
    .from('admin_profiles')
    .update({ is_active: body.isActive })
    .eq('id', id)
    .eq('role', 'sub_admin')
    .select('id, email, full_name, role, is_active, created_at')
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json(
      { error: 'Sub-Admin account not found or cannot be modified.' },
      { status: 404 }
    );
  }

  await supabase.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: body.isActive ? 'ACTIVATE_SUB_ADMIN' : 'DEACTIVATE_SUB_ADMIN',
    entity_type: 'admin_profiles',
    entity_id: id,
    details: { email: updated.email, is_active: body.isActive },
  });

  return NextResponse.json({ subAdmin: updated });
}
