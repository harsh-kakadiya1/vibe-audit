import { crawlSite } from './crawler';
import { runSecurityChecks } from './security';
import { runSeoChecks } from './seo';
import { runPerformanceChecks } from './performance';
import { runGdprChecks } from './gdpr';
import { runAccessibilityChecks } from './accessibility';
import { runGeoChecks } from './geo';
import { CrawlData, IssueDraft, SiteFramework } from '../../types';
import { detectHallucinations } from '../audits/hallucinationDetector';
import { analyzeConversion } from '../audits/conversionAudit';
import { analyzeGeo } from '../audits/geoAudit';
import { scanCodeForSecurityIssues, checkResponseHeaders } from '../audits/securityPlusPlus';
import { runCodeSmellsChecks } from './codeSmells';
import { runMobileChecks } from './mobile';
import { runVisualRegressionChecks } from './visualRegression';
import { runDependencyChecks } from './dependency';
import { runDeploymentChecks } from './deployment';
import { runUxAuditChecks } from './uxAudit';
import { runCodeSmellScanner } from './codeSmellScanner';
import { runHallucinationScanner } from './hallucinationScanner';
import crypto from 'crypto';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);

export interface ScanResult {
  issues: IssueDraft[];
  pagesCrawled: number;
  securityScore: number;
  seoScore: number;
  performanceScore: number;
  gdprScore: number;
  accessibilityScore: number;
  geoScore: number;
  conversionScore: number;
  hallucinationScore: number;
  overallScore: number;
  framework: SiteFramework;
  // Extended metadata from new audit modules
  hallucinationIssues?: import('../audits/hallucinationDetector').HallucinationIssue[];
  conversionChecks?: import('../audits/conversionAudit').ConversionAuditResult['checks'];
  geoChecks?: import('../audits/geoAudit').GeoScanResult['checks'];
}

export function calculateScores(issues: { category: string; severity: string }[], extra?: { conversionScore?: number; hallucinationScore?: number }) {
  const weights = { critical: 25, high: 10, medium: 5, low: 1 };

  const deduct = (list: typeof issues) =>
    list.reduce((sum, i) => sum + (weights[i.severity as keyof typeof weights] ?? 0), 0);

  const securityScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'security' || (i.category === 'dependency' && (i.severity === 'critical' || i.severity === 'high')))));
  const seoScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'seo')));
  const geoScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'geo')));
  const performanceScore = Math.max(0, 100 - deduct(issues.filter(i => 
    i.category === 'performance' || 
    i.category === 'deployment' || 
    i.category === 'visual-regression' || 
    i.category === 'code-smells' ||
    i.category === 'ux-audit' ||
    (i.category === 'dependency' && i.severity !== 'critical' && i.severity !== 'high')
  )));
  const gdprScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'gdpr')));
  const accessibilityScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'accessibility' || i.category === 'mobile')));
  const conversionScore = extra?.conversionScore ?? 100;
  const hallucinationScore = extra?.hallucinationScore ?? 100;

  // Weighted overall score (8 categories now)
  const overallScore = Math.round(
    securityScore * 0.25 +
    seoScore * 0.12 +
    geoScore * 0.12 +
    performanceScore * 0.13 +
    gdprScore * 0.10 +
    accessibilityScore * 0.10 +
    conversionScore * 0.10 +
    hallucinationScore * 0.08
  );

  return { securityScore, seoScore, performanceScore, gdprScore, accessibilityScore, geoScore, conversionScore, hallucinationScore, overallScore };
}

export async function runFullScan(
  url: string,
  maxPages: number = 5,
  scanModel?: string
): Promise<ScanResult> {
  // 1. Crawl the site
  const crawlData = await crawlSite(url, maxPages);

  // 2. Run all standard checks in parallel
  const [
    securityIssues,
    seoIssues,
    perfIssues,
    gdprIssues,
    a11yIssues,
    geoIssues,
    codeSmellsIssues,
    mobileIssues,
    visualRegressionIssues,
    dependencyIssues,
    deploymentIssues,
    uxAuditIssues
  ] = await Promise.all([
    runSecurityChecks(crawlData),
    scanModel === 'thinkfast' ? Promise.resolve([]) : runSeoChecks(crawlData),
    runPerformanceChecks(crawlData),
    runGdprChecks(crawlData),
    runAccessibilityChecks(crawlData),
    scanModel === 'thinkfast' ? Promise.resolve([]) : runGeoChecks(crawlData),
    runCodeSmellsChecks(crawlData),
    runMobileChecks(crawlData),
    runVisualRegressionChecks(crawlData),
    runDependencyChecks(crawlData),
    runDeploymentChecks(crawlData),
    runUxAuditChecks(crawlData)
  ]);

  // 3. Run new Production Readiness audit modules
  // Build a map of pageUrl → text for hallucination detection
  const pageTexts: Record<string, string> = {};
  for (const page of crawlData.pages) {
    // Strip HTML tags for plain text hallucination analysis
    pageTexts[page.url] = (page.text || page.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const homePage = crawlData.pages[0];
  const homeHtml = homePage?.html || '';

  // Hallucination Detector — runs on all pages
  const hallucinationResult = detectHallucinations(pageTexts);

  // Conversion Audit — runs on home page
  const conversionResult = analyzeConversion(homeHtml);

  // GEO++ — runs on home page + robots.txt
  const geoAuditResult = analyzeGeo({
    pageHtml: homeHtml,
    robotsTxt: crawlData.robotsTxt,
    llmsTxtContent: crawlData.llmsTxtContent,
    baseUrl: url,
  });

  // Security++ — scan JS code snippets for leaked secrets
  const scriptSnippets = crawlData.pages.flatMap(p => p.scripts ?? []).concat(crawlData.jsBundles ?? []);
  const secPlusIssues = scanCodeForSecurityIssues(scriptSnippets);

  // Check response headers if available
  const headerIssues = crawlData.responseHeaders
    ? checkResponseHeaders(crawlData.responseHeaders)
    : [];

  // 4. Convert new audit issues to IssueDraft format for uniform storage
  const hallucinationIssueDrafts: IssueDraft[] = hallucinationResult.issues.map(h => ({
    title: `[AI Hallucination] ${h.found}`,
    description: h.context,
    category: 'content',
    severity: h.severity === 'high' ? 'high' : h.severity === 'medium' ? 'medium' : 'low',
    affected_url: h.url,
    detected_code: h.found,
  }));

  const conversionIssueDrafts: IssueDraft[] = conversionResult.issues.map(c => ({
    title: c.title,
    description: `${c.description}\n\nFix: ${c.fix}\nExpected lift: ${c.estimatedLift}`,
    category: 'conversion',
    severity: c.severity,
    affected_url: url,
  }));

  const geoAuditIssueDrafts: IssueDraft[] = geoAuditResult.issues.map(g => ({
    title: g.title,
    description: `${g.description}\n\nFix: ${g.fix}\nImpact: ${g.estimatedImpact}`,
    category: 'geo',
    severity: g.severity === 'critical' ? 'high' : g.severity,
    affected_url: url,
  }));

  const secPlusIssueDrafts: IssueDraft[] = [...secPlusIssues, ...headerIssues].map(s => ({
    title: s.title,
    description: `${s.description}\n\nFix: ${s.fix}${s.owaspRef ? `\nOWASP: ${s.owaspRef}` : ''}`,
    category: 'security',
    severity: s.severity,
    affected_url: url,
    detected_code: s.evidence,
  }));

  const allIssues = [
    ...securityIssues,
    ...seoIssues,
    ...perfIssues,
    ...gdprIssues,
    ...a11yIssues,
    ...geoIssues,
    ...codeSmellsIssues,
    ...mobileIssues,
    ...visualRegressionIssues,
    ...dependencyIssues,
    ...deploymentIssues,
    ...uxAuditIssues,
    ...hallucinationIssueDrafts,
    ...conversionIssueDrafts,
    ...geoAuditIssueDrafts,
    ...secPlusIssueDrafts,
  ];

  // 5. Calculate scores including new modules
  const scores = calculateScores(allIssues, {
    conversionScore: conversionResult.score,
    hallucinationScore: hallucinationResult.score,
  });

  return {
    issues: allIssues,
    pagesCrawled: crawlData.pages.length,
    framework: crawlData.framework,
    ...scores,
    // Extended metadata
    hallucinationIssues: hallucinationResult.issues,
    conversionChecks: conversionResult.checks,
    geoChecks: geoAuditResult.checks,
  };
}

export async function runCodebaseScan(options: {
  mode: 'github' | 'zip';
  url: string;
  zipData?: string | null;
  zipFileName?: string | null;
}): Promise<ScanResult> {
  const issues: IssueDraft[] = [];
  const uuid = crypto.randomUUID();
  const tempDir = path.resolve(process.cwd(), 'temp', `scan-clone-${uuid}`);
  fs.mkdirSync(tempDir, { recursive: true });

  try {
    if (options.mode === 'github') {
      console.log(`[CodebaseScan] Cloning ${options.url} into ${tempDir}`);
      await execAsync(`git clone --depth 1 ${options.url} "${tempDir}"`, { timeout: 30000 });
    } else if (options.mode === 'zip' && options.zipData) {
      console.log(`[CodebaseScan] Extracting ZIP into ${tempDir}`);
      const buffer = Buffer.from(options.zipData.split(',')[1] || options.zipData, 'base64');
      const zipPath = path.join(tempDir, options.zipFileName || 'project.zip');
      fs.writeFileSync(zipPath, buffer);
      if (process.platform === 'win32') {
        await execAsync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${tempDir}' -Force"`);
      } else {
        await execAsync(`unzip -o "${zipPath}" -d "${tempDir}"`);
      }
      fs.unlinkSync(zipPath);
    }

    // 1. Run Code Smells static analyzer on directory
    console.log(`[CodebaseScan] Running Code Smells Analyzer on ${tempDir}`);
    const smellReport = await runCodeSmellScanner(tempDir);
    for (const issue of smellReport.issues) {
      issues.push({
        category: 'code-smells', // Map to code smells category
        severity: issue.severity,
        title: `[Code Smell] ${issue.title}`,
        description: `${issue.why}\n\n**Remedy**: ${issue.fix}`,
        affected_file: issue.files[0]?.split(':L')[0] || undefined,
        affected_line: issue.files[0]?.includes(':L') ? parseInt(issue.files[0].split(':L')[1]) : undefined,
        detected_code: undefined,
        tool_hint: 'any'
      });
    }

    // 2. Run Hallucination static analyzer on directory
    console.log(`[CodebaseScan] Running Hallucination Detector on ${tempDir}`);
    const halReport = await runHallucinationScanner(tempDir);
    for (const issue of halReport.issues) {
      issues.push({
        category: 'content',
        severity: issue.severity,
        title: `[Hallucination] ${issue.title}`,
        description: `${issue.why}\n\n**Remedy**: ${issue.fix}`,
        affected_file: issue.files[0]?.split(':L')[0] || undefined,
        affected_line: issue.files[0]?.includes(':L') ? parseInt(issue.files[0].split(':L')[1]) : undefined,
        detected_code: undefined,
        tool_hint: 'any'
      });
    }

    // 3. Scan code files for leaked secrets (Security++)
    console.log(`[CodebaseScan] Running Security checks on files`);
    const filesList = globAllFiles(tempDir);
    for (const file of filesList) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const relPath = path.relative(tempDir, file).replace(/\\/g, '/');
        const secMatches: { regex: RegExp; title: string; severity: 'critical' | 'high' | 'medium' | 'low'; desc: string }[] = [
          { regex: /sk_live_[0-9a-zA-Z]{24}/g, title: 'Leaked Stripe Live API Key', severity: 'critical', desc: 'A live Stripe API secret key was found in codebase source files. Exposing live payment keys allows attackers to make unauthorized charges or drain accounts.' },
          { regex: /postgresql:\/\/[^'"\s]+:[^'"\s]+@[^'"\s]+/g, title: 'Raw Postgres Connection String', severity: 'high', desc: 'A database connection string containing credentials was found hardcoded in source files. This exposes database structures and client tables to anyone with repository access.' },
          { regex: /AIzaSy[0-9a-zA-Z-_]{35}/g, title: 'Leaked Google API Key', severity: 'high', desc: 'A Google Cloud / Firebase API key was found hardcoded in source files. This allows billing abuse and unauthorized API calls.' }
        ];

        for (const match of secMatches) {
          let m;
          match.regex.lastIndex = 0;
          if ((m = match.regex.exec(content)) !== null) {
            const lineNum = content.substring(0, m.index).split('\n').length;
            issues.push({
              category: 'security',
              severity: match.severity,
              title: match.title,
              description: `${match.desc}\n\n**Matched location**: ${relPath} around line ${lineNum}`,
              affected_file: relPath,
              affected_line: lineNum,
              detected_code: m[0],
              tool_hint: 'any'
            });
          }
        }
      } catch (fileErr) {
        // skip failed reads
      }
    }

  } catch (err) {
    console.error('[CodebaseScan] Failed to execute scan steps:', err);
  } finally {
    if (fs.existsSync(tempDir)) {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch (cleanErr) {
        console.error('[CodebaseScan] Failed to delete temp dir:', cleanErr);
      }
    }
  }

  const scores = calculateScores(issues);

  return {
    issues,
    pagesCrawled: 0,
    securityScore: scores.securityScore,
    seoScore: scores.seoScore,
    performanceScore: scores.performanceScore,
    gdprScore: scores.gdprScore,
    accessibilityScore: scores.accessibilityScore,
    geoScore: scores.geoScore,
    conversionScore: scores.conversionScore,
    hallucinationScore: scores.hallucinationScore,
    overallScore: scores.overallScore,
    framework: 'unknown'
  };
}

function globAllFiles(dir: string): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      const name = file.toLowerCase();
      if (name !== 'node_modules' && name !== '.git' && name !== '.next' && name !== 'dist' && name !== 'build') {
        results = results.concat(globAllFiles(filePath));
      }
    } else {
      const ext = path.extname(file).toLowerCase();
      if (['.js', '.jsx', '.ts', '.tsx', '.json', '.html'].includes(ext)) {
        results.push(filePath);
      }
    }
  }
  return results;
}
