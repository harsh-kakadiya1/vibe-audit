import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getMockUuidForEmail, signSession } from '../../../../lib/auth';
import { createProfile } from '../../../../lib/db/service';

export async function POST(req: NextRequest) {
  try {
    const { access_token } = await req.json();

    if (!access_token) {
      return NextResponse.json({ error: 'Access token is required' }, { status: 400 });
    }

    // 1. Fetch user profile information directly from Google's API using the access token
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    if (!userInfoRes.ok) {
      const errorText = await userInfoRes.text();
      console.error('Google token verification failed:', errorText);
      return NextResponse.json({ error: 'Invalid Google access token' }, { status: 401 });
    }

    const googleUser = await userInfoRes.json();
    const { email } = googleUser;

    if (!email) {
      return NextResponse.json({ error: 'Email not provided by Google' }, { status: 400 });
    }

    // 2. Generate the deterministic UUID for this user email
    const userId = getMockUuidForEmail(email);

    // 3. Register or fetch profile in database
    await createProfile(userId, email);

    // 4. Create and sign session cookie
    const sessionToken = signSession(email, userId);
    
    // 5. Save the session cookie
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
    console.error('Error in Google Auth Route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
