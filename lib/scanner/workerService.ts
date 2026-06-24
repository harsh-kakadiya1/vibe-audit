import { runFullScan } from './index';
import { generateFixPromptsBatch } from '../ai/generatePrompt';
import { SiteFramework } from '../../types';
import { updateScanStatus, insertIssues, completeScan, failScan } from '../db/service';

export async function runScanJobDirect(job: { scanId: string; url: string; userId: string; scanModel?: string }) {
  console.log(`Starting scan job ${job.scanId} for URL ${job.url}`);

  // 1. Update scan status to 'running'
  try {
    await updateScanStatus(job.scanId, 'running', new Date().toISOString());
  } catch (startError) {
    console.error(`Failed to update status to running for scan ${job.scanId}:`, startError);
    return;
  }

  try {
    // 2. Perform the crawl and audits
    // Set a hard timeout of 90 seconds
    const maxPages = job.scanModel === 'thinkfast' ? 5 : 20;
    const scanPromise = runFullScan(job.url, maxPages, job.scanModel);
    
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Scan job timed out after 90 seconds')), 90000);
    });

    const scanResult = await Promise.race([scanPromise, timeoutPromise]);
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
