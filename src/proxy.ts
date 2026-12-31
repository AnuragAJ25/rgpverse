import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseEnv } from '@/lib/supabase/env';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith('/admin');
  const isSubAdminRoute = pathname.startsWith('/sub-admin');
  const isAdminApiRoute = pathname.startsWith('/api/admin');
  const isSubAdminApiRoute = pathname.startsWith('/api/sub-admin');

  // Skip Supabase auth session lookup on public student routes
  if (
    !isAdminRoute &&
    !isSubAdminRoute &&
    !isAdminApiRoute &&
    !isSubAdminApiRoute
  ) {
    return response;
  }

  const { url, anonKey, isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect /admin routes (except /admin/login)
  if (isAdminRoute && pathname !== '/admin/login' && !user) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Only redirect away from /admin/login when user is an active Admin (never Sub-Admin)
  if (pathname === '/admin/login' && user) {
    const { data: adminProfile } = await supabase
      .from('admin_profiles')
      .select('id')
      .eq('id', user.id)
      .in('role', ['super_admin', 'moderator'])
      .eq('is_active', true)
      .maybeSingle();

    if (adminProfile) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  // Protect /sub-admin routes (except /sub-admin/login)
  if (isSubAdminRoute && pathname !== '/sub-admin/login' && !user) {
    const loginUrl = new URL('/sub-admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Only redirect away from /sub-admin/login when user is an active Sub-Admin
  if (pathname === '/sub-admin/login' && user) {
    const { data: subProfile } = await supabase
      .from('admin_profiles')
      .select('id')
      .eq('id', user.id)
      .eq('role', 'sub_admin')
      .eq('is_active', true)
      .maybeSingle();

    if (subProfile) {
      return NextResponse.redirect(new URL('/sub-admin', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
