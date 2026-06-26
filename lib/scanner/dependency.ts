import { CrawlData, IssueDraft } from '../../types';

export function runDependencyChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  for (const page of data.pages) {
    const html = page.html;

    // Scan for script tags loading outdated CDN library versions
    // 1. Outdated jQuery (e.g. jquery@1.x or jquery@2.x or jquery/1.x/jquery.js)
    const jqueryMatch = html.match(/src=["'][^"']*jquery[_-]?v?(1\.\d+\.\d+|2\.\d+\.\d+|3\.[0-4]\.\d+)[^"']*["']/i);
    if (jqueryMatch) {
      issues.push({
        category: 'dependency',
        severity: 'high',
        title: `Outdated jQuery Version Loaded (${jqueryMatch[1] || 'Legacy'})`,
        description: `The page ${page.url} loads jQuery version ${jqueryMatch[1] || 'Legacy'} via CDN. Older jQuery versions suffer from multiple known cross-site scripting (XSS) vulnerabilities. Upgrade to jQuery >= 3.5.0.`,
        affected_url: page.url,
        detected_code: jqueryMatch[0],
        tool_hint: 'any',
      });
    }

    // 2. Outdated Bootstrap (e.g. bootstrap@3.x or bootstrap@4.x)
    const bootstrapMatch = html.match(/src=["'][^"']*bootstrap[_-]?v?([1-4]\.\d+\.\d+)[^"']*["']/i);
    if (bootstrapMatch) {
      issues.push({
        category: 'dependency',
        severity: 'medium',
        title: `Legacy Bootstrap Version Loaded (${bootstrapMatch[1]})`,
        description: `The page ${page.url} imports Bootstrap ${bootstrapMatch[1]} framework files. Older major versions are deprecated and carry CSS validation issues. Migrate to Bootstrap 5 or use Tailwind CSS.`,
        affected_url: page.url,
        detected_code: bootstrapMatch[0],
        tool_hint: 'any',
      });
    }

    // 3. Outdated Lodash (lodash < 4.17.21 prototype pollution)
    const lodashMatch = html.match(/src=["'][^"']*lodash[_-]?v?(3\.\d+\.\d+|4\.[0-16]\.\d+)[^"']*["']/i);
    if (lodashMatch) {
      issues.push({
        category: 'dependency',
        severity: 'critical',
        title: `Vulnerable Lodash Version Loaded (${lodashMatch[1]})`,
        description: `The page ${page.url} loads lodash version ${lodashMatch[1]} containing a critical Prototype Pollution vulnerability (CVE-2020-8203). Upgrade to lodash >= 4.17.21 immediately.`,
        affected_url: page.url,
        detected_code: lodashMatch[0],
        tool_hint: 'any',
      });
    }

    // 4. Insecure HTTP imports (loading scripts from http:// rather than https://)
    const insecureScriptRegex = /<script\s+[^>]*src=["']http:\/\/([^"']+)["']/gi;
    const insecureMatch = html.match(insecureScriptRegex);
    if (insecureMatch && insecureMatch[0]) {
      issues.push({
        category: 'dependency',
        severity: 'high',
        title: 'Insecure Script Dependency Loaded (HTTP)',
        description: `Detected a script tag importing resource over unencrypted HTTP on ${page.url}. This exposes the page to man-in-the-middle code injection attacks. Change the script protocol to https://.`,
        affected_url: page.url,
        detected_code: insecureMatch[0],
        tool_hint: 'any',
      });
    }
  }

  return Promise.resolve(issues);
}
