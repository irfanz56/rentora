import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/';

  if (code) {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      
      if (!error && data?.user) {
        // Look up role from metadata to route to the appropriate dashboard
        const role = data.user.user_metadata?.role;
        const targetPath =
          next !== '/'
            ? next
            : role === 'OWNER'
            ? '/dashboard/owner'
            : '/dashboard/renter';

        return NextResponse.redirect(`${origin}${targetPath}`);
      }
    } catch (err) {
      console.error('Error exchanging code for session:', err);
    }
  }

  // If code exchange failed or no code present, redirect to login with notification
  return NextResponse.redirect(`${origin}/auth/login?error=auth_callback_failed`);
}
