import { CrawlData, IssueDraft } from '../../types';
import { safeFetch } from './securityUtils';

export async function runSeoChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  const addIssue = (draft: IssueDraft) => {
    issues.push(draft);
  };

  // 1. checkMetaDescriptions & 2. checkTitleTags & 3. checkH1Tags & 4. checkImageAltText & 5. checkOpenGraph & 8. checkCanonicalUrls & 10. checkStructuredData
  checkHtmlPages(data, addIssue);

  // 6. checkSitemapXml
  await checkSitemapXml(data, addIssue);

  // 7. checkRobotsTxt
  await checkRobotsTxt(data, addIssue);

  // 9. checkBrokenLinks
  await checkBrokenLinks(data, addIssue);

  return issues;
}

function checkHtmlPages(data: CrawlData, add: (i: IssueDraft) => void) {
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const page of data.pages) {
    const html = page.html;
    const url = page.url;

    // 1. checkTitleTags
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';

    if (!title) {
      add({
        category: 'seo',
        severity: 'medium',
        title: 'Missing Title Tag',
        description: `The page ${url} does not have a <title> tag, which is critical for search engine indexing.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    } else {
      if (title.length > 60) {
        add({
          category: 'seo',
          severity: 'low',
          title: 'Title Tag Too Long',
          description: `The title tag "${title}" on ${url} is ${title.length} characters long. Keep titles under 60 characters for optimal display in SERPs.`,
          affected_url: url,
          detected_code: `<title>${title}</title>`,
          tool_hint: 'any',
        });
      }
      
      // Track uniqueness
      if (titles.has(title)) {
        add({
          category: 'seo',
          severity: 'medium',
          title: 'Duplicate Title Tags',
          description: `The page ${url} has the same title tag "${title}" as ${titles.get(title)}. Each page should have a unique title.`,
          affected_url: url,
          tool_hint: 'any',
        });
      } else {
        titles.set(title, url);
      }
    }

    // 2. checkMetaDescriptions
    // Match <meta name="description" content="..." /> or <meta content="..." name="description" />
    const descMatch = 
      html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
    const description = descMatch ? descMatch[1].trim() : '';

    if (!description) {
      add({
        category: 'seo',
        severity: 'medium',
        title: 'Missing Meta Description',
        description: `The page ${url} is missing a meta description tag. Search engines use this text for search snippet previews.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    } else {
      if (description.length < 120 || description.length > 160) {
        add({
          category: 'seo',
          severity: 'low',
          title: 'Suboptimal Meta Description Length',
          description: `The meta description on ${url} is ${description.length} characters. The ideal length is between 120 and 160 characters.`,
          affected_url: url,
          detected_code: description,
          tool_hint: 'any',
        });
      }

      if (descriptions.has(description)) {
        add({
          category: 'seo',
          severity: 'medium',
          title: 'Duplicate Meta Descriptions',
          description: `The page ${url} has the same meta description as ${descriptions.get(description)}. Each page needs a unique meta description.`,
          affected_url: url,
          tool_hint: 'any',
        });
      } else {
        descriptions.set(description, url);
      }
    }

    // 3. checkH1Tags
    const h1Regex = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
    const h1Matches: string[] = [];
    let h1Match;
    while ((h1Match = h1Regex.exec(html)) !== null) {
      h1Matches.push(h1Match[1].trim());
    }

    if (h1Matches.length === 0) {
      add({
        category: 'seo',
        severity: 'medium',
        title: 'Missing H1 Heading',
        description: `The page ${url} does not have an <h1> heading tag. Every page should have exactly one main heading.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    } else if (h1Matches.length > 1) {
      add({
        category: 'seo',
        severity: 'medium',
        title: 'Multiple H1 Headings',
        description: `The page ${url} contains ${h1Matches.length} <h1> tags. Multiple H1 tags can confuse search crawlers about page hierarchy.`,
        affected_url: url,
        detected_code: h1Matches.map(h => `<h1>${h}</h1>`).join(', '),
        tool_hint: 'any',
      });
    }

    // 4. checkImageAltText
    const imgRegex = /<img\s+([^>]*?)>/gi;
    let imgMatch;
    let missingAltCount = 0;
    while ((imgMatch = imgRegex.exec(html)) !== null) {
      const attributes = imgMatch[1];
      const hasAlt = /alt=/i.test(attributes);
      const altValueMatch = attributes.match(/alt=["']([^"']*)["']/i);
      const isDecorative = /role=["']presentation["']/i.test(attributes) || /aria-hidden=["']true["']/i.test(attributes);
      
      if (!hasAlt || (altValueMatch && !altValueMatch[1].trim() && !isDecorative)) {
        missingAltCount++;
      }
    }

    if (missingAltCount > 0) {
      add({
        category: 'seo',
        severity: 'medium',
        title: `Images Missing Alt Text (${missingAltCount})`,
        description: `Found ${missingAltCount} image tags on ${url} that lack a descriptive alt attribute. Alt text is crucial for accessibility and image search indexing.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    }

    // 5. checkOpenGraph (only on root/homepage page or first 2 pages to prevent spamming)
    const isRoot = url === data.url || url === `${new URL(data.url).origin}/`;
    if (isRoot) {
      const ogTitle = /property=["']og:title["']/i.test(html);
      const ogDesc = /property=["']og:description["']/i.test(html);
      const ogImage = /property=["']og:image["']/i.test(html);

      if (!ogTitle || !ogDesc || !ogImage) {
        const missing = [
          !ogTitle ? 'og:title' : null,
          !ogDesc ? 'og:description' : null,
          !ogImage ? 'og:image' : null
        ].filter(Boolean).join(', ');

        add({
          category: 'seo',
          severity: 'medium',
          title: 'Missing Open Graph Tags',
          description: `The home page is missing critical Open Graph metadata: ${missing}. These control how link previews are rendered on social media sites.`,
          affected_url: url,
          tool_hint: 'cursor',
        });
      }
    }

    // 8. checkCanonicalUrls
    const canonicalMatch = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
    if (!canonicalMatch) {
      add({
        category: 'seo',
        severity: 'low',
        title: 'Missing Canonical URL',
        description: `The page ${url} does not declare a canonical URL link tag (<link rel="canonical" href="...">). This can result in search engines indexing duplicate URLs.`,
        affected_url: url,
        tool_hint: 'any',
      });
    }

    // 10. checkStructuredData
    if (isRoot) {
      const hasStructuredData = /<script\s+[^>]*type=["']application\/ld\+json["']/i.test(html);
      if (!hasStructuredData) {
        add({
          category: 'seo',
          severity: 'low',
          title: 'Missing Structured Data (Schema.org)',
          description: 'No JSON-LD schema or structured data was detected on the home page. Structured data helps search engines understand details about your business or app.',
          affected_url: url,
          tool_hint: 'any',
        });
      }
    }
  }
}

// 6. checkSitemapXml
async function checkSitemapXml(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  const sitemapUrl = `${origin}/sitemap.xml`;
  try {
    const res = await safeFetch(sitemapUrl);
    if (!res.ok) {
      add({
        category: 'seo',
        severity: 'low',
        title: 'Missing sitemap.xml',
        description: 'No sitemap.xml was found at the root of the site. Sitemaps help search engine crawlers find and index all pages on your site.',
        affected_url: sitemapUrl,
        tool_hint: 'cursor',
      });
    } else {
      const text = await res.text();
      if (!text.includes('<urlset') && !text.includes('<sitemapindex')) {
        add({
          category: 'seo',
          severity: 'low',
          title: 'Malformed sitemap.xml',
          description: 'The sitemap.xml is accessible but does not contain a valid XML urlset or sitemapindex tag structure.',
          affected_url: sitemapUrl,
          detected_code: text.substring(0, 100) + '...',
          tool_hint: 'any',
        });
      }
    }
  } catch {
    // ignore sitemap request errors
  }
}

// 7. checkRobotsTxt
async function checkRobotsTxt(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  const robotsUrl = `${origin}/robots.txt`;
  try {
    const res = await safeFetch(robotsUrl);
    if (!res.ok) {
      add({
        category: 'seo',
        severity: 'low',
        title: 'Missing robots.txt',
        description: 'No robots.txt file was found at the root of the site. This file guides crawler behavior.',
        affected_url: robotsUrl,
        tool_hint: 'cursor',
      });
    } else {
      const text = await res.text();
      if (text.includes('Disallow: /') && !text.includes('Disallow: /api') && !text.includes('Disallow: /admin')) {
        // Warning if it disallows everything
        add({
          category: 'seo',
          severity: 'medium',
          title: 'robots.txt Disallows Search Crawlers',
          description: 'The robots.txt file contains "Disallow: /", which prevents search engines from indexing the site.',
          affected_url: robotsUrl,
          detected_code: text,
          tool_hint: 'any',
        });
      }
    }
  } catch {
    // ignore
  }
}

// 9. checkBrokenLinks
async function checkBrokenLinks(data: CrawlData, add: (i: IssueDraft) => void) {
  const linksToCheck = new Set<string>();
  
  // Find all internal links from pages
  for (const page of data.pages) {
    const html = page.html;
    const aRegex = /<a\s+[^>]*href=["']([^"']+)["']/gi;
    let match;
    while ((match = aRegex.exec(html)) !== null) {
      const href = match[1];
      if (href.startsWith('/') || href.startsWith(new URL(data.url).origin)) {
        try {
          const absoluteUrl = new URL(href, data.url).toString();
          linksToCheck.add(absoluteUrl);
        } catch {
          // ignore invalid URLs
        }
      }
    }
  }

  // To avoid long runs, check up to 10 internal links
  const listToCheck = Array.from(linksToCheck).slice(0, 10);
  const brokenLinks: string[] = [];

  for (const link of listToCheck) {
    try {
      const res = await safeFetch(link, { method: 'HEAD', signal: AbortSignal.timeout(5000) } as any);
      if (res.status === 404) {
        brokenLinks.push(link);
      }
    } catch {
      // ignore network errors for specific links
    }
  }

  if (brokenLinks.length > 0) {
    add({
      category: 'seo',
      severity: 'medium',
      title: `Broken Internal Links (${brokenLinks.length})`,
      description: `Detected broken internal links returning 404 Not Found: ${brokenLinks.join(', ')}. Broken links hurt user experience and SEO rankings.`,
      tool_hint: 'any',
    });
  }
}
