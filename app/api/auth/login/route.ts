import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getMockUuidForEmail, signSession } from '../../../../lib/auth';
import { createProfile } from '../../../../lib/db/service';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    // For local developers/testers, retrieve/auto-create profile for this email
    const userId = getMockUuidForEmail(email);
    await createProfile(userId, email);

    // Sign the custom session token
    const sessionToken = signSession(email, userId);
    
    const cookieStore = await cookies();
    cookieStore.set('vibe_audit_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return NextResponse.json({ success: true, user: { id: userId, email } });
  } catch (err: any) {
    console.error('Error in login API:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
