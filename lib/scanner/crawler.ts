import { CrawlData, CrawlPageData, SiteFramework } from '../../types';
import { safeFetch } from './securityUtils';

interface RobotsData {
  disallowedPaths: string[];
  sitemapUrls: string[];
  rawContent: string;
}

// Fetch and parse robots.txt for disallowed paths and sitemaps
async function getRobotsTxtData(baseUrl: string): Promise<RobotsData> {
  const disallowedPaths: string[] = [];
  const sitemapUrls: string[] = [];
  let rawContent = '';

  try {
    const robotsUrl = new URL('/robots.txt', baseUrl).toString();
    const res = await safeFetch(robotsUrl, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      rawContent = await res.text();
      const lines = rawContent.split('\n');
      let isWildcardUserAgent = false;

      for (let line of lines) {
        line = line.trim();
        if (line.toLowerCase().startsWith('user-agent:')) {
          const ua = line.split(':')[1]?.trim() || '';
          isWildcardUserAgent = ua === '*';
        } else if (isWildcardUserAgent && line.toLowerCase().startsWith('disallow:')) {
          const path = line.split(':').slice(1).join(':').trim();
          if (path) disallowedPaths.push(path);
        } else if (line.toLowerCase().startsWith('sitemap:')) {
          const url = line.split(':').slice(1).join(':').trim();
          if (url) sitemapUrls.push(url);
        }
      }
    }
  } catch {
    // ignore
  }

  return { disallowedPaths, sitemapUrls, rawContent };
}

// Recursively fetch sitemaps and extract page URLs matching origin
async function fetchUrlsFromSitemaps(
  sitemapUrls: string[],
  origin: string,
  visitedSitemaps: Set<string> = new Set()
): Promise<string[]> {
  const urls: string[] = [];

  for (const sitemapUrl of sitemapUrls) {
    if (visitedSitemaps.has(sitemapUrl)) continue;
    visitedSitemaps.add(sitemapUrl);

    try {
      const res = await safeFetch(sitemapUrl, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;

      const text = await res.text();

      // Check if sitemap index
      if (text.includes('<sitemapindex') || text.includes('<sitemap>')) {
        const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
        const nestedSitemaps: string[] = [];
        let match;
        while ((match = locRegex.exec(text)) !== null) {
          const loc = match[1].trim();
          if (loc) nestedSitemaps.push(loc);
        }
        if (nestedSitemaps.length > 0) {
          const nestedUrls = await fetchUrlsFromSitemaps(nestedSitemaps, origin, visitedSitemaps);
          urls.push(...nestedUrls);
        }
      } else {
        // Standard urlset
        const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
        let match;
        while ((match = locRegex.exec(text)) !== null) {
          const loc = match[1].trim();
          if (loc) {
            try {
              const parsedLoc = new URL(loc);
              if (parsedLoc.origin === origin) {
                urls.push(parsedLoc.origin + parsedLoc.pathname);
              }
            } catch {
              // skip invalid
            }
          }
        }
      }
    } catch {
      // skip
    }
  }

  return Array.from(new Set(urls));
}

// Fetch llms.txt content
async function fetchLlmsTxt(origin: string): Promise<string | undefined> {
  try {
    const llmsUrl = new URL('/llms.txt', origin).toString();
    const res = await safeFetch(llmsUrl, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      return await res.text();
    }
  } catch {
    // ignore
  }
  return undefined;
}

function normalizeUrl(urlStr: string): string {
  try {
    const url = new URL(urlStr);
    let clean = url.origin + url.pathname;
    if (clean.endsWith('/') && clean !== url.origin + '/') {
      clean = clean.slice(0, -1);
    }
    return clean;
  } catch {
    return urlStr;
  }
}

function isUrlAllowed(urlStr: string, disallowedPaths: string[]): boolean {
  try {
    const url = new URL(urlStr);
    const path = url.pathname;
    for (const rule of disallowedPaths) {
      if (rule === '/') return false;
      const cleanRule = rule.replace(/\*/g, '.*');
      const regex = new RegExp('^' + cleanRule);
      if (regex.test(path)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isStaticAsset(urlStr: string): boolean {
  try {
    const url = new URL(urlStr);
    const pathname = url.pathname.toLowerCase();
    const assetExtensions = [
      '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.avif', '.bmp', '.tiff',
      '.css', '.js', '.map',
      '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.csv', '.rtf',
      '.mp3', '.wav', '.mp4', '.mov', '.avi', '.webm', '.ogg', '.mkv',
      '.zip', '.tar', '.gz', '.rar', '.7z',
      '.xml', '.json', '.woff', '.woff2', '.ttf', '.eot'
    ];
    return assetExtensions.some(ext => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

/** Extract all same-origin <a href> links from raw HTML */
function extractLinks(html: string, origin: string): string[] {
  const links: string[] = [];
  const hrefRegex = /href=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1].trim();
    try {
      // Resolve relative URLs against origin
      const resolved = new URL(href, origin);
      if (resolved.origin === origin) {
        // Skip static assets
        if (isStaticAsset(resolved.href)) continue;
        
        // Clean: only scheme + host + pathname normalized
        links.push(normalizeUrl(resolved.href));
      }
    } catch {
      // skip invalid
    }
  }
  return links;
}

/** Detect site framework from HTML source */
function detectFramework(html: string, headers: Record<string, string>): SiteFramework {
  if (html.includes('__NEXT_DATA__') || html.includes('/_next/') || html.includes('next/dist')) {
    return 'nextjs';
  }
  if (html.includes('__remixContext') || html.includes('/build/') || headers['x-powered-by']?.toLowerCase().includes('remix')) {
    return 'remix';
  }
  if (html.includes('@vite/client') || html.includes('__vite_plugin_react_preamble_installed__')) {
    return 'vite';
  }
  return 'unknown';
}

/** Extract JS bundle URLs from HTML */
function extractJsBundles(html: string, origin: string): string[] {
  const bundles: string[] = [];
  const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const src = match[1].trim();
    try {
      const resolved = new URL(src, origin);
      if (resolved.origin === origin) {
        bundles.push(resolved.href);
      }
    } catch {
      // skip
    }
  }
  return bundles;
}

/** Extract inline JS code snippets from HTML script tags */
function extractInlineScripts(html: string): string[] {
  const scripts: string[] = [];
  const scriptBlockRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptBlockRegex.exec(html)) !== null) {
    const content = match[1].trim();
    if (content) {
      scripts.push(content);
    }
  }
  return scripts;
}

/** Strip HTML and extract clean plain text for content audit */
function extractText(html: string): string {
  let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ');
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ');
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/&nbsp;/g, ' ')
             .replace(/&lt;/g, '<')
             .replace(/&gt;/g, '>')
             .replace(/&amp;/g, '&')
             .replace(/&quot;/g, '"')
             .replace(/&#39;/g, "'");
  return text.replace(/\s+/g, ' ').trim();
}

export async function crawlSite(
  url: string,
  maxPages: number = 5
): Promise<CrawlData> {
  const parsedBase = new URL(url);
  const origin = parsedBase.origin;

  const { disallowedPaths, sitemapUrls, rawContent: robotsTxt } = await getRobotsTxtData(origin);

  // Fallback to /sitemap.xml if no sitemaps are declared in robots.txt
  const sitemapsToFetch = [...sitemapUrls];
  if (sitemapsToFetch.length === 0) {
    sitemapsToFetch.push(new URL('/sitemap.xml', origin).toString());
  }

  // Fetch sitemap discovered URLs and llms.txt in parallel
  const [sitemapDiscoveredUrls, llmsTxtContent] = await Promise.all([
    fetchUrlsFromSitemaps(sitemapsToFetch, origin),
    fetchLlmsTxt(origin)
  ]);

  // Seed queue with normalized main URL, then add normalized sitemap URLs
  const pagesToVisit: string[] = [normalizeUrl(origin)];
  for (const sUrl of sitemapDiscoveredUrls) {
    const normalized = normalizeUrl(sUrl);
    if (!pagesToVisit.includes(normalized)) {
      pagesToVisit.push(normalized);
    }
  }

  const visitedPages = new Set<string>();
  const pageDataList: CrawlPageData[] = [];
  const jsBundlesSet = new Set<string>();
  const networkLog: CrawlData['networkLog'] = [];
  let responseHeaders: Record<string, string> = {};
  let detectedFramework: SiteFramework = 'unknown';

  let htmlPagesCount = 0;

  while (pagesToVisit.length > 0 && htmlPagesCount < maxPages) {
    const currentUrl = pagesToVisit.shift()!;
    const normalizedCurrent = normalizeUrl(currentUrl);
    if (visitedPages.has(normalizedCurrent)) continue;
    if (!isUrlAllowed(normalizedCurrent, disallowedPaths)) continue;

    visitedPages.add(normalizedCurrent);

    try {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await safeFetch(normalizedCurrent, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'VibeAuditScanner/1.0',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        redirect: 'follow',
      });
      clearTimeout(timeoutId);

      const loadTimeMs = Date.now() - startTime;
      const status = response.status;

      // Collect response headers as plain object
      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });

      // Save root response headers for security checks
      if (normalizedCurrent === origin || normalizedCurrent === `${origin}/` || normalizedCurrent === normalizeUrl(url)) {
        responseHeaders = { ...headers };
      }

      const contentType = headers['content-type'] || '';
      let html = '';

      if (contentType.includes('text/html')) {
        html = await response.text();
        
        const pageText = extractText(html);
        const pageScripts = extractInlineScripts(html);

        pageDataList.push({ 
          url: normalizedCurrent, 
          html, 
          status, 
          headers, 
          loadTimeMs,
          text: pageText,
          scripts: pageScripts
        });
        
        networkLog.push({ url: normalizedCurrent, method: 'GET', status, resourceType: 'document', transferSize: html.length });
        htmlPagesCount++;
      } else {
        // Not an HTML page, skip DOM processing and adding to pageDataList
        networkLog.push({ url: normalizedCurrent, method: 'GET', status, resourceType: 'other', transferSize: 0 });
        continue;
      }

      // Detect framework from first HTML page
      if (detectedFramework === 'unknown') {
        detectedFramework = detectFramework(html, headers);
      }

      // Extract JS bundles
      for (const bundle of extractJsBundles(html, origin)) {
        jsBundlesSet.add(bundle);
        networkLog.push({ url: bundle, method: 'GET', status: 200, resourceType: 'script', transferSize: 0 });
      }

      // Find more same-origin links to crawl
      if (htmlPagesCount < maxPages) {
        const links = extractLinks(html, origin);
        for (const link of links) {
          const normalizedLink = normalizeUrl(link);
          if (!visitedPages.has(normalizedLink) && !pagesToVisit.includes(normalizedLink)) {
            pagesToVisit.push(normalizedLink);
          }
        }
      }
    } catch (err) {
      console.error(`Failed to crawl ${normalizedCurrent}:`, err);
    }
  }

  return {
    url,
    pages: pageDataList,
    jsBundles: Array.from(jsBundlesSet),
    responseHeaders,
    networkLog,
    framework: detectedFramework,
    robotsTxt: robotsTxt || undefined,
    llmsTxtContent,
  };
}
