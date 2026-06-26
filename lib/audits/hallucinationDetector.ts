/**
 * AI Hallucination Detector
 * Scans crawled page text for placeholder/dummy content that AI tools
 * commonly leave behind in generated websites.
 */

export interface HallucinationIssue {
  type: 'lorem_ipsum' | 'placeholder_name' | 'fake_email' | 'fake_testimonial' | 'todo_marker' | 'template_variable' | 'generic_cta' | 'fake_date';
  severity: 'high' | 'medium' | 'low';
  found: string;
  context: string;
  url: string;
  suggestion: string;
}

export interface HallucinationScanResult {
  issues: HallucinationIssue[];
  score: number; // 0–100 (100 = no hallucinations found)
  summary: string;
}

// ── Detection patterns ────────────────────────────────────────────────────────

const LOREM_PATTERNS = [
  /lorem\s+ipsum/gi,
  /dolor\s+sit\s+amet/gi,
  /consectetur\s+adipiscing/gi,
  /pellentesque\s+habitant/gi,
  /sed\s+do\s+eiusmod/gi,
];

const PLACEHOLDER_NAME_PATTERNS = [
  /\bjohn\s+doe\b/gi,
  /\bjane\s+doe\b/gi,
  /\bjohn\s+smith\b/gi,
  /\bfirst\s+name\s+last\s+name\b/gi,
  /\bfull\s+name\b/gi,
  /\byour\s+name\s+here\b/gi,
  /\buser\s+name\b/gi,
  /\btest\s+user\b/gi,
];

const FAKE_EMAIL_PATTERNS = [
  /\btest@test\.com\b/gi,
  /\buser@example\.com\b/gi,
  /\badmin@example\.com\b/gi,
  /\bemail@email\.com\b/gi,
  /\bfoo@bar\.com\b/gi,
  /\btest@example\.com\b/gi,
  /\bname@domain\.com\b/gi,
  /\bsample@sample\.com\b/gi,
];

const TODO_MARKERS = [
  /\bTODO\b/g,
  /\bFIXME\b/g,
  /\[INSERT\s+[^\]]+\]/gi,
  /\[YOUR\s+[^\]]+\]/gi,
  /\[ADD\s+[^\]]+\]/gi,
  /\[PLACEHOLDER\]/gi,
  /\bCOMING\s+SOON\b/gi,
  /\bunder\s+construction\b/gi,
];

const TEMPLATE_VARIABLES = [
  /\{\{[^}]+\}\}/g,        // {{variable}}
  /\$\{[^}]+\}/g,          // ${variable}
  /\[[\w\s]+\]/g,          // [Variable Name] — broad, filtered below
  /%[A-Z_]+%/g,            // %VARIABLE%
];

const FAKE_TESTIMONIALS = [
  /great\s+product.*lorem/gi,
  /"?this\s+(product|service|app)\s+is\s+(amazing|great|wonderful)"?\s*[-—]\s*(john|jane|user|customer)/gi,
  /5\s+stars.*lorem/gi,
];

const GENERIC_CTA = [
  /\bclick\s+here\b/gi,
  /\blearn\s+more\b/gi,
  /\bread\s+more\b/gi,
  /\bbutton\s+text\b/gi,
  /\bcta\s+text\b/gi,
];

const FAKE_DATES = [
  /\bJanuary\s+1,\s+2020\b/gi,
  /\bJan\s+01,\s+2020\b/gi,
  /\bMM\/DD\/YYYY\b/gi,
  /\bDD\/MM\/YYYY\b/gi,
  /\b01\/01\/2000\b/gi,
];

// ── Main detection function ───────────────────────────────────────────────────

function findMatches(
  text: string,
  url: string,
  patterns: RegExp[],
  type: HallucinationIssue['type'],
  severity: HallucinationIssue['severity'],
  suggestion: string
): HallucinationIssue[] {
  const issues: HallucinationIssue[] = [];

  for (const pattern of patterns) {
    let match;
    const regex = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
    while ((match = regex.exec(text)) !== null) {
      const start = Math.max(0, match.index - 60);
      const end = Math.min(text.length, match.index + match[0].length + 60);
      const context = text.slice(start, end).replace(/\s+/g, ' ').trim();

      issues.push({
        type,
        severity,
        found: match[0],
        context: `...${context}...`,
        url,
        suggestion,
      });

      // Cap duplicates of same type per URL
      if (issues.filter(i => i.type === type && i.url === url).length >= 3) break;
    }
  }

  return issues;
}

export function detectHallucinations(pageTexts: Record<string, string>): HallucinationScanResult {
  const allIssues: HallucinationIssue[] = [];

  for (const [url, text] of Object.entries(pageTexts)) {
    // Lorem ipsum
    allIssues.push(...findMatches(text, url, LOREM_PATTERNS, 'lorem_ipsum', 'high',
      'Replace lorem ipsum placeholder text with real, meaningful content describing your product or service.'));

    // Placeholder names
    allIssues.push(...findMatches(text, url, PLACEHOLDER_NAME_PATTERNS, 'placeholder_name', 'medium',
      'Replace generic placeholder names with real team member names, customer names, or remove the field.'));

    // Fake emails
    allIssues.push(...findMatches(text, url, FAKE_EMAIL_PATTERNS, 'fake_email', 'high',
      'Replace test/example email addresses with your real contact email or remove them entirely.'));

    // TODO markers
    allIssues.push(...findMatches(text, url, TODO_MARKERS, 'todo_marker', 'high',
      'Remove development TODO markers and placeholder text before launching to production.'));

    // Template variables
    const templateIssues = findMatches(text, url, TEMPLATE_VARIABLES, 'template_variable', 'high',
      'Unfilled template variables found. Replace {{variable}} patterns with actual content.');
    // Filter out false positives (single-word brackets like [0] etc.)
    allIssues.push(...templateIssues.filter(i => i.found.length > 4));

    // Fake testimonials
    allIssues.push(...findMatches(text, url, FAKE_TESTIMONIALS, 'fake_testimonial', 'medium',
      'Replace AI-generated fake testimonials with real customer reviews or remove the testimonials section.'));

    // Generic CTAs
    allIssues.push(...findMatches(text, url, GENERIC_CTA, 'generic_cta', 'low',
      'Replace generic CTAs ("Click Here", "Learn More") with descriptive action text that tells users exactly what happens.'));

    // Fake dates
    allIssues.push(...findMatches(text, url, FAKE_DATES, 'fake_date', 'medium',
      'Replace placeholder dates with real publication or update dates.'));
  }

  const totalPages = Object.keys(pageTexts).length;
  const highCount = allIssues.filter(i => i.severity === 'high').length;
  const medCount = allIssues.filter(i => i.severity === 'medium').length;
  const lowCount = allIssues.filter(i => i.severity === 'low').length;

  // Score: start at 100, deduct per issue
  const score = Math.max(0, 100 - (highCount * 15) - (medCount * 7) - (lowCount * 3));

  const summary = allIssues.length === 0
    ? `No hallucinations or placeholder content found across ${totalPages} pages. Ready for production.`
    : `Found ${allIssues.length} placeholder/AI-hallucinated content items: ${highCount} critical, ${medCount} medium, ${lowCount} low. Score: ${score}/100.`;

  return { issues: allIssues, score, summary };
}
