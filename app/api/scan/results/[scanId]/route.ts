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

    // Determine plan and credits
    let plan = 'free';
    let credits = 0;
    if (user?.id) {
      const profile = await getProfileById(user.id);
      if (profile) {
        plan = profile.plan;
        credits = profile.credits || 0;
      }
    }

    // Apply plan limits: Free/anonymous only gets top 3 issues fully visible
    let processedIssues = issues || [];
    let isGated = false;
    const totalIssuesCount = processedIssues.length;

    if (plan === 'free') {
      if (processedIssues.length > 3) {
        isGated = true;
      }

      processedIssues = processedIssues.map((issue: any, index: number) => {
        if (index >= 3) {
          return {
            id: issue.id,
            scan_id: issue.scan_id,
            category: issue.category,
            severity: issue.severity,
            title: issue.title,
            description: 'This issue detail is locked on the Free plan. Upgrade to Pro to view details.',
            fix_prompt: 'This fix prompt is locked. Upgrade to Pro to view.',
            affected_file: 'Upgrade to view',
            affected_line: null,
            affected_url: '',
            tool_hint: issue.tool_hint,
            is_resolved: issue.is_resolved,
            created_at: issue.created_at,
            is_gated: true,
          };
        }
        return {
          ...issue,
          is_gated: false,
        };
      });
    }

    return NextResponse.json({
      scan,
      issues: processedIssues,
      plan,
      credits,
      isGated,
      totalIssuesCount,
    });
  } catch (err: any) {
    console.error('Error fetching scan results:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
