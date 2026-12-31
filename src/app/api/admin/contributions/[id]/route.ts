import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const adminClient = await createClient();
  if (!adminClient) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, unknown> = {};

  if (typeof body.paper_title === 'string') updates.paper_title = body.paper_title.trim();
  if (typeof body.exam_year === 'number') updates.exam_year = body.exam_year;
  if (typeof body.exam_session === 'string') updates.exam_session = body.exam_session.trim() || null;
  if (typeof body.subject_id === 'string') updates.subject_id = body.subject_id;
  if (typeof body.examination_type_id === 'string') updates.examination_type_id = body.examination_type_id;
  if (typeof body.moderation_notes === 'string') updates.moderation_notes = body.moderation_notes.trim() || null;

  const { error } = await adminClient
    .from('contributions')
    .update(updates)
    .eq('id', id);

  if (error) {
    return NextResponse.json(
      { error: 'Failed to update contribution metadata.' },
      { status: 400 }
    );
  }

  await adminClient.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'UPDATE_CONTRIBUTION_METADATA',
    entity_type: 'contribution',
    entity_id: id,
    details: updates,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const adminClient = await createClient();
  if (!adminClient) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const { data: contrib } = await adminClient
    .from('contributions')
    .select('id, reference_id, file_path')
    .eq('id', id)
    .single();

  if (!contrib) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const storageClient = createAdminClient() ?? adminClient;
  await storageClient.storage
    .from('contributions-private')
    .remove([contrib.file_path]);

  const { error } = await adminClient
    .from('contributions')
    .delete()
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }

  await adminClient.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'DELETE_CONTRIBUTION',
    entity_type: 'contribution',
    entity_id: id,
    details: { reference_id: contrib.reference_id },
  });

  return NextResponse.json({ success: true });
}
