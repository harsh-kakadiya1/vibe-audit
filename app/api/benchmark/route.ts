import { after } from 'next/server';
import { NextRequest, NextResponse } from 'next/server';
import { runFullScan } from '../../../lib/scanner/index';

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const { yourUrl, competitorUrl } = await req.json();

    if (!yourUrl || !competitorUrl) {
      return NextResponse.json({ error: 'Both your URL and competitor URL are required.' }, { status: 400 });
    }

    const normalizeUrl = (url: string) =>
      new URL(url.startsWith('http') ? url : `https://${url}`).toString();

    let yourNorm: string;
    let compNorm: string;

    try {
      yourNorm = normalizeUrl(yourUrl);
      compNorm = normalizeUrl(competitorUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Run both scans in parallel (3 pages each for speed)
    const [yourResult, compResult] = await Promise.all([
      runFullScan(yourNorm, 3),
      runFullScan(compNorm, 3),
    ]);

    const buildSummary = (url: string, result: Awaited<ReturnType<typeof runFullScan>>) => ({
      url,
      framework: result.framework,
      pagesCrawled: result.pagesCrawled,
      scores: {
        security: result.securityScore,
        seo: result.seoScore,
        performance: result.performanceScore,
        gdpr: result.gdprScore,
        accessibility: result.accessibilityScore,
        overall: result.overallScore,
      },
      issuesByCategory: {
        security: result.issues.filter(i => i.category === 'security').length,
        seo: result.issues.filter(i => i.category === 'seo').length,
        performance: result.issues.filter(i => i.category === 'performance').length,
        gdpr: result.issues.filter(i => i.category === 'gdpr').length,
        accessibility: result.issues.filter(i => i.category === 'accessibility').length,
      },
      criticalIssues: result.issues.filter(i => i.severity === 'critical').length,
      highIssues: result.issues.filter(i => i.severity === 'high').length,
      topIssues: result.issues
        .filter(i => i.severity === 'critical' || i.severity === 'high')
        .slice(0, 5)
        .map(i => ({ title: i.title, category: i.category, severity: i.severity })),
    });

    return NextResponse.json({
      yours: buildSummary(yourNorm, yourResult),
      competitor: buildSummary(compNorm, compResult),
    });
  } catch (err: any) {
    console.error('Competitor benchmark error:', err);
    return NextResponse.json({ error: err.message || 'Benchmark failed' }, { status: 500 });
  }
}
