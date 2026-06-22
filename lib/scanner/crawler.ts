import { chromium, Page } from 'playwright';
import { CrawlData, CrawlPageData, SiteFramework } from '../../types';

// Simple robots.txt parser helper
async function getDisallowedPaths(baseUrl: string): Promise<string[]> {
  try {
    const robotsUrl = new URL('/robots.txt', baseUrl).toString();
    const res = await fetch(robotsUrl);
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
        const path = line.split(':')[1]?.trim() || '';
        if (path) {
          disallowed.push(path);
        }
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
      if (regex.test(path)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export async function crawlSite(
  url: string,
  maxPages: number = 5
): Promise<CrawlData> {
  const parsedBase = new URL(url);
  const origin = parsedBase.origin;
  
  const disallowedPaths = await getDisallowedPaths(origin);
  
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      userAgent: 'VibeAuditScanner/1.0',
      viewport: { width: 1280, height: 800 },
    });

    const pagesToVisit: string[] = [origin];
    const visitedPages = new Set<string>();
    const pageDataList: CrawlPageData[] = [];
    const jsBundles = new Set<string>();
    const networkLog: CrawlData['networkLog'] = [];
    let responseHeaders: Record<string, string> = {};
    let detectedFramework: SiteFramework = 'unknown';

    const page = await context.newPage();

    // Monitor network requests
    page.on('request', request => {
      // We only log completed requests from page response, but we can capture request details here if needed.
    });

    page.on('response', async response => {
      try {
        const req = response.request();
        const resUrl = response.url();
        let transferSize = 0;
        try {
          const sizes = await (response as any).sizes();
          transferSize = sizes.transferSize || 0;
        } catch {
          // sizes() might fail on some aborted or redirect requests
        }

        networkLog.push({
          url: resUrl,
          method: req.method(),
          status: response.status(),
          resourceType: req.resourceType(),
          transferSize,
        });

        if (req.resourceType() === 'script' && resUrl.startsWith(origin)) {
          jsBundles.add(resUrl);
        }
        
        // Save root response headers
        if (resUrl === url || resUrl === origin || resUrl === `${origin}/`) {
          const headers = response.headers();
          responseHeaders = { ...responseHeaders, ...headers };
        }
      } catch (e) {
        // Ignore response read errors
      }
    });

    while (pagesToVisit.length > 0 && visitedPages.size < maxPages) {
      const currentUrl = pagesToVisit.shift()!;
      if (visitedPages.has(currentUrl)) continue;
      if (!isUrlAllowed(currentUrl, disallowedPaths)) continue;

      visitedPages.add(currentUrl);

      try {
        const startTime = Date.now();
        
        const response = await page.goto(currentUrl, {
          waitUntil: 'networkidle',
          timeout: 15000,
        });
        
        const loadTimeMs = Date.now() - startTime;
        const status = response?.status() || 0;
        const headers = response?.headers() || {};
        const html = await page.content();

        pageDataList.push({
          url: currentUrl,
          html,
          status,
          headers,
          loadTimeMs,
        });

        // Detect framework from page source or window context
        if (detectedFramework === 'unknown') {
          const isNext = await page.evaluate(() => {
            return !!(
              document.getElementById('__NEXT_DATA__') ||
              (window as any).__NEXT_DATA__ ||
              document.querySelector('script[src*="/_next/"]')
            );
          });
          
          if (isNext) {
            detectedFramework = 'nextjs';
          } else {
            const isRemix = await page.evaluate(() => {
              return !!((window as any).__remixContext || document.querySelector('script[src*="/build/"]'));
            });
            if (isRemix) {
              detectedFramework = 'remix';
            } else {
              const isVite = await page.evaluate(() => {
                return !!((window as any).__vite_plugin_react_preamble_installed__ || document.querySelector('script[src*="@vite/client"]'));
              });
              if (isVite) {
                detectedFramework = 'vite';
              }
            }
          }
        }

        // Find more links to crawl
        if (visitedPages.size < maxPages) {
          const links = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('a'))
              .map(a => a.href)
              .filter(href => href && href.startsWith(window.location.origin));
          });

          for (const link of links) {
            const cleanLink = new URL(link).origin + new URL(link).pathname; // strip hash/query
            if (!visitedPages.has(cleanLink) && !pagesToVisit.includes(cleanLink)) {
              pagesToVisit.push(cleanLink);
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
      jsBundles: Array.from(jsBundles),
      responseHeaders,
      networkLog,
      framework: detectedFramework,
    };
  } finally {
    await browser.close();
  }
}
