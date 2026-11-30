import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { Database } from './types';

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
    key &&
    !url.includes('placeholder') &&
    !key.includes('placeholder') &&
    url.startsWith('https://')
  );
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const pathname = request.nextUrl.pathname;

  // If Supabase is not yet configured with real keys, allow graceful navigation
  if (!isSupabaseConfigured()) {
    return response;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        request.cookies.set({
          name,
          value,
          ...options,
        });
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        response.cookies.set({
          name,
          value,
          ...options,
        });
      },
      remove(name: string, options: CookieOptions) {
        request.cookies.set({
          name,
          value: '',
          ...options,
        });
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        response.cookies.set({
          name,
          value: '',
          ...options,
        });
      },
    },
  });

  // Get current user session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protected paths
  const isProtectedPath =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/listings/new') ||
    pathname.startsWith('/admin');

  // Auth pages (login, register, forgot-password)
  const isAuthPage =
    pathname.startsWith('/auth/login') ||
    pathname.startsWith('/auth/register') ||
    pathname.startsWith('/auth/forgot-password');

  // 1. Unauthenticated user trying to access protected paths
  if (isProtectedPath && !user) {
    const redirectUrl = new URL('/auth/login', request.url);
    redirectUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // 2. Authenticated user accessing auth pages -> redirect to appropriate dashboard
  if (isAuthPage && user) {
    const userRole = (user.user_metadata?.role as string) || 'RENTER';
    const targetDashboard =
      userRole === 'OWNER' ? '/dashboard/owner' : '/dashboard/renter';
    return NextResponse.redirect(new URL(targetDashboard, request.url));
  }

  // 3. Role-specific route protection
  if (user && pathname.startsWith('/dashboard/owner')) {
    const userRole = (user.user_metadata?.role as string) || 'RENTER';
    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      const redirectUrl = new URL('/dashboard/renter', request.url);
      redirectUrl.searchParams.set('notice', 'owner_account_required');
      return NextResponse.redirect(redirectUrl);
    }
  }

  if (user && pathname.startsWith('/admin')) {
    const userRole = (user.user_metadata?.role as string) || 'RENTER';
    if (userRole !== 'ADMIN') {
      const redirectUrl = new URL('/dashboard/renter', request.url);
      redirectUrl.searchParams.set('notice', 'admin_access_denied');
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}
