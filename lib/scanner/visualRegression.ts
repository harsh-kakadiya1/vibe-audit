import { CrawlData, IssueDraft } from '../../types';

export function runVisualRegressionChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  for (const page of data.pages) {
    const html = page.html;

    // 1. Missing width and height attributes on images (Layout Shift / CLS)
    const imgRegex = /<img\s+([^>]*?)>/gi;
    let match;
    let missingDimensionsCount = 0;
    let firstMissingImg = '';

    while ((match = imgRegex.exec(html)) !== null) {
      const attrs = match[1];
      const hasWidth = /\bwidth\s*=/i.test(attrs) || /style=[^>]*\bwidth\b/i.test(attrs);
      const hasHeight = /\bheight\s*=/i.test(attrs) || /style=[^>]*\bheight\b/i.test(attrs);

      if (!hasWidth || !hasHeight) {
        missingDimensionsCount++;
        if (!firstMissingImg) firstMissingImg = match[0];
      }
    }

    if (missingDimensionsCount > 0) {
      issues.push({
        category: 'visual-regression',
        severity: 'medium',
        title: `Images Missing Explicit Dimensions (${missingDimensionsCount} found)`,
        description: `Found ${missingDimensionsCount} image(s) on ${page.url} that do not specify both width and height attributes. Without dimensions, the browser cannot reserve space before loading, causing layout shift (CLS) regressions when pages load.`,
        affected_url: page.url,
        detected_code: firstMissingImg.substring(0, 100),
        tool_hint: 'cursor',
      });
    }

    // 2. Check for missing font-display: swap in custom web fonts
    const hasWebFonts = html.includes('fonts.googleapis.com') || html.includes('@font-face');
    const hasFontSwap = html.includes('font-display: swap') || html.includes('font-display:swap') || html.includes('display=swap');
    if (hasWebFonts && !hasFontSwap) {
      issues.push({
        category: 'visual-regression',
        severity: 'low',
        title: 'Web Font Lacks font-display: swap',
        description: `Custom web font references on ${page.url} do not specify font-display: swap. This causes text to remain invisible (FOIT) or shift dramatically (FOUT) when custom fonts load. Configure font-display: swap.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }

    // 3. Dynamic absolute positioning shift
    const hasAbsoluteOverlaps = /position:\s*absolute;?\s*(top|left|right|bottom)/i.test(html) && !/position:\s*relative/i.test(html);
    if (hasAbsoluteOverlaps) {
      issues.push({
        category: 'visual-regression',
        severity: 'medium',
        title: 'Absolute Positioning Layout Regressions',
        description: `Detected dynamic absolute layouts that do not declare outer relative containers on ${page.url}. Refactor styles to use flexbox or proper relative coordinate containment.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }
  }

  return Promise.resolve(issues);
}
