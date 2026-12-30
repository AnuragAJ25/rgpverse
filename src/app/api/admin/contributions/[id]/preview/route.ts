import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(
  _request: NextRequest,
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

  const { data: contrib, error } = await adminClient
    .from('contributions')
    .select('file_path, file_type')
    .eq('id', id)
    .single();

  if (error || !contrib) {
    return NextResponse.json({ error: 'Contribution not found' }, { status: 404 });
  }

  const { data: signed, error: signError } = await adminClient.storage
    .from('contributions-private')
    .createSignedUrl(contrib.file_path, 300);

  if (signError || !signed) {
    return NextResponse.json(
      { error: 'Failed to generate preview URL' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    fileType: contrib.file_type,
  });
}
