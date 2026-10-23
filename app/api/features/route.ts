import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getAllUserFeatureAccess, AVAILABLE_FEATURES } from '@/lib/db/featureFlags';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const access = getAllUserFeatureAccess(user);

    return NextResponse.json({
      features: access,
      isAdmin: user?.is_admin || false,
      availableFeatures: AVAILABLE_FEATURES.map(f => ({ id: f.id, name: f.name })),
    });
  } catch (err: any) {
    console.error('[API Features] Error fetching feature access:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
