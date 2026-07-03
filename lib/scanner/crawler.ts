import { CrawlData, CrawlPageData, SiteFramework } from '../../types';

// Simple robots.txt parser helper
async function getDisallowedPaths(baseUrl: string): Promise<string[]> {
  try {
    const robotsUrl = new URL('/robots.txt', baseUrl).toString();
    const res = await fetch(robotsUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];

    const text = await res.text();
    const lines = text.split('\n');
    const disallowed: string[] = [];
    let isWildcardUserAgent = false;

    for (let line of lines) {
      line = line.trim();
      if (line.toLowerCase().startsWith('user-agent:')) {
        const ua = line.split(':')[1]?.trim() || '';
        isWildcardUserAgent = ua === '*';
      } else if (isWildcardUserAgent && line.toLowerCase().startsWith('disallow:')) {
        const path = line.split(':').slice(1).join(':').trim();
        if (path) disallowed.push(path);
      }
    }
    return disallowed;
  } catch {
    return [];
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
  const hrefRegex = /href=["']([^"'#?]+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1].trim();
    try {
      // Resolve relative URLs against origin
      const resolved = new URL(href, origin);
      if (resolved.origin === origin) {
        // Skip static assets
        if (isStaticAsset(resolved.href)) continue;
        
        // Clean: only scheme + host + pathname
        links.push(resolved.origin + resolved.pathname);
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

export async function crawlSite(
  url: string,
  maxPages: number = 5
): Promise<CrawlData> {
  const parsedBase = new URL(url);
  const origin = parsedBase.origin;

  const disallowedPaths = await getDisallowedPaths(origin);

  const pagesToVisit: string[] = [origin];
  const visitedPages = new Set<string>();
  const pageDataList: CrawlPageData[] = [];
  const jsBundlesSet = new Set<string>();
  const networkLog: CrawlData['networkLog'] = [];
  let responseHeaders: Record<string, string> = {};
  let detectedFramework: SiteFramework = 'unknown';

  let htmlPagesCount = 0;

  while (pagesToVisit.length > 0 && htmlPagesCount < maxPages) {
    const currentUrl = pagesToVisit.shift()!;
    if (visitedPages.has(currentUrl)) continue;
    if (!isUrlAllowed(currentUrl, disallowedPaths)) continue;

    visitedPages.add(currentUrl);

    try {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(currentUrl, {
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
      if (currentUrl === origin || currentUrl === `${origin}/` || currentUrl === url) {
        responseHeaders = { ...headers };
      }

      const contentType = headers['content-type'] || '';
      let html = '';

      if (contentType.includes('text/html')) {
        html = await response.text();
        pageDataList.push({ url: currentUrl, html, status, headers, loadTimeMs });
        networkLog.push({ url: currentUrl, method: 'GET', status, resourceType: 'document', transferSize: html.length });
        htmlPagesCount++;
      } else {
        // Not an HTML page, skip DOM processing and adding to pageDataList
        networkLog.push({ url: currentUrl, method: 'GET', status, resourceType: 'other', transferSize: 0 });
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
          if (!visitedPages.has(link) && !pagesToVisit.includes(link)) {
            pagesToVisit.push(link);
          }
        }
      }
    } catch (err) {
      console.error(`Failed to crawl ${currentUrl}:`, err);
    }
  }

  return {
    url,
    pages: pageDataList,
    jsBundles: Array.from(jsBundlesSet),
    responseHeaders,
    networkLog,
    framework: detectedFramework,
  };
}
