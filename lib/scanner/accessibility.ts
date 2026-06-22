import { CrawlData, IssueDraft } from '../../types';

export async function runAccessibilityChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];
  const add = (draft: IssueDraft) => issues.push(draft);

  checkImagesWithoutAlt(data, add);
  checkMissingAriaLabels(data, add);
  checkFormLabels(data, add);
  checkHeadingHierarchy(data, add);
  checkColorContrastHints(data, add);
  checkKeyboardNavigation(data, add);
  checkLanguageAttribute(data, add);
  checkFocusIndicators(data, add);

  return issues;
}

// 1. Images without alt text
function checkImagesWithoutAlt(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const imgRegex = /<img(?![^>]*\balt\s*=)[^>]*>/gi;
    const matches = page.html.match(imgRegex) || [];

    // Filter out decorative patterns that legitimately have no alt
    const problematic = matches.filter(
      m => !m.includes('role="presentation"') && !m.includes("role='presentation'") && !m.includes('alt=""') && !m.includes("alt=''")
    );

    if (problematic.length > 0 && problematic[0]) {
      add({
        category: 'accessibility',
        severity: problematic.length > 3 ? 'high' : 'medium',
        title: `Images Missing Alt Text (${problematic.length} found)`,
        description: `Found ${problematic.length} <img> tag(s) on ${page.url} without an alt attribute. Screen readers cannot describe these images to visually impaired users, violating WCAG 2.1 Success Criterion 1.1.1 (Non-text Content).`,
        affected_url: page.url,
        detected_code: problematic[0].substring(0, 80),
        tool_hint: 'cursor',
      });
    }
  }
}

// 2. Missing ARIA labels on interactive elements
function checkMissingAriaLabels(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const html = page.html;

    // Buttons with no text content and no aria-label
    const iconButtonRegex = /<button(?![^>]*aria-label)[^>]*>\s*(<svg|<i\s)[^<]*<\/button>/gi;
    const iconButtons = html.match(iconButtonRegex) || [];

    if (iconButtons.length > 0 && iconButtons[0]) {
      add({
        category: 'accessibility',
        severity: 'high',
        title: `Icon Buttons Missing ARIA Labels (${iconButtons.length} found)`,
        description: `Found ${iconButtons.length} button(s) containing only icons (SVG/icon) without an aria-label attribute on ${page.url}. Screen readers will announce these as "button" with no context, making them inaccessible. Add aria-label="Description" to each.`,
        affected_url: page.url,
        detected_code: iconButtons[0].substring(0, 80),
        tool_hint: 'cursor',
      });
    }

    // Links with no text and no aria-label
    const emptyLinkRegex = /<a(?![^>]*aria-label)(?![^>]*aria-labelledby)[^>]*>\s*(<svg|<i\s|<img[^>]*alt=""|\s*)<\/a>/gi;
    const emptyLinks = html.match(emptyLinkRegex) || [];

    if (emptyLinks.length > 0) {
      add({
        category: 'accessibility',
        severity: 'medium',
        title: `Links Without Accessible Names (${emptyLinks.length} found)`,
        description: `Found ${emptyLinks.length} link(s) on ${page.url} that have no text content and no aria-label. Screen readers cannot communicate the link destination to users. Add aria-label or visible text.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }
  }
}

// 3. Form inputs without labels
function checkFormLabels(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const html = page.html;
    const hasForms = html.toLowerCase().includes('<form');

    if (!hasForms) continue;

    // Input elements without id and no aria-label and no aria-labelledby
    const inputRegex = /<input(?![^>]*type=["'](?:hidden|submit|button|reset|checkbox|radio)["'])(?![^>]*aria-label)(?![^>]*aria-labelledby)(?![^>]*\bid\s*=)[^>]*>/gi;
    const unlabeledInputs = html.match(inputRegex) || [];

    if (unlabeledInputs.length > 0 && unlabeledInputs[0]) {
      add({
        category: 'accessibility',
        severity: 'high',
        title: `Form Inputs Without Labels (${unlabeledInputs.length} found)`,
        description: `Found ${unlabeledInputs.length} form input(s) on ${page.url} without an associated <label>, aria-label, or aria-labelledby. Screen reader users cannot identify what data to enter. This violates WCAG 2.1 Success Criterion 1.3.1 (Info and Relationships).`,
        affected_url: page.url,
        detected_code: unlabeledInputs[0].substring(0, 80),
        tool_hint: 'cursor',
      });
    }
  }
}

// 4. Heading hierarchy issues
function checkHeadingHierarchy(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const html = page.html;

    // Count H1 tags
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    const h2Matches = html.match(/<h2[\s>]/gi) || [];

    if (h1Matches.length === 0) {
      add({
        category: 'accessibility',
        severity: 'medium',
        title: 'Missing H1 Heading',
        description: `Page ${page.url} has no <h1> heading. Every page should have exactly one H1 that describes the main content. Screen readers use heading structure to help users navigate. This also affects SEO (duplicate issue category shows cross-impact).`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    } else if (h1Matches.length > 1) {
      add({
        category: 'accessibility',
        severity: 'medium',
        title: `Multiple H1 Tags Detected (${h1Matches.length})`,
        description: `Page ${page.url} has ${h1Matches.length} <h1> headings. Only one H1 is recommended per page. Multiple H1s break the document outline for screen reader users and confuse search engine crawlers.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }

    // Heading level skip: no H2 but has H3+
    const h3Matches = html.match(/<h3[\s>]/gi) || [];
    if (h2Matches.length === 0 && h3Matches.length > 0) {
      add({
        category: 'accessibility',
        severity: 'low',
        title: 'Heading Level Skip (H3 without H2)',
        description: `Page ${page.url} uses H3 headings but has no H2 headings, creating a skip in the heading hierarchy. WCAG 2.1 Success Criterion 1.3.1 requires a logical heading structure without skipping levels.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
    }
  }
}

// 5. Color contrast hints (static heuristic, not computed)
function checkColorContrastHints(data: CrawlData, add: (i: IssueDraft) => void) {
  const allHtml = data.pages.map(p => p.html).join('\n').toLowerCase();

  // Look for very light gray text colors used on light or white backgrounds
  const lowContrastPatterns = [
    'color: #ccc',
    'color: #ddd',
    'color: #eee',
    'color:#ccc',
    'color:#ddd',
    'color:#eee',
    'color: rgb(200',
    'color: rgb(210',
    'color: rgb(220',
    'color: rgb(230',
    'color: rgb(240',
    'color: lightgray',
    'color: lightgrey',
    'text-gray-200',
    'text-gray-100',
  ];

  const found = lowContrastPatterns.filter(p => allHtml.includes(p));
  if (found.length > 0 && found[0]) {
    add({
      category: 'accessibility',
      severity: 'medium',
      title: 'Potential Low Color Contrast Text',
      description: `Detected CSS color values (${found.slice(0, 3).join(', ')}) that may not meet WCAG 2.1 SC 1.4.3 minimum contrast ratio of 4.5:1 for normal text or 3:1 for large text. Use a contrast checker tool to verify all text/background combinations.`,
      affected_url: data.url,
      detected_code: found[0],
      tool_hint: 'cursor',
    });
  }
}

// 6. Keyboard navigation / skip links
function checkKeyboardNavigation(data: CrawlData, add: (i: IssueDraft) => void) {
  const allHtml = data.pages.map(p => p.html).join('\n').toLowerCase();

  const hasSkipLink =
    allHtml.includes('skip to') ||
    allHtml.includes('skip navigation') ||
    allHtml.includes('skip-to-main') ||
    allHtml.includes('#main-content') ||
    allHtml.includes('#main');

  if (!hasSkipLink) {
    add({
      category: 'accessibility',
      severity: 'medium',
      title: 'Missing Skip Navigation Link',
      description: 'No "Skip to main content" link was detected. Keyboard and screen reader users must tab through all navigation links on every page without a skip link. WCAG 2.1 Success Criterion 2.4.1 (Bypass Blocks) requires a mechanism to skip repeated content.',
      affected_url: data.url,
      affected_file: 'app/layout.tsx',
      tool_hint: 'cursor',
    });
  }
}

// 7. HTML lang attribute
function checkLanguageAttribute(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const hasLang = /<html[^>]+lang=["'][a-z]/.test(page.html.substring(0, 500));
    if (!hasLang) {
      add({
        category: 'accessibility',
        severity: 'medium',
        title: 'Missing HTML lang Attribute',
        description: `Page ${page.url} does not have a lang attribute on the <html> element. Screen readers use this to select the correct language and pronunciation rules. WCAG 2.1 SC 3.1.1 (Language of Page) requires this attribute.`,
        affected_url: page.url,
        affected_file: 'app/layout.tsx',
        detected_code: '<html> (missing lang="en")',
        tool_hint: 'cursor',
      });
      break;
    }
  }
}

// 8. Focus indicators (outline: none / outline: 0 suppression)
function checkFocusIndicators(data: CrawlData, add: (i: IssueDraft) => void) {
  const allHtml = data.pages.map(p => p.html).join('\n').toLowerCase();
  const hasFocusRemoval =
    allHtml.includes('outline: none') ||
    allHtml.includes('outline:none') ||
    allHtml.includes('outline: 0') ||
    allHtml.includes('outline:0');

  if (hasFocusRemoval) {
    add({
      category: 'accessibility',
      severity: 'high',
      title: 'Focus Indicators Suppressed (outline: none)',
      description: 'CSS contains "outline: none" or "outline: 0" which removes the browser\'s default focus ring. Keyboard users rely on the focus indicator to know which element is currently selected. This violates WCAG 2.1 SC 2.4.7 (Focus Visible). Replace with custom focus styles instead.',
      affected_url: data.url,
      detected_code: 'outline: none',
      tool_hint: 'cursor',
    });
  }
}
