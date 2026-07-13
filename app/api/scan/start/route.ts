import { after } from 'next/server';
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/auth';
import { runScanJobDirect } from '../../../../lib/scanner/workerService';
import { getProfileById, findOrCreateSite, createScan, updateProfileScanLimits, updateProfileCredits } from '../../../../lib/db/service';
import { isSafeHostname } from '@/lib/scanner/securityUtils';
import { checkRateLimit, getClientIp } from '../../../../lib/rateLimiter';

export const maxDuration = 300; // Extend max Vercel function duration to 5 min

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limitResult = await checkRateLimit(`rate_limit:scan_start:${ip}`, 10, 60);

    const headers = new Headers();
    headers.set('X-RateLimit-Limit', String(limitResult.limit));
    headers.set('X-RateLimit-Remaining', String(limitResult.remaining));
    headers.set('X-RateLimit-Reset', String(Math.ceil(limitResult.reset / 1000)));

    if (!limitResult.success) {
      headers.set('Retry-After', String(Math.ceil((limitResult.reset - Date.now()) / 1000)));
      return NextResponse.json(
        { error: 'Too many scan requests. Please try again in a minute.' },
        { status: 429, headers }
      );
    }
    const { 
      url, 
      siteId, 
      scanModel, 
      loginUrl, 
      loginEmail, 
      loginPassword,
      mode = 'website',
      zipData,
      zipFileName 
    } = await req.json();

    let targetUrl: string;

    if (mode === 'zip') {
      targetUrl = `zip:${zipFileName || 'project.zip'}`;
    } else {
      if (!url) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 });
      }

      // Validate URL format
      let parsed: URL;
      try {
        parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
        targetUrl = parsed.toString();
      } catch {
        return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
      }

      // Prevent SSRF: block local/private hosts
      const isSafe = await isSafeHostname(parsed.hostname);
      if (!isSafe) {
        return NextResponse.json({ error: 'Scanning local or private networks is not allowed' }, { status: 400 });
      }
    }

    // Get current authenticated user (if any)
    const user = await getCurrentUser();

    let userId = user?.id || null;
    let plan = 'free';


    // For anonymous users, check cookie-based limit
    if (!userId) {
      const hasScannedCookie = req.cookies.get('vibe_anon_scanned');
      if (hasScannedCookie) {
        return NextResponse.json(
          { error: 'Daily scan limit reached. Please sign up or log in to scan more.' },
          { status: 429 }
        );
      }
    }

    // If logged in, check profile and limits
    if (userId) {
      const profile = await getProfileById(userId);

      if (profile) {
        plan = profile.plan;

        // Reset limits if a new day has started
        const resetAt = new Date(profile.scans_reset_at);
        const now = new Date();
        const isNewDay = now.toDateString() !== resetAt.toDateString();

        let scansUsed = profile.scans_used_today;
        if (isNewDay) {
          scansUsed = 0;
          await updateProfileScanLimits(userId, 0, now.toISOString());
        }

        // Enforce scan limits
        if (plan === 'free' && scansUsed >= 1) {
          if (profile.credits && profile.credits > 0) {
            // Consume 1 credit
            await updateProfileCredits(userId, profile.credits - 1);
          } else {
            return NextResponse.json(
              { error: 'Daily scan limit reached. Upgrade to Pro or buy/add credits.' },
              { status: 429 }
            );
          }
        }
      }
    }

    // Find or create site record
    let siteRecordId = siteId;
    if (!siteRecordId) {
      siteRecordId = await findOrCreateSite(targetUrl, userId);
    }

    // Create the scan record in queued state
    const newScanId = await createScan(siteRecordId, userId, scanModel || 'thinkfast');

    // Increment user scan usage count
    if (userId) {
      const profile = await getProfileById(userId);
      const currentUsed = profile?.scans_used_today || 0;
      await updateProfileScanLimits(userId, currentUsed + 1, profile?.scans_reset_at || new Date().toISOString());
    }

    const payload = { 
      scanId: newScanId, 
      url: targetUrl, 
      userId: userId || 'anonymous', 
      scanModel: scanModel || 'thinkfast',
      // Auth credentials — passed in-memory only, never persisted
      loginUrl: loginUrl || null,
      loginEmail: loginEmail || null,
      loginPassword: loginPassword || null,
      mode: mode || 'website',
      zipData: zipData || null,
      zipFileName: zipFileName || null,
    };

    // Use next/server `after()` to run the scan AFTER the response is sent.
    // This keeps the API response fast while the scan runs in the background.
    // Works on both Vercel serverless and local dev.
    after(async () => {
      try {
        await runScanJobDirect(payload);
      } catch (err) {
        console.error(`Background scan error for ${newScanId}:`, err);
      }
    });

    const response = NextResponse.json({ scanId: newScanId });
    if (!userId) {
      // Set anonymous scan limit cookie for 24 hours
      response.cookies.set('vibe_anon_scanned', 'true', {
        maxAge: 86400,
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
    }
    return response;
  } catch (err: any) {
    console.error('Error starting scan:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
