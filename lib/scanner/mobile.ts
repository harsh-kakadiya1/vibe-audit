import { CrawlData, IssueDraft } from '../../types';

export function runMobileChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  for (const page of data.pages) {
    const html = page.html;

    // 1. Check for viewport meta tag
    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    if (!hasViewport) {
      issues.push({
        category: 'mobile',
        severity: 'critical',
        title: 'Missing Viewport Meta Tag',
        description: `The page ${page.url} is missing a viewport configuration meta tag. Mobile browsers will scale down the desktop layout, making content unreadably small. Add <meta name="viewport" content="width=device-width, initial-scale=1.0"> to your document head.`,
        affected_url: page.url,
        tool_hint: 'any',
      });
    }

    // 2. Check for layout tables (using tables for non-tabular content structure)
    const hasLayoutTable = /<table[^>]+(width|border|cellspacing)=/i.test(html) || ((html.match(/<table/gi) || []).length > 2 && !html.includes('<th'));
    if (hasLayoutTable) {
      issues.push({
        category: 'mobile',
        severity: 'high',
        title: 'Table Used for Layout',
        description: `Detected potential table-based structural layout on ${page.url}. Tables are not fluid and break on small mobile viewports. Rewrite the layout using CSS Flexbox or Grid.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }

    // 3. Check for fixed-width style rules (e.g. width: 1200px or width: 960px)
    const fixedWidthRegex = /style=["'][^"']*\bwidth:\s*\d{3,4}px/i;
    const fixedWidthMatch = html.match(fixedWidthRegex);
    if (fixedWidthMatch && fixedWidthMatch[0]) {
      issues.push({
        category: 'mobile',
        severity: 'medium',
        title: 'Fixed Width Styling Detected',
        description: `Found elements with hardcoded pixel widths (e.g., width: 1200px) in inline styles on ${page.url}. Fixed widths cause horizontal scrolling overflow on mobile screens. Replace with relative values (e.g., max-width: 100%, width: 100%).`,
        affected_url: page.url,
        detected_code: fixedWidthMatch[0],
        tool_hint: 'cursor',
      });
    }

    // 4. Flex container without wrap behavior
    const hasNoWrapFlex = /flex\s+(?!flex-wrap)\b/i.test(html) || /display:\s*flex;?\s*(?!flex-wrap)/i.test(html);
    if (hasNoWrapFlex && html.includes('flex-row')) {
      issues.push({
        category: 'mobile',
        severity: 'medium',
        title: 'Flex Row Container without Wrap',
        description: `Detected flex container layouts that lack wrapping instructions on ${page.url}. This causes items to stretch and overflow the screen boundary on narrow device screens. Add flex-wrap or configure column stacking.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }
  }

  return Promise.resolve(issues);
}
