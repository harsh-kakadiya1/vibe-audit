/**
 * GEO (Generative Engine Optimization) Audit
 * Checks if a site is optimized for AI-driven search engines
 * (ChatGPT, Gemini, Claude, Perplexity, Bing AI)
 */

export interface GeoIssue {
  type: 'missing_llmstxt' | 'blocked_ai_crawler' | 'missing_schema' | 'missing_faq_schema'
    | 'missing_structured_data' | 'weak_headings' | 'no_canonical' | 'missing_og_description';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  fix: string;
  estimatedImpact: string;
}

export interface GeoScanResult {
  score: number;
  issues: GeoIssue[];
  summary: string;
  checks: {
    hasLlmsTxt: boolean;
    hasRobotsTxt: boolean;
    aiCrawlersAllowed: boolean;
    hasJsonLd: boolean;
    hasFaqSchema: boolean;
    hasOrganizationSchema: boolean;
    hasOpenGraph: boolean;
    hasCanonical: boolean;
    hasHreflang: boolean;
    structuredHeadings: boolean;
  };
}

const AI_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'PerplexityBot',
  'YouBot',
  'CCBot',
];

export function analyzeGeo(params: {
  pageHtml: string;
  robotsTxt?: string;
  llmsTxtContent?: string;
  baseUrl: string;
}): GeoScanResult {
  const { pageHtml, robotsTxt, llmsTxtContent, baseUrl } = params;
  const issues: GeoIssue[] = [];
  const checks = {
    hasLlmsTxt: !!llmsTxtContent,
    hasRobotsTxt: !!robotsTxt,
    aiCrawlersAllowed: true,
    hasJsonLd: false,
    hasFaqSchema: false,
    hasOrganizationSchema: false,
    hasOpenGraph: false,
    hasCanonical: false,
    hasHreflang: false,
    structuredHeadings: false,
  };

  // ── llms.txt check ────────────────────────────────────────────────────────
  if (!llmsTxtContent) {
    issues.push({
      type: 'missing_llmstxt',
      severity: 'high',
      title: 'Missing llms.txt file',
      description: 'Your site has no llms.txt — a plain-text guide that helps AI crawlers understand your site structure and most important pages.',
      fix: `Create /llms.txt at your site root listing your key pages:\n\n# ${baseUrl}\n> Production readiness audit for AI-generated websites\n\n## Key Pages\n- ${baseUrl}: Homepage\n- ${baseUrl}/pricing: Pricing & plans\n- ${baseUrl}/docs: Documentation\n- ${baseUrl}/blog: Blog & tutorials`,
      estimatedImpact: 'High — increases chances of AI engines citing your content in answers',
    });
  }

  // ── robots.txt — AI crawler blocking check ─────────────────────────────
  if (robotsTxt) {
    const blockedCrawlers = AI_CRAWLERS.filter(crawler => {
      // Detect "Disallow: /" applied to this user agent
      const regex = new RegExp(`User-agent:\\s*${crawler}[\\s\\S]*?Disallow:\\s*\\/(?!\\S)`, 'i');
      return regex.test(robotsTxt);
    });

    // Also check wildcard blocks
    const wildcardBlock = /User-agent:\s*\*[\s\S]*?Disallow:\s*\/(?!\S)/i.test(robotsTxt);
    const hasExplicitAllowForAi = AI_CRAWLERS.some(c =>
      new RegExp(`User-agent:\\s*${c}[\\s\\S]*?Allow:\\s*\\/`, 'i').test(robotsTxt)
    );

    if (blockedCrawlers.length > 0 || (wildcardBlock && !hasExplicitAllowForAi)) {
      checks.aiCrawlersAllowed = false;
      issues.push({
        type: 'blocked_ai_crawler',
        severity: 'critical',
        title: `AI crawlers blocked in robots.txt`,
        description: `Your robots.txt blocks AI search engines: ${blockedCrawlers.length > 0 ? blockedCrawlers.join(', ') : 'all bots via wildcard'}. These engines cannot index or cite your content.`,
        fix: `Add explicit Allow rules for AI crawlers in robots.txt:\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /`,
        estimatedImpact: 'Critical — AI engines cannot read your site at all',
      });
    }
  } else {
    issues.push({
      type: 'blocked_ai_crawler',
      severity: 'medium',
      title: 'No robots.txt found',
      description: 'Without a robots.txt, AI crawlers have no explicit guidance. Add one that explicitly allows AI search engines.',
      fix: `Create /robots.txt:\n\nUser-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml`,
      estimatedImpact: 'Medium — explicit allowance improves AI crawl reliability',
    });
  }

  // ── JSON-LD structured data ────────────────────────────────────────────
  const jsonLdMatches = pageHtml.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
  if (jsonLdMatches && jsonLdMatches.length > 0) {
    checks.hasJsonLd = true;
    const combinedSchemas = jsonLdMatches.join(' ');
    checks.hasFaqSchema = /@type.*FAQPage|FAQPage.*@type/i.test(combinedSchemas);
    checks.hasOrganizationSchema = /@type.*Organization|Organization.*@type/i.test(combinedSchemas);
  }

  if (!checks.hasJsonLd) {
    issues.push({
      type: 'missing_structured_data',
      severity: 'high',
      title: 'No JSON-LD structured data found',
      description: 'Your site has no schema.org structured data. AI engines use JSON-LD to understand page content and are more likely to cite pages with clear structured markup.',
      fix: `Add Organization schema to your homepage:\n\n<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "Your Company",\n  "url": "${baseUrl}",\n  "logo": "${baseUrl}/logo.png",\n  "description": "Your product description"\n}\n</script>`,
      estimatedImpact: 'High — structured data significantly increases AI citation probability',
    });
  }

  if (checks.hasJsonLd && !checks.hasFaqSchema) {
    issues.push({
      type: 'missing_faq_schema',
      severity: 'medium',
      title: 'No FAQ schema found',
      description: 'FAQPage JSON-LD schema helps AI engines (ChatGPT, Gemini) directly extract your Q&A content and present it as direct answers.',
      fix: `Add FAQPage schema to your FAQ or features page:\n\n<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "FAQPage",\n  "mainEntity": [{\n    "@type": "Question",\n    "name": "What does VibeAudit do?",\n    "acceptedAnswer": {\n      "@type": "Answer",\n      "text": "VibeAudit is a production readiness audit platform for AI-generated websites."\n    }\n  }]\n}\n</script>`,
      estimatedImpact: 'Medium — FAQ schema enables direct AI answer snippets',
    });
  }

  // ── Open Graph ─────────────────────────────────────────────────────────
  checks.hasOpenGraph = /<meta[^>]*property="og:title"[^>]*>/i.test(pageHtml);
  if (!checks.hasOpenGraph) {
    issues.push({
      type: 'missing_og_description',
      severity: 'medium',
      title: 'Missing Open Graph tags',
      description: 'Open Graph tags (og:title, og:description, og:image) are used by social platforms and increasingly by AI engines to understand page context.',
      fix: `Add Open Graph meta tags to your <head>:\n\n<meta property="og:title" content="Your Page Title" />\n<meta property="og:description" content="Your page description (150-160 chars)" />\n<meta property="og:image" content="${baseUrl}/og-image.png" />\n<meta property="og:url" content="${baseUrl}" />\n<meta property="og:type" content="website" />`,
      estimatedImpact: 'Medium — improves social sharing and AI content understanding',
    });
  }

  // ── Canonical URL ──────────────────────────────────────────────────────
  checks.hasCanonical = /<link[^>]*rel="canonical"[^>]*>/i.test(pageHtml);
  if (!checks.hasCanonical) {
    issues.push({
      type: 'no_canonical',
      severity: 'low',
      title: 'No canonical URL tag',
      description: 'Without a canonical URL, AI crawlers may encounter duplicate content across URL variations.',
      fix: `Add to your <head>:\n<link rel="canonical" href="${baseUrl}" />`,
      estimatedImpact: 'Low — prevents duplicate content confusion for AI crawlers',
    });
  }

  // ── Heading structure ──────────────────────────────────────────────────
  const h1Count = (pageHtml.match(/<h1[^>]*>/gi) || []).length;
  const h2Count = (pageHtml.match(/<h2[^>]*>/gi) || []).length;
  checks.structuredHeadings = h1Count === 1 && h2Count >= 2;

  if (h1Count !== 1) {
    issues.push({
      type: 'weak_headings',
      severity: 'medium',
      title: h1Count === 0 ? 'No H1 heading found' : `Multiple H1 headings found (${h1Count})`,
      description: 'AI engines rely on heading hierarchy to understand page structure. Each page should have exactly one H1.',
      fix: 'Ensure exactly one <h1> per page that clearly describes the page topic. Use <h2> and <h3> for subsections.',
      estimatedImpact: 'Medium — clear headings improve AI content parsing accuracy',
    });
  }

  // ── Score calculation ──────────────────────────────────────────────────
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const highCount = issues.filter(i => i.severity === 'high').length;
  const medCount = issues.filter(i => i.severity === 'medium').length;
  const lowCount = issues.filter(i => i.severity === 'low').length;

  const score = Math.max(0, 100 - (criticalCount * 25) - (highCount * 15) - (medCount * 8) - (lowCount * 3));

  const summary = issues.length === 0
    ? 'Excellent GEO score! Your site is well-optimized for AI search engines.'
    : `Found ${issues.length} GEO issues affecting AI search visibility. Score: ${score}/100.`;

  return { score, issues, summary, checks };
}
