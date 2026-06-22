import { CrawlData, IssueDraft } from '../../types';

export function runPerformanceChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  const addIssue = (draft: IssueDraft) => {
    issues.push(draft);
  };

  // 1. checkPageSize
  checkPageSize(data, addIssue);

  // 2. checkUnoptimizedImages
  checkUnoptimizedImages(data, addIssue);

  // 3. checkRenderBlockingResources
  checkRenderBlockingResources(data, addIssue);

  // 4. checkLargeJsBundles
  checkLargeJsBundles(data, addIssue);

  // 5. checkCoreWebVitals (Calculated or mocked from crawl performance metrics)
  checkCoreWebVitals(data, addIssue);

  return Promise.resolve(issues);
}

// 1. checkPageSize
function checkPageSize(data: CrawlData, add: (i: IssueDraft) => void) {
  // Sum up all resource transfer sizes
  const totalBytes = data.networkLog.reduce((sum, item) => sum + item.transferSize, 0);
  const sizeMb = totalBytes / (1024 * 1024);

  if (sizeMb > 3.0) {
    add({
      category: 'performance',
      severity: 'high',
      title: 'Large Page Transfer Size',
      description: `The total transfer size of the home page is ${sizeMb.toFixed(2)} MB, which exceeds the recommended 3.0 MB limit. Large page weights increase load times, especially on mobile networks.`,
      affected_url: data.url,
      detected_code: `${(totalBytes / 1024).toFixed(0)} KB total`,
      tool_hint: 'any',
    });
  }
}

// 2. checkUnoptimizedImages
function checkUnoptimizedImages(data: CrawlData, add: (i: IssueDraft) => void) {
  let lazyCount = 0;
  let totalImgs = 0;
  let unoptimizedCount = 0;

  // Scan root page HTML for images missing lazy loading or using non-Next.js images
  const homePage = data.pages.find(p => p.url === data.url || p.url === `${new URL(data.url).origin}/`);
  if (homePage) {
    const imgRegex = /<img\s+([^>]*?)>/gi;
    let match;
    while ((match = imgRegex.exec(homePage.html)) !== null) {
      totalImgs++;
      const attrs = match[1];
      const hasLazy = /loading=["']lazy["']/i.test(attrs);
      if (hasLazy) lazyCount++;

      // Next.js Image tag uses srcSet with "/_next/image" or similar. Standard img might be unoptimized.
      const isNextImage = /_next\/image/i.test(attrs) || /srcset=/i.test(attrs);
      if (!isNextImage) {
        unoptimizedCount++;
      }
    }
  }

  // Check network logs for images > 200KB
  const largeImages = data.networkLog.filter(
    item => item.resourceType === 'image' && item.transferSize > 200 * 1024
  );

  if (largeImages.length > 0) {
    add({
      category: 'performance',
      severity: 'high',
      title: `Unoptimized Large Images (${largeImages.length})`,
      description: `Found ${largeImages.length} images that are over 200KB in size. These should be compressed, resized, or converted to next-generation formats like WebP or AVIF.`,
      affected_url: data.url,
      detected_code: largeImages.map(img => `${img.url.split('/').pop()} (${(img.transferSize / 1024).toFixed(0)} KB)`).join(', '),
      tool_hint: 'cursor',
    });
  } else if (unoptimizedCount > 0 && totalImgs > 0) {
    add({
      category: 'performance',
      severity: 'medium',
      title: 'Standard HTML <img> Tags Used',
      description: `Found ${unoptimizedCount} standard HTML <img> tags. For Next.js projects, use the custom <Image> component from 'next/image' for automatic optimization and layout stability.`,
      affected_url: data.url,
      tool_hint: 'cursor',
    });
  }
}

// 3. checkRenderBlockingResources
function checkRenderBlockingResources(data: CrawlData, add: (i: IssueDraft) => void) {
  const homePage = data.pages.find(p => p.url === data.url || p.url === `${new URL(data.url).origin}/`);
  if (!homePage) return;

  // Look for script tags in the <head> that do not have defer or async attributes
  const headMatch = homePage.html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  if (headMatch) {
    const headHtml = headMatch[1];
    const scriptRegex = /<script\s+([^>]*?src=[^>]*?)>/gi;
    let match;
    const blockingScripts: string[] = [];

    while ((match = scriptRegex.exec(headHtml)) !== null) {
      const attrs = match[1];
      const isAsync = /async/i.test(attrs);
      const isDefer = /defer/i.test(attrs);
      const isModule = /type=["']module["']/i.test(attrs); // modules are deferred by default

      if (!isAsync && !isDefer && !isModule) {
        const srcMatch = attrs.match(/src=["']([^"']*)["']/i);
        if (srcMatch) {
          blockingScripts.push(srcMatch[1]);
        }
      }
    }

    if (blockingScripts.length > 0) {
      add({
        category: 'performance',
        severity: 'high',
        title: 'Render-Blocking Scripts in Head',
        description: `Found ${blockingScripts.length} render-blocking script tags in the <head> of the document. These delay page rendering. Add 'defer' or 'async' to load them non-blockingly.`,
        affected_url: data.url,
        detected_code: blockingScripts.join(', '),
        tool_hint: 'any',
      });
    }
  }
}

// 4. checkLargeJsBundles
function checkLargeJsBundles(data: CrawlData, add: (i: IssueDraft) => void) {
  const largeBundles = data.networkLog.filter(
    item => item.resourceType === 'script' && item.transferSize > 500 * 1024
  );

  for (const bundle of largeBundles) {
    add({
      category: 'performance',
      severity: 'medium',
      title: 'Large JavaScript Bundle',
      description: `The JavaScript bundle "${bundle.url.split('/').pop()}" is ${(bundle.transferSize / 1024).toFixed(0)} KB. Large script files delay time-to-interactive. Implement code splitting or dynamic imports.`,
      affected_url: data.url,
      affected_file: bundle.url.split('/').pop() || bundle.url,
      detected_code: `${(bundle.transferSize / 1024).toFixed(0)} KB transfer size`,
      tool_hint: 'any',
    });
  }
}

// 5. checkCoreWebVitals
function checkCoreWebVitals(data: CrawlData, add: (i: IssueDraft) => void) {
  // We can look at page load times
  const homePage = data.pages.find(p => p.url === data.url || p.url === `${new URL(data.url).origin}/`);
  if (!homePage) return;

  const loadTime = homePage.loadTimeMs;

  // LCP is often close to full page load time
  if (loadTime > 2500) {
    add({
      category: 'performance',
      severity: 'medium',
      title: 'Slow Largest Contentful Paint (LCP)',
      description: `The home page load time was ${loadTime}ms. A slow page load indicates a potentially poor Largest Contentful Paint (LCP) score. Target under 2.5 seconds.`,
      affected_url: data.url,
      detected_code: `Load time: ${loadTime}ms`,
      tool_hint: 'any',
    });
  }
}
