import { NextRequest, NextResponse } from 'next/server';
import { 
  runHallucinationScanner, 
  enrichHallucinationWithAI, 
  HallucinationIssue,
  runHallucinationScannerForUrl,
  analyzeUrlContentWithGroq
} from '../../../../../lib/scanner/hallucinationScanner';
import { crawlSite } from '../../../../../lib/scanner/crawler';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { extractZipSecurely, isSafeHostname } from '@/lib/scanner/securityUtils';
import { checkRateLimit, getClientIp } from '@/lib/rateLimiter';

const execAsync = promisify(exec);
const apiKey = process.env.GROQ_API_KEY || '';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limitResult = await checkRateLimit(`rate_limit:hallucinations_scan:${ip}`, 10, 60);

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

  let tempDir: string | null = null;
  try {
    const { mode, repoUrl, zipData, zipFileName, websiteUrl } = await req.json();
    let scanPath = '';

    if (mode === 'workspace' || !mode) {
      scanPath = path.resolve(process.cwd());
    } else if (mode === 'github') {
      if (!repoUrl) {
        return NextResponse.json({ error: 'GitHub Repository URL is required' }, { status: 400 });
      }

      try {
        new URL(repoUrl);
      } catch {
        return NextResponse.json({ error: 'Invalid GitHub URL format' }, { status: 400 });
      }

      const uuid = crypto.randomUUID();
      tempDir = path.resolve(process.cwd(), 'temp', `hallucination-clone-${uuid}`);
      fs.mkdirSync(tempDir, { recursive: true });

      console.log(`[Hallucinations API] Cloning ${repoUrl} into ${tempDir}`);
      
      try {
        await execAsync(`git clone --depth 1 ${repoUrl} "${tempDir}"`, { timeout: 30000 });
      } catch (cloneError: any) {
        console.error('Git clone failed:', cloneError);
        if (tempDir && fs.existsSync(tempDir)) {
          fs.rmSync(tempDir, { recursive: true, force: true });
        }
        return NextResponse.json({ 
          error: `Failed to clone repository. Verify the URL is correct and public. Details: ${cloneError.message || cloneError}` 
        }, { status: 500 });
      }

      scanPath = tempDir;
    } else if (mode === 'zip') {
      if (!zipData) {
        return NextResponse.json({ error: 'ZIP file data is required' }, { status: 400 });
      }

      const uuid = crypto.randomUUID();
      tempDir = path.resolve(process.cwd(), 'temp', `hallucination-zip-${uuid}`);
      fs.mkdirSync(tempDir, { recursive: true });

      const buffer = Buffer.from(zipData.split(',')[1] || zipData, 'base64');
      // Save under a hardcoded safe name to prevent path traversal/command injection on disk write
      const zipPath = path.join(tempDir, 'project.zip');
      fs.writeFileSync(zipPath, buffer);

      // Extract ZIP securely using our pure JS helper
      try {
        extractZipSecurely(zipPath, tempDir);
        fs.unlinkSync(zipPath);
      } catch (extractError: any) {
        console.error('ZIP extraction failed:', extractError);
        if (tempDir && fs.existsSync(tempDir)) {
          fs.rmSync(tempDir, { recursive: true, force: true });
        }
        return NextResponse.json({ 
          error: extractError.message || 'Failed to extract ZIP file. Ensure it is a valid compressed archive.' 
        }, { status: 500 });
      }

      scanPath = tempDir;
    } else if (mode === 'url') {
      if (!websiteUrl) {
        return NextResponse.json({ error: 'Website URL is required' }, { status: 400 });
      }

      let parsed: URL;
      try {
        parsed = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`);
      } catch {
        return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
      }

      const isSafe = await isSafeHostname(parsed.hostname);
      if (!isSafe) {
        return NextResponse.json({ error: 'Scanning local or private networks is not allowed' }, { status: 400 });
      }

      console.log(`[Hallucinations API] Crawling website: ${websiteUrl}`);
      let crawlData;
      try {
        // Crawl up to 2 pages to keep execution time fast (approx. 5-10s)
        crawlData = await crawlSite(websiteUrl, 2);
      } catch (crawlErr: any) {
        console.error('Website crawl failed:', crawlErr);
        return NextResponse.json({ error: `Failed to crawl target site: ${crawlErr.message || crawlErr}` }, { status: 500 });
      }

      if (!crawlData || !crawlData.pages || crawlData.pages.length === 0) {
        return NextResponse.json({ error: 'Failed to scrape content from the target URL. Verify the URL is correct and public.' }, { status: 500 });
      }

      console.log(`[Hallucinations API] Running static heuristics scanner on crawled contents (${crawlData.pages.length} pages)`);
      const report = await runHallucinationScannerForUrl(websiteUrl, crawlData.pages);

      // Run Groq AI scanner on the main homepage scraped content if API key is present
      if (apiKey) {
        console.log(`[Hallucinations API] Running Groq AI analysis on ${websiteUrl}`);
        const mainPage = crawlData.pages.find(p => p.url === websiteUrl) || crawlData.pages[0];
        if (mainPage && mainPage.html) {
          const aiIssues = await analyzeUrlContentWithGroq(websiteUrl, mainPage.html, apiKey);
          if (aiIssues && aiIssues.length > 0) {
            console.log(`[Hallucinations API] Groq found ${aiIssues.length} AI-detected issues.`);
            // Merge AI-detected issues into report.issues
            for (const aiIssue of aiIssues) {
              // Avoid duplicates by type & title comparison
              const duplicate = report.issues.find(
                i => i.type === aiIssue.type && i.title.toLowerCase() === aiIssue.title.toLowerCase()
              );
              if (!duplicate) {
                report.issues.push(aiIssue);
              }
            }
          }
        }
      }

      // Recompute overall metrics based on merged issues
      const totalDeductions = report.issues.reduce((sum, i) => sum + i.scoreDeduction, 0);
      report.overallScore = Math.max(10, 100 - totalDeductions);
      report.trustLoss = Math.min(50, Math.round(totalDeductions * 0.7));
      report.riskLevel = report.overallScore < 60 ? 'high' : report.overallScore < 85 ? 'medium' : 'low';

      // Update counters based on merged issues
      report.counts = {
        placeholderText: report.issues.filter(i => i.type === 'placeholder_text').length,
        dummyUserData: report.issues.filter(i => i.type === 'dummy_user_data').length,
        fakeTestimonials: report.issues.filter(i => i.type === 'fake_testimonials').length,
        fakeMetrics: report.issues.filter(i => i.type === 'fake_metrics').length,
        placeholderImages: report.issues.filter(i => i.type === 'placeholder_images').length,
        brokenIcons: report.issues.filter(i => i.type === 'broken_icons').length,
        fakeDashboards: report.issues.filter(i => i.type === 'fake_dashboards').length,
        generatedFAQs: report.issues.filter(i => i.type === 'generated_faqs').length,
        aiContentFingerprints: report.issues.filter(i => i.type === 'ai_fingerprints').length,
        fakeContacts: report.issues.filter(i => i.type === 'fake_contacts').length,
        seoBoilerplate: report.issues.filter(i => i.type === 'seo_boilerplate').length,
        hiddenArtifacts: report.issues.filter(i => i.type === 'hidden_artifacts').length
      };

      return NextResponse.json(report);
    } else {
      return NextResponse.json({ error: 'Unsupported scan mode' }, { status: 400 });
    }

    console.log(`[Hallucinations API] Scanning folder ${scanPath}`);
    const report = await runHallucinationScanner(scanPath);

    if (tempDir && fs.existsSync(tempDir)) {
      console.log(`[Hallucinations API] Cleaning up folder ${tempDir}`);
      fs.rmSync(tempDir, { recursive: true, force: true });
    }

    const enrichedIssues = [];
    for (const issue of report.issues) {
      const enriched = await enrichHallucinationWithAI(issue, apiKey);
      enrichedIssues.push(enriched);
    }
    report.issues = enrichedIssues;

    return NextResponse.json(report);
  } catch (err: any) {
    console.error('Hallucination scan route failed:', err);
    if (tempDir && fs.existsSync(tempDir)) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch (cleanErr) {
        console.error('Clean up failed in catch block:', cleanErr);
      }
    }
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
