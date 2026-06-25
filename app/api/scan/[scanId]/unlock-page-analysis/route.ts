import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../lib/supabase/server';
import { getScanResults, getProfileById, updateProfileCredits, unlockScanPageAnalysis } from '../../../../../lib/db/service';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ scanId: string }> }
) {
  try {
    const { scanId } = await params;
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch scan using Neon service
    const results = await getScanResults(scanId);
    if (!results) {
      return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
    }

    const { scan } = results;

    // Ownership check (only if scan has a user_id)
    if (scan.user_id && scan.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    if (scan.page_analysis_unlocked) {
      return NextResponse.json({ success: true, message: 'Already unlocked' });
    }

    // Fetch profile
    const profile = await getProfileById(user.id);
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Pro and Team plans get page-by-page analysis for free/unlocked automatically,
    // otherwise it costs 1 credit/token.
    const isPremiumPlan = profile.plan === 'pro' || profile.plan === 'team';
    
    if (!isPremiumPlan) {
      if (!profile.credits || profile.credits < 1) {
        return NextResponse.json(
          { error: 'Insufficient tokens. Please purchase tokens or upgrade your plan.' },
          { status: 402 }
        );
      }

      // Deduct 1 credit
      await updateProfileCredits(user.id, profile.credits - 1);
    }

    // Unlock page analysis
    await unlockScanPageAnalysis(scanId);

    return NextResponse.json({
      success: true,
      creditsRemaining: isPremiumPlan ? profile.credits : (profile.credits - 1),
    });
  } catch (err: any) {
    console.error('Error unlocking page analysis:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
