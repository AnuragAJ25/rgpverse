import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const createSubAdminSchema = z.object({
  email: z.string().trim().email('Valid email address required').max(150),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  password: z
    .string()
    .min(8, 'Temporary password must be at least 8 characters')
    .max(128),
});

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Backend not configured' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('id, email, full_name, role, is_active, created_at')
    .eq('role', 'sub_admin')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to load Sub-Admin accounts.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ subAdmins: data ?? [] });
}

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const adminClient = createAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SERVICE_ROLE_KEY is required on the server to create Supabase Auth accounts.',
      },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createSubAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid input.' },
      { status: 400 }
    );
  }

  // Create Auth user via Supabase Auth (passwords hashed by Supabase Auth; never stored in custom tables)
  const { data: createdAuth, error: authError } =
    await adminClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
    });

  if (authError || !createdAuth.user) {
    return NextResponse.json(
      { error: authError?.message || 'Failed to create Auth user.' },
      { status: 400 }
    );
  }

  const { data: profile, error: profileError } = await adminClient
    .from('admin_profiles')
    .insert({
      id: createdAuth.user.id,
      email: parsed.data.email,
      full_name: parsed.data.fullName,
      role: 'sub_admin',
      is_active: true,
    })
    .select('id, email, full_name, role, is_active, created_at')
    .single();

  if (profileError || !profile) {
    // Clean up Auth user if profile insert failed
    await adminClient.auth.admin.deleteUser(createdAuth.user.id);
    return NextResponse.json(
      { error: 'Failed to create Sub-Admin profile.' },
      { status: 500 }
    );
  }

  await adminClient.from('admin_activity_logs').insert({
    admin_id: admin.userId,
    action: 'CREATE_SUB_ADMIN',
    entity_type: 'admin_profiles',
    entity_id: profile.id,
    details: { email: profile.email, full_name: profile.full_name },
  });

  return NextResponse.json({ subAdmin: profile }, { status: 201 });
}
