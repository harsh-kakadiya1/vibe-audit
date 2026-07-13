import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getMockUuidForEmail, signSession } from '../../../../lib/auth';
import { createProfile } from '../../../../lib/db/service';
import { checkRateLimit, getClientIp } from '../../../../lib/rateLimiter';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limitResult = await checkRateLimit(`rate_limit:signup:${ip}`, 3, 60); // Max 3 signups per min per IP

    const headers = new Headers();
    headers.set('X-RateLimit-Limit', String(limitResult.limit));
    headers.set('X-RateLimit-Remaining', String(limitResult.remaining));
    headers.set('X-RateLimit-Reset', String(Math.ceil(limitResult.reset / 1000)));

    if (!limitResult.success) {
      headers.set('Retry-After', String(Math.ceil((limitResult.reset - Date.now()) / 1000)));
      return NextResponse.json(
        { error: 'Too many signup attempts. Please try again in a minute.' },
        { status: 429, headers }
      );
    }

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400, headers });
    }

    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400, headers });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400, headers });
    }

    // Auto-create user profile in Neon DB
    const userId = getMockUuidForEmail(email);
    await createProfile(userId, email);

    // Sign the session token
    const sessionToken = signSession(email, userId);
    
    const cookieStore = await cookies();
    cookieStore.set('vibe_audit_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return NextResponse.json({ success: true, user: { id: userId, email } }, { headers });
  } catch (err: any) {
    console.error('Error in signup API:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
