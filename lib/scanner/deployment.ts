import { CrawlData, IssueDraft } from '../../types';

export function runDeploymentChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  const headers = data.responseHeaders || {};
  const server = headers['server'] || '';
  const via = headers['via'] || '';
  const xCache = headers['x-cache'] || '';
  const cacheStatus = headers['cf-cache-status'] || headers['x-vercel-cache'] || '';

  // 1. CDN Detection
  const hasCDN =
    server.toLowerCase().includes('cloudflare') ||
    server.toLowerCase().includes('fastly') ||
    via.toLowerCase().includes('varnish') ||
    via.toLowerCase().includes('cloudfront') ||
    cacheStatus.length > 0 ||
    xCache.length > 0;

  if (!hasCDN) {
    issues.push({
      category: 'deployment',
      severity: 'high',
      title: 'Missing Content Delivery Network (CDN)',
      description: `We could not detect CDN response headers (Cloudflare, CloudFront, Fastly) serving the page ${data.url}. Direct origin hosting increases latency, server load, and exposes you to DDoS disruptions. Set up a CDN edge caching layer.`,
      affected_url: data.url,
      tool_hint: 'any',
    });
  }

  // 2. Cache-Control Header Audit
  const cacheControl = headers['cache-control'] || '';
  if (!cacheControl) {
    issues.push({
      category: 'deployment',
      severity: 'medium',
      title: 'Missing Cache-Control Headers',
      description: `The server response is missing a 'Cache-Control' header for page ${data.url}. Without browser cache rules, client browsers must fetch assets repeatedly, slowing subsequent visits. Add max-age or s-maxage parameters.`,
      affected_url: data.url,
      tool_hint: 'any',
    });
  }

  // 3. Asset Compression (gzip/brotli checks)
  const encoding = headers['content-encoding'] || '';
  const hasCompression = encoding.includes('gzip') || encoding.includes('br');
  if (!hasCompression) {
    issues.push({
      category: 'deployment',
      severity: 'high',
      title: 'HTTP Resource Compression Disabled',
      description: `The main HTML document is served without gzip or Brotli compression. Uncompressed payloads transfer up to 4x more data, slowing page render speeds. Enable compression in your server configuration or CDN edge rules.`,
      affected_url: data.url,
      tool_hint: 'any',
    });
  }

  return Promise.resolve(issues);
}
