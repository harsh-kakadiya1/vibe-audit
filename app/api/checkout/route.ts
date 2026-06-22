import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { createCheckoutSession, createPortalSession } from '../../../lib/stripe';
import { getProfileById } from '../../../lib/db/service';

export async function POST(req: NextRequest) {
  try {
    const { priceId, action } = await req.json();

    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch profile using Neon SQL client
    const profile = await getProfileById(user.id);

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (action === 'portal') {
      if (!profile.stripe_customer_id) {
        return NextResponse.json({ error: 'No subscription found' }, { status: 400 });
      }

      const url = await createPortalSession({
        customerId: profile.stripe_customer_id,
        returnUrl: `${appUrl}/settings`,
      });

      return NextResponse.json({ url });
    } else {
      if (!priceId) {
        return NextResponse.json({ error: 'Price ID is required' }, { status: 400 });
      }

      const url = await createCheckoutSession({
        priceId,
        customerId: profile.stripe_customer_id || undefined,
        customerEmail: profile.stripe_customer_id ? undefined : user.email,
        successUrl: `${appUrl}/settings?payment=success`,
        cancelUrl: `${appUrl}/settings?payment=cancelled`,
      });

      return NextResponse.json({ url });
    }
  } catch (err: any) {
    console.error('Checkout creation error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
