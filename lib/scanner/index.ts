import { crawlSite } from './crawler';
import { runSecurityChecks } from './security';
import { runSeoChecks } from './seo';
import { runPerformanceChecks } from './performance';
import { CrawlData, IssueDraft, SiteFramework } from '../../types';

export interface ScanResult {
  issues: IssueDraft[];
  pagesCrawled: number;
  securityScore: number;
  seoScore: number;
  performanceScore: number;
  overallScore: number;
  framework: SiteFramework;
}

export function calculateScores(issues: { category: string; severity: string }[]) {
  const weights = { critical: 25, high: 10, medium: 5, low: 1 };

  const secIssues = issues.filter(i => i.category === 'security');
  const seoIssues = issues.filter(i => i.category === 'seo');
  const perfIssues = issues.filter(i => i.category === 'performance');

  const deduct = (list: typeof issues) =>
    list.reduce((sum, i) => sum + (weights[i.severity as keyof typeof weights] ?? 0), 0);

  const securityScore = Math.max(0, 100 - deduct(secIssues));
  const seoScore = Math.max(0, 100 - deduct(seoIssues));
  const performanceScore = Math.max(0, 100 - deduct(perfIssues));
  const overallScore = Math.round(
    securityScore * 0.5 + seoScore * 0.3 + performanceScore * 0.2
  );

  return {
    securityScore,
    seoScore,
    performanceScore,
    overallScore,
  };
}

export async function runFullScan(
  url: string,
  maxPages: number = 5
): Promise<ScanResult> {
  // 1. Crawl the site
  const crawlData = await crawlSite(url, maxPages);

  // 2. Run all checks in parallel
  const [securityIssues, seoIssues, perfIssues] = await Promise.all([
    runSecurityChecks(crawlData),
    runSeoChecks(crawlData),
    runPerformanceChecks(crawlData),
  ]);

  const allIssues = [...securityIssues, ...seoIssues, ...perfIssues];

  // 3. Calculate scores
  const scores = calculateScores(allIssues);

  return {
    issues: allIssues,
    pagesCrawled: crawlData.pages.length,
    framework: crawlData.framework,
    ...scores,
  };
}
