import { crawlSite } from './crawler';
import { runSecurityChecks } from './security';
import { runSeoChecks } from './seo';
import { runPerformanceChecks } from './performance';
import { runGdprChecks } from './gdpr';
import { runAccessibilityChecks } from './accessibility';
import { CrawlData, IssueDraft, SiteFramework } from '../../types';

export interface ScanResult {
  issues: IssueDraft[];
  pagesCrawled: number;
  securityScore: number;
  seoScore: number;
  performanceScore: number;
  gdprScore: number;
  accessibilityScore: number;
  overallScore: number;
  framework: SiteFramework;
}

export function calculateScores(issues: { category: string; severity: string }[]) {
  const weights = { critical: 25, high: 10, medium: 5, low: 1 };

  const deduct = (list: typeof issues) =>
    list.reduce((sum, i) => sum + (weights[i.severity as keyof typeof weights] ?? 0), 0);

  const securityScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'security')));
  const seoScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'seo')));
  const performanceScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'performance')));
  const gdprScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'gdpr')));
  const accessibilityScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'accessibility')));

  // Weighted overall: Security 35%, SEO 20%, Perf 15%, GDPR 15%, a11y 15%
  const overallScore = Math.round(
    securityScore * 0.35 +
    seoScore * 0.20 +
    performanceScore * 0.15 +
    gdprScore * 0.15 +
    accessibilityScore * 0.15
  );

  return { securityScore, seoScore, performanceScore, gdprScore, accessibilityScore, overallScore };
}

export async function runFullScan(
  url: string,
  maxPages: number = 5
): Promise<ScanResult> {
  // 1. Crawl the site
  const crawlData = await crawlSite(url, maxPages);

  // 2. Run all checks in parallel
  const [securityIssues, seoIssues, perfIssues, gdprIssues, a11yIssues] = await Promise.all([
    runSecurityChecks(crawlData),
    runSeoChecks(crawlData),
    runPerformanceChecks(crawlData),
    runGdprChecks(crawlData),
    runAccessibilityChecks(crawlData),
  ]);

  const allIssues = [...securityIssues, ...seoIssues, ...perfIssues, ...gdprIssues, ...a11yIssues];

  // 3. Calculate scores
  const scores = calculateScores(allIssues);

  return {
    issues: allIssues,
    pagesCrawled: crawlData.pages.length,
    framework: crawlData.framework,
    ...scores,
  };
}
