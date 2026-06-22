import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../lib/supabase/server';
import { getScanResults, getProfileById } from '../../../../../lib/db/service';

export async function GET(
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

    // Fetch scan and issues using Neon service
    const results = await getScanResults(scanId);
    if (!results) {
      return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
    }

    const { scan, issues } = results;

    // Ownership check (only if scan has a user_id)
    if (scan.user_id && scan.user_id !== user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Determine plan
    let plan = 'free';
    if (user?.id) {
      const profile = await getProfileById(user.id);
      if (profile) {
        plan = profile.plan;
      }
    }

    // Apply plan limits: Free/anonymous only gets top 3 issues per category
    let processedIssues = issues || [];
    let isGated = false;
    const totalIssuesCount = processedIssues.length;

    if (plan === 'free') {
      const securityIssues = processedIssues.filter((i: any) => i.category === 'security');
      const seoIssues = processedIssues.filter((i: any) => i.category === 'seo');
      const performanceIssues = processedIssues.filter((i: any) => i.category === 'performance');
      const gdprIssues = processedIssues.filter((i: any) => i.category === 'gdpr');
      const accessibilityIssues = processedIssues.filter((i: any) => i.category === 'accessibility');

      if (
        securityIssues.length > 3 ||
        seoIssues.length > 3 ||
        performanceIssues.length > 3 ||
        gdprIssues.length > 3 ||
        accessibilityIssues.length > 3
      ) {
        isGated = true;
      }

      processedIssues = [
        ...securityIssues.slice(0, 3),
        ...seoIssues.slice(0, 3),
        ...performanceIssues.slice(0, 3),
        ...gdprIssues.slice(0, 3),
        ...accessibilityIssues.slice(0, 3),
      ];
    }

    return NextResponse.json({
      scan,
      issues: processedIssues,
      plan,
      isGated,
      totalIssuesCount,
    });
  } catch (err: any) {
    console.error('Error fetching scan results:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
