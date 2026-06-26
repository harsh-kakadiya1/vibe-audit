import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';
  const email = searchParams.get('email');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
  if (supabaseUrl === 'https://dummy.supabase.co') {
    const fallbackEmail = email || 'google-developer@example.com';
    const response = NextResponse.redirect(`${origin}${next}`);
    response.cookies.set('vibe-audit-mock-session', fallbackEmail, { path: '/', maxAge: 86400 });
    return response;
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=Could not authenticate user`);
}
