import { crawlSite } from './crawler';
import { runSecurityChecks } from './security';
import { runSeoChecks } from './seo';
import { runPerformanceChecks } from './performance';
import { runGdprChecks } from './gdpr';
import { runAccessibilityChecks } from './accessibility';
import { runGeoChecks } from './geo';
import { CrawlData, IssueDraft, SiteFramework } from '../../types';

export interface ScanResult {
  issues: IssueDraft[];
  pagesCrawled: number;
  securityScore: number;
  seoScore: number;
  performanceScore: number;
  gdprScore: number;
  accessibilityScore: number;
  geoScore: number;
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
  const geoScore = Math.max(0, 100 - deduct(issues.filter(i => i.category === 'geo')));

  // Weighted overall: Security 30%, SEO 15%, GEO 15%, Perf 15%, GDPR 12.5%, a11y 12.5%
  const overallScore = Math.round(
    securityScore * 0.30 +
    seoScore * 0.15 +
    geoScore * 0.15 +
    performanceScore * 0.15 +
    gdprScore * 0.125 +
    accessibilityScore * 0.125
  );

  return { securityScore, seoScore, performanceScore, gdprScore, accessibilityScore, geoScore, overallScore };
}

export async function runFullScan(
  url: string,
  maxPages: number = 5,
  scanModel?: string
): Promise<ScanResult> {
  // 1. Crawl the site
  const crawlData = await crawlSite(url, maxPages);

  // 2. Run all checks in parallel
  const [securityIssues, seoIssues, perfIssues, gdprIssues, a11yIssues, geoIssues] = await Promise.all([
    runSecurityChecks(crawlData),
    scanModel === 'thinkfast' ? Promise.resolve([]) : runSeoChecks(crawlData),
    runPerformanceChecks(crawlData),
    runGdprChecks(crawlData),
    runAccessibilityChecks(crawlData),
    scanModel === 'thinkfast' ? Promise.resolve([]) : runGeoChecks(crawlData),
  ]);

  const allIssues = [...securityIssues, ...seoIssues, ...perfIssues, ...gdprIssues, ...a11yIssues, ...geoIssues];

  // 3. Calculate scores
  const scores = calculateScores(allIssues);

  return {
    issues: allIssues,
    pagesCrawled: crawlData.pages.length,
    framework: crawlData.framework,
    ...scores,
  };
}
