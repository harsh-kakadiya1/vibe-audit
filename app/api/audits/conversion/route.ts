import { NextRequest, NextResponse } from 'next/server';
import { crawlSite } from '../../../../lib/scanner/crawler';
import { analyzeConversion } from '../../../../lib/audits/conversionAudit';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Normalize URL
    let targetUrl: string;
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      targetUrl = parsed.toString();
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    console.log(`[Conversion API] Crawling: ${targetUrl}`);

    // Crawl only the home page (1 page is enough for conversion analysis)
    let crawlData;
    try {
      crawlData = await crawlSite(targetUrl, 1);
    } catch (crawlErr: any) {
      console.error('[Conversion API] Crawl failed:', crawlErr);
      return NextResponse.json(
        { error: `Failed to reach the target site: ${crawlErr.message || crawlErr}` },
        { status: 500 }
      );
    }

    if (!crawlData.pages || crawlData.pages.length === 0) {
      return NextResponse.json(
        { error: 'Could not load the page. Make sure the URL is publicly accessible.' },
        { status: 500 }
      );
    }

    const homePage = crawlData.pages[0];
    const html = homePage.html || '';

    if (!html) {
      return NextResponse.json(
        { error: 'The page returned no HTML content.' },
        { status: 500 }
      );
    }

    console.log(`[Conversion API] Running conversion analysis on ${targetUrl} (${html.length} bytes)`);

    const result = analyzeConversion(html);

    return NextResponse.json({
      url: targetUrl,
      pageTitle: html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || targetUrl,
      ...result,
    });
  } catch (err: any) {
    console.error('[Conversion API] Error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
