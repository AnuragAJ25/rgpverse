import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { AdminProfile } from '@/types/database';

export interface AuthenticatedAdmin {
  userId: string;
  profile: AdminProfile;
}

const ADMIN_ROLES = ['super_admin', 'moderator'] as const;

/**
 * Strict Admin check (super_admin or moderator). Sub-Admins are explicitly rejected.
 * Uses the authenticated user's Supabase session under RLS.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    if (error) {
      console.warn(
        `[RGPVERSE Auth] getAuthenticatedAdmin getUser failed: ${error.message}`
      );
    }
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .in('role', [...ADMIN_ROLES])
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) {
    if (profileError) {
      console.warn(
        `[RGPVERSE Auth] getAuthenticatedAdmin profile lookup failed: ${profileError.code ?? 'unknown'} ${profileError.message}`
      );
    }
    return null;
  }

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
    .in('role', [...ADMIN_ROLES])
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

/**
 * Strict Sub-Admin check (role === 'sub_admin' and is_active === true).
 */
export async function getAuthenticatedSubAdmin(): Promise<AuthenticatedAdmin | null> {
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
    .eq('role', 'sub_admin')
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) return null;

  return {
    userId: user.id,
    profile: profile as AdminProfile,
  };
}

export async function requireSubAdmin(): Promise<AuthenticatedAdmin> {
  const supabase = await createClient();
  if (!supabase) {
    redirect('/sub-admin/login');
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/sub-admin/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .eq('role', 'sub_admin')
    .eq('is_active', true)
    .maybeSingle();

  if (profileError || !profile) {
    redirect('/sub-admin/login?error=unauthorized');
  }

  return {
    userId: user.id,
    profile: profile as AdminProfile,
  };
}
