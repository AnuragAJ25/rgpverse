import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { AdminProfile } from '@/types/database';

export interface AuthenticatedAdmin {
  userId: string;
  profile: AdminProfile;
}

/**
 * Server-side authorization check for admin pages, actions, and API routes.
 * Uses the authenticated user's Supabase session under RLS (never bypasses RLS).
 * Verifies BOTH a valid Supabase Auth session AND an active record in admin_profiles.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) return null;

  return {
    userId: user.id,
    profile: profile as AdminProfile,
  };
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const supabase = await createClient();
  if (!supabase) {
    redirect('/admin/login');
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/admin/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) {
    redirect('/admin/login?error=unauthorized');
  }

  return {
    userId: user.id,
    profile: profile as AdminProfile,
  };
}
