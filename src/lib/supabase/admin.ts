import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getSupabaseEnv } from './env';

/**
 * Server-only Supabase client with service_role privileges.
 * NEVER import this file in Client Components or expose it to the browser.
 */
export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createAdminClient must only be used on the server.');
  }

  const { url, serviceRoleKey, isAdminConfigured } = getSupabaseEnv();
  if (!isAdminConfigured) {
    return null;
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
