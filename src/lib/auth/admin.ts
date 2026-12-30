import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AdminProfile } from '@/types/database';

export interface AuthenticatedAdmin {
  userId: string;
  profile: AdminProfile;
}

/**
 * Server-side authorization check for admin pages and actions.
 * Verifies Supabase Auth session AND active record in admin_profiles.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const adminClient = createAdminClient();
  const db = adminClient ?? supabase;

  const { data: profile, error: profileError } = await db
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .eq('is_active', true)
    .single();

  if (profileError || !profile) return null;

  return {
    userId: user.id,
    profile: profile as AdminProfile,
  };
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  return admin;
}
