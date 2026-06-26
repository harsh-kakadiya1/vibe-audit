import { CrawlData, IssueDraft } from '../../types';

export function runUxAuditChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  for (const page of data.pages) {
    const html = page.html;

    // 1. Check for primary call to action (CTA) visibility on the home page
    if (page.url === data.url || page.url === `${new URL(data.url).origin}/`) {
      const hasMainButton = /<button[^>]*class=[^>]*\b(btn|button|cta|get-started|signup|register|login|primary|bg-)\b[^>]*>/gi.test(html) || /<a[^>]*class=[^>]*\b(btn|button|cta|get-started|signup|register|login|primary|bg-)\b[^>]*>/gi.test(html);
      
      if (!hasMainButton) {
        issues.push({
          category: 'ux-audit',
          severity: 'high',
          title: 'Missing Standout Call to Action (CTA)',
          description: `The landing page lacks a prominent visual Call-to-Action button above the fold. Users should immediately spot the next action (e.g. 'Get Started', 'Start Free Trial') within 3 seconds of landing. Design a contrasting CTA button.`,
          affected_url: page.url,
          tool_hint: 'cursor',
        });
      }
    }

    // 2. Inconsistent corner radii smell / visual layout tension
    const countRoundedFull = (html.match(/rounded-full/gi) || []).length;
    const countRounded2xl = (html.match(/rounded-2xl|rounded-3xl/gi) || []).length;
    const countRoundedMd = (html.match(/rounded-md|rounded-lg/gi) || []).length;
    
    // If there is a high mixture of all three on components
    if (countRoundedFull > 2 && countRounded2xl > 2 && countRoundedMd > 2) {
      issues.push({
        category: 'ux-audit',
        severity: 'low',
        title: 'Visual Style Inconsistency (Border Radii)',
        description: `Detected highly mismatched styling rules (e.g., using rounded-md, rounded-2xl, and rounded-full cards concurrently) on ${page.url}. Consolidate card and button styling tokens for brand uniformity.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }

    // 3. Broken navigation link placeholders (href="#")
    const emptyLinksRegex = /<a[^>]*href=["']#(?!content|main|top)[a-zA-Z0-9_-]*["']/gi;
    const emptyLinks = html.match(emptyLinksRegex) || [];
    if (emptyLinks.length > 3 && emptyLinks[0]) {
      issues.push({
        category: 'ux-audit',
        severity: 'medium',
        title: `Dead Anchor Links (${emptyLinks.length} found)`,
        description: `Found ${emptyLinks.length} dead or placeholder links (href="#") on ${page.url}. Broken navigation items degrade user trust and increase user frustration. Replace placeholder links with valid paths.`,
        affected_url: page.url,
        detected_code: emptyLinks[0],
        tool_hint: 'cursor',
      });
    }
  }

  return Promise.resolve(issues);
}
