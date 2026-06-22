import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../../lib/supabase/server';
import { sql } from '../../../../../../lib/db/neon';
import { resolveIssue } from '../../../../../../lib/db/service';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ issueId: string }> }
) {
  try {
    const { issueId } = await params;
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch issue and scan user_id using Neon SQL
    const issues = await sql`
      SELECT issues.*, scans.user_id as scan_user_id 
      FROM public.issues 
      JOIN public.scans ON issues.scan_id = scans.id
      WHERE issues.id = ${issueId}
      LIMIT 1
    `;

    if (issues.length === 0) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }

    const issue = issues[0];

    // Check ownership
    if (issue.scan_user_id && issue.scan_user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Resolve issue
    const updatedIssue = await resolveIssue(issueId);

    return NextResponse.json(updatedIssue);
  } catch (err: any) {
    console.error('Error resolving issue:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
