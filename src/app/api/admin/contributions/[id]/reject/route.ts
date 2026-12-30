import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const rejectionReason =
    typeof body.rejectionReason === 'string' ? body.rejectionReason.trim() : '';
  const moderationNotes =
    typeof body.moderationNotes === 'string' ? body.moderationNotes.trim() : null;

  if (!rejectionReason) {
    return NextResponse.json(
      { error: 'Please provide a rejection reason.' },
      { status: 400 }
    );
  }

  const { data: updated, error } = await adminClient
    .from('contributions')
    .update({
      status: 'REJECTED',
      rejection_reason: rejectionReason,
      moderation_notes: moderationNotes,
      reviewed_by_admin_id: admin.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'PENDING')
    .select('id, reference_id')
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json(
      { error: 'Contribution not found or already reviewed.' },
      { status: 400 }
    );
  }

  await adminClient.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'REJECT_CONTRIBUTION',
    entity_type: 'contribution',
    entity_id: id,
    details: {
      reference_id: updated.reference_id,
      rejection_reason: rejectionReason,
    },
  });

  return NextResponse.json({ success: true });
}
