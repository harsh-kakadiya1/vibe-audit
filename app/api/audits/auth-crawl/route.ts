import { NextRequest, NextResponse } from 'next/server';
import { runAuthenticatedCrawl } from '../../../../lib/scanner/authenticatedCrawler';
import { crawlSite } from '../../../../lib/scanner/crawler';

export async function POST(req: NextRequest) {
  try {
    const { targetUrl, loginUrl, email, password, maxPages = 5 } = await req.json();

    if (!targetUrl || !loginUrl || !email || !password) {
      return NextResponse.json(
        { error: 'Target URL, Login URL, Email, and Password are all required.' },
        { status: 400 }
      );
    }

    // Normalize URLs
    let normalizedTarget: string;
    let normalizedLogin: string;
    try {
      normalizedTarget = new URL(targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`).toString();
      normalizedLogin = new URL(loginUrl.startsWith('http') ? loginUrl : `https://${loginUrl}`).toString();
    } catch {
      return NextResponse.json({ error: 'Invalid URL formats provided.' }, { status: 400 });
    }

    console.log(`[AuthCrawl API] Launching authenticated crawl for: ${normalizedTarget}`);

    // Execute real Playwright crawler
    const result = await runAuthenticatedCrawl({
      targetUrl: normalizedTarget,
      loginUrl: normalizedLogin,
      loginEmail: email,
      loginPassword: password,
      maxPages,
    });

    if (result.success) {
      // Crawl was successful, let's grab some metadata about the root page headers as well
      let rootHeaders: Record<string, string> = {};
      try {
        const rootCrawl = await crawlSite(normalizedTarget, 1);
        rootHeaders = rootCrawl.responseHeaders || {};
      } catch (e) {
        console.warn('[AuthCrawl API] Could not fetch root page headers:', e);
      }

      // Check cookie security if headers exist
      const cookieHeader = rootHeaders['set-cookie'] || rootHeaders['Set-Cookie'] || '';
      const lowerCookie = typeof cookieHeader === 'string' ? cookieHeader.toLowerCase() : '';
      const cookieDiagnostics = {
        httpOnly: lowerCookie.includes('httponly'),
        secure: lowerCookie.includes('secure'),
        sameSite: lowerCookie.includes('samesite'),
        foundCookie: !!cookieHeader,
      };

      return NextResponse.json({
        success: true,
        pagesFound: result.pagesFound,
        loginDetected: result.loginDetected,
        cookieDiagnostics,
        scanCompletedAt: new Date().toISOString(),
      });
    }

    // If the crawl failed, return the actual error so the user knows exactly what failed
    console.error(`[AuthCrawl API] Playwright crawl failed: ${result.errorMessage}`);
    return NextResponse.json({
      error: result.errorMessage || 'Authenticated crawl failed. Playwright could not log in or locate authentication fields.',
      success: false,
    }, { status: 400 });

  } catch (err: any) {
    console.error('[AuthCrawl API] Error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
