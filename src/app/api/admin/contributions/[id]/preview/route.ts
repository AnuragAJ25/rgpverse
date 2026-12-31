import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: Active Admin session required.' },
      { status: 401 }
    );
  }

  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Backend not configured' },
      { status: 503 }
    );
  }

  const { data: contrib, error } = await supabase
    .from('contributions')
    .select('file_path, file_type')
    .eq('id', id)
    .single();

  if (error || !contrib) {
    return NextResponse.json(
      { error: 'Contribution not found' },
      { status: 404 }
    );
  }

  // After strict Admin verification, use server-only admin client for private storage signed URL
  const storageClient = createAdminClient() ?? supabase;
  const { data: signed, error: signError } = await storageClient.storage
    .from('contributions-private')
    .createSignedUrl(contrib.file_path, 600);

  if (signError || !signed?.signedUrl) {
    console.error(
      `[RGPVERSE Preview] createSignedUrl failed for contribution ${id}: ${signError?.message ?? 'missing URL'}`
    );
    return NextResponse.json(
      { error: 'Failed to generate preview URL' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      signedUrl: signed.signedUrl,
      fileType: contrib.file_type,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
