import { runFullScan, runCodebaseScan } from './index';
import { generateFixPromptsBatch } from '../ai/generatePrompt';
import { SiteFramework } from '../../types';
import { updateScanStatus, insertIssues, completeScan, failScan } from '../db/service';
import { runAuthenticatedCrawl } from './authenticatedCrawler';

export async function runScanJobDirect(job: {
  scanId: string;
  url: string;
  userId: string;
  scanModel?: string;
  loginUrl?: string | null;
  loginEmail?: string | null;
  loginPassword?: string | null;
  mode?: string;
  zipData?: string | null;
  zipFileName?: string | null;
}) {
  console.log(`Starting scan job ${job.scanId} for URL ${job.url} (mode: ${job.mode || 'website'})`);

  // 1. Update scan status to 'running'
  try {
    await updateScanStatus(job.scanId, 'running', new Date().toISOString());
  } catch (startError) {
    console.error(`Failed to update status to running for scan ${job.scanId}:`, startError);
    return;
  }

  try {
    let scanResult;

    if (job.mode === 'github' || job.mode === 'zip') {
      // Perform codebase AST/regex scanner directly
      const timeoutMs = 90000;
      const scanPromise = runCodebaseScan({
        mode: job.mode,
        url: job.url,
        zipData: job.zipData,
        zipFileName: job.zipFileName
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error(`Codebase scan job timed out after ${timeoutMs / 1000} seconds`)), timeoutMs);
      });

      scanResult = await Promise.race([scanPromise, timeoutPromise]);
    } else {
      // 2. If auth credentials provided, run authenticated crawl first
      let authPages: string[] = [];
      if (job.loginUrl && job.loginEmail && job.loginPassword) {
        console.log(`[AuthCrawl] Auth credentials provided — running authenticated crawl for ${job.scanId}`);
        const authResult = await runAuthenticatedCrawl({
          targetUrl: job.url,
          loginUrl: job.loginUrl,
          loginEmail: job.loginEmail,
          loginPassword: job.loginPassword,
          maxPages: job.scanModel === 'thinkfast' ? 10 : 25,
        });

        if (authResult.success) {
          authPages = authResult.pagesFound;
          console.log(`[AuthCrawl] Found ${authPages.length} authenticated pages`);
        } else {
          console.warn(`[AuthCrawl] Failed: ${authResult.errorMessage}`);
        }
      }

      // 3. Perform the standard crawl and audits
      const maxPages = job.scanModel === 'thinkfast' ? 5 : 20;
      const timeoutMs = (job.loginUrl && job.loginEmail) ? 180000 : 90000;
      const scanPromise = runFullScan(job.url, maxPages, job.scanModel);
      
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error(`Scan job timed out after ${timeoutMs / 1000} seconds`)), timeoutMs);
      });

      scanResult = await Promise.race([scanPromise, timeoutPromise]);
      if (authPages.length > 0) {
        (scanResult as any).authenticatedPages = authPages;
      }
    }

    console.log(`Scan completed for ${job.scanId}. Found ${scanResult.issues.length} issues.`);

    // 3. Generate AI fix prompts for issues in parallel batches of 5
    const issuesWithPrompts = [];
    const batchSize = 5;

    for (let i = 0; i < scanResult.issues.length; i += batchSize) {
      const batch = scanResult.issues.slice(i, i + batchSize);
      
      const batchInputs = batch.map((issueDraft, idx) => ({
        tempId: String(idx),
        title: issueDraft.title,
        description: issueDraft.description,
        category: issueDraft.category,
        severity: issueDraft.severity,
        affectedFile: issueDraft.affected_file,
        affectedLine: issueDraft.affected_line,
        affectedUrl: issueDraft.affected_url,
        detectedCode: issueDraft.detected_code,
      }));

      const promptsMap = await generateFixPromptsBatch(
        batchInputs,
        scanResult.framework,
        job.scanModel || 'thinkfast'
      );

      const processedBatch = batch.map((issueDraft, idx) => {
        const fixPrompt = promptsMap[String(idx)] || '';
        return {
          scan_id: job.scanId,
          category: issueDraft.category,
          severity: issueDraft.severity,
          title: issueDraft.title,
          description: issueDraft.description,
          affected_file: issueDraft.affected_file || null,
          affected_line: issueDraft.affected_line || null,
          affected_url: issueDraft.affected_url || null,
          fix_prompt: fixPrompt,
          tool_hint: issueDraft.tool_hint || 'any',
          is_resolved: false,
        };
      });

      issuesWithPrompts.push(...processedBatch);

      // Brief delay to prevent hitting rate limits
      if (i + batchSize < scanResult.issues.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    // 4. Save issues to DB
    if (issuesWithPrompts.length > 0) {
      await insertIssues(issuesWithPrompts);
    }

    // 5. Update scan with scores, complete status
    await completeScan(job.scanId, {
      securityScore: scanResult.securityScore,
      seoScore: scanResult.seoScore,
      performanceScore: scanResult.performanceScore,
      gdprScore: scanResult.gdprScore,
      accessibilityScore: scanResult.accessibilityScore,
      geoScore: scanResult.geoScore,
      overallScore: scanResult.overallScore,
      pagesCrawled: scanResult.pagesCrawled,
    });

    console.log(`Scan job ${job.scanId} fully processed and updated successfully.`);
  } catch (err: any) {
    console.error(`Error processing scan ${job.scanId}:`, err);
    
    // Mark scan as failed in database
    try {
      await failScan(job.scanId);
    } catch (dbErr) {
      console.error('Failed to mark scan as failed in DB:', dbErr);
    }
  }
}
