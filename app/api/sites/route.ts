import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '../../../lib/auth';
import { getUserSitesWithScans } from '../../../lib/db/service';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sites = await getUserSitesWithScans(user.id);
    return NextResponse.json(sites);
  } catch (err: any) {
    console.error('Error fetching sites:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

