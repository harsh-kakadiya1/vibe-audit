import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../lib/supabase/server';
import { sql } from '../../../../../lib/db/neon';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ scanId: string }> }
) {
  try {
    const { scanId } = await params;
    const supabase = await createClient();

    // Get current user (if any)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Get scan
    const scans = await sql`
      SELECT * FROM public.scans
      WHERE id = ${scanId}
      LIMIT 1
    `;

    if (scans.length === 0) {
      return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
    }

    let scan = scans[0];

    // Ownership check (only if scan has a user_id)
    if (scan.user_id && scan.user_id !== user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Self-healing: if scan is stuck in 'running' or 'queued' for > 3 minutes, fail it
    const createdAtTime = new Date(scan.created_at).getTime();
    const nowTime = Date.now();
    if ((scan.status === 'running' || scan.status === 'queued') && (nowTime - createdAtTime > 180000)) {
      try {
        await sql`
          UPDATE public.scans
          SET status = 'failed'
          WHERE id = ${scan.id}
        `;
        scan.status = 'failed';
      } catch (dbErr) {
        console.error('Failed to auto-heal stuck scan status in DB:', dbErr);
      }
    }

    // Count issues found so far
    const issuesCountResult = await sql`
      SELECT COUNT(*)::integer as count FROM public.issues
      WHERE scan_id = ${scanId}
    `;
    const issuesFound = issuesCountResult[0]?.count || 0;

    return NextResponse.json({
      status: scan.status,
      pagesScrawled: scan.pages_crawled,
      issuesFound,
      scores: {
        security: scan.security_score,
        seo: scan.seo_score,
        performance: scan.performance_score,
        gdpr: scan.gdpr_score,
        accessibility: scan.accessibility_score,
        geo: scan.geo_score,
        overall: scan.overall_score,
      },
    });
  } catch (err: any) {
    console.error('Error in status route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
