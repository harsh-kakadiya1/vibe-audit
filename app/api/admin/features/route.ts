import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  AVAILABLE_FEATURES,
  loadFeatureFlagsState,
  setGlobalFeatureToggle,
  setUserFeatureOverride
} from '@/lib/db/featureFlags';
import { sql } from '@/lib/db/neon';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.is_admin) {
      return NextResponse.json({ error: 'Super Admin permission required' }, { status: 403 });
    }

    const state = loadFeatureFlagsState();

    // Also fetch list of all registered users so admin can select them easily
    let usersList: any[] = [];
    try {
      usersList = await sql`SELECT id, email, plan, is_admin FROM public.profiles ORDER BY created_at DESC LIMIT 100`;
    } catch {
      usersList = [];
    }

    return NextResponse.json({
      features: AVAILABLE_FEATURES,
      globalFlags: state.globalFlags,
      userOverrides: state.userOverrides,
      users: usersList,
    });
  } catch (err: any) {
    console.error('[Admin Features API] Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.is_admin) {
      return NextResponse.json({ error: 'Super Admin permission required' }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'toggle-global') {
      const { featureId, enabled } = body;
      if (!featureId || typeof enabled !== 'boolean') {
        return NextResponse.json({ error: 'featureId and enabled boolean required' }, { status: 400 });
      }
      setGlobalFeatureToggle(featureId, enabled);
      return NextResponse.json({ success: true, message: `Global feature "${featureId}" set to ${enabled ? 'ENABLED' : 'DISABLED'}` });
    }

    if (action === 'set-user-override') {
      const { userIdentifier, featureId, enabled } = body;
      if (!userIdentifier || !featureId) {
        return NextResponse.json({ error: 'userIdentifier and featureId required' }, { status: 400 });
      }
      // enabled can be true (grant), false (block), or null (remove override)
      setUserFeatureOverride(userIdentifier, featureId, enabled ?? null);
      return NextResponse.json({
        success: true,
        message: enabled === null
          ? `Removed override for ${userIdentifier} on feature "${featureId}"`
          : `Set override for ${userIdentifier} on feature "${featureId}" to ${enabled ? 'GRANTED' : 'BLOCKED'}`
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    console.error('[Admin Features API] Update Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
