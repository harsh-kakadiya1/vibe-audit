import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';
import { getUserSitesWithScans } from '../../../lib/db/service';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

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
