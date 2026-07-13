import { CrawlData, IssueDraft } from '../../types';
import { safeFetch } from './securityUtils';

export async function runSecurityChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  // Helper to add issues
  const addIssue = (draft: IssueDraft) => {
    issues.push(draft);
  };

  // 1. checkExposedApiKeys
  await checkExposedApiKeys(data, addIssue);

  // 2. checkMissingAuthOnApiRoutes
  await checkMissingAuthOnApiRoutes(data, addIssue);

  // 3. checkSqlInjection
  await checkSqlInjection(data, addIssue);

  // 4. checkMissingSecurityHeaders
  checkMissingSecurityHeaders(data, addIssue);

  // 5. checkCorsPolicy
  await checkCorsPolicy(data, addIssue);

  // 6. checkNoRateLimiting
  await checkNoRateLimiting(data, addIssue);

  // 7. checkHttpsRedirect
  await checkHttpsRedirect(data, addIssue);

  // 8. checkCookieFlags
  checkCookieFlags(data, addIssue);

  // 9. checkDependencyVersions
  await checkDependencyVersions(data, addIssue);

  return issues;
}

// 1. checkExposedApiKeys
async function checkExposedApiKeys(data: CrawlData, add: (i: IssueDraft) => void) {
  const keyPatterns = [
    { name: 'OpenAI API Key', regex: /sk-[a-zA-Z0-9]{48}/g, severity: 'critical' as const },
    { name: 'AWS Access Key ID', regex: /AKIA[0-9A-Z]{16}/g, severity: 'critical' as const },
    { name: 'Stripe Live Secret Key', regex: /sk_live_[0-9a-zA-Z]{24}/g, severity: 'critical' as const },
    { name: 'Firebase API Key', regex: /AIzaSy[A-Za-z0-9_-]{35}/g, severity: 'critical' as const },
    { name: 'Supabase Anon Key', regex: /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[a-zA-Z0-9-_=]+\.[a-zA-Z0-9-_=]+/g, severity: 'high' as const }
  ];

  for (const bundleUrl of data.jsBundles) {
    try {
      const res = await safeFetch(bundleUrl);
      if (!res.ok) continue;
      const text = await res.text();

      for (const pattern of keyPatterns) {
        const matches = text.match(pattern.regex);
        if (matches && matches.length > 0) {
          add({
            category: 'security',
            severity: pattern.severity,
            title: `Exposed ${pattern.name} in Client JS`,
            description: `Found a potential exposed ${pattern.name} inside client-side JavaScript file: ${bundleUrl}. Hardcoding secrets on the frontend exposes them to any user.`,
            affected_file: bundleUrl.split('/').pop() || bundleUrl,
            affected_url: bundleUrl,
            detected_code: matches[0].substring(0, 15) + '...',
            tool_hint: 'any',
          });
        }
      }
    } catch {
      // ignore bundle fetch errors
    }
  }
}

// 2. checkMissingAuthOnApiRoutes
async function checkMissingAuthOnApiRoutes(data: CrawlData, add: (i: IssueDraft) => void) {
  // Let's try some common API endpoints
  const origin = new URL(data.url).origin;
  const commonApiRoutes = [
    '/api/user',
    '/api/settings',
    '/api/admin',
    '/api/dashboard',
    '/api/profile',
    '/api/users',
  ];

  for (const route of commonApiRoutes) {
    try {
      const url = `${origin}${route}`;
      const res = await safeFetch(url, { method: 'GET', headers: { 'Accept': 'application/json' } });

      // If returning 200 OK and JSON containing data that doesn't look like an auth error page
      if (res.status === 200) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const json = await res.json();
          // Verify if it is not an error response
          if (json && !json.error && !json.message?.toLowerCase().includes('unauthorized')) {
            add({
              category: 'security',
              severity: 'critical',
              title: `Unauthenticated API Endpoint: ${route}`,
              description: `The API endpoint ${route} returned a 200 OK status code with user-specific or sensitive data when requested without authentication headers.`,
              affected_file: `app/api${route}/route.ts`,
              affected_url: url,
              detected_code: JSON.stringify(json).substring(0, 80) + '...',
              tool_hint: 'cursor',
            });
          }
        }
      }
    } catch {
      // ignore network errors
    }
  }
}

// 3. checkSqlInjection
async function checkSqlInjection(data: CrawlData, add: (i: IssueDraft) => void) {
  // We can try sending SQL-like injections to common endpoints or query params of pages
  const origin = new URL(data.url).origin;
  const testUrls = [
    `${origin}/api/search?q=`,
    `${origin}/api/items?id=`,
  ];
  const payloads = [
    "' OR 1=1 --",
    "'; DROP TABLE users; --",
    "<script>alert(1)</script>"
  ];

  for (const testUrl of testUrls) {
    for (const payload of payloads) {
      try {
        const res = await safeFetch(`${testUrl}${encodeURIComponent(payload)}`);

        // If it throws server error 500, it might be database query failing due to unescaped input
        if (res.status === 500) {
          add({
            category: 'security',
            severity: 'critical',
            title: `Potential SQL Injection / XSS Vulnerability`,
            description: `Sending payloads like '${payload}' to ${testUrl} caused a Server Error (500), which indicates potential input validation errors or unhandled database queries.`,
            affected_url: testUrl + payload,
            tool_hint: 'any',
          });
          break; // alert once for this endpoint
        }
      } catch {
        // ignore
      }
    }
  }
}

// 4. checkMissingSecurityHeaders
function checkMissingSecurityHeaders(data: CrawlData, add: (i: IssueDraft) => void) {
  const headers = data.responseHeaders;
  const requiredHeaders = [
    { key: 'content-security-policy', name: 'Content-Security-Policy', severity: 'high' as const, desc: 'Protects against XSS, clickjacking, and code injection.' },
    { key: 'x-frame-options', name: 'X-Frame-Options', severity: 'high' as const, desc: 'Prevents clickjacking attacks by controlling frame rendering.' },
    { key: 'x-content-type-options', name: 'X-Content-Type-Options', severity: 'high' as const, desc: 'Prevents browser MIME-sniffing vulnerabilities.' },
    { key: 'strict-transport-security', name: 'Strict-Transport-Security', severity: 'high' as const, desc: 'Enforces secure HTTPS connections.' },
    { key: 'referrer-policy', name: 'Referrer-Policy', severity: 'medium' as const, desc: 'Controls referrer information passed on links.' }
  ];

  for (const req of requiredHeaders) {
    if (!headers[req.key] && !headers[req.key.toLowerCase()]) {
      add({
        category: 'security',
        severity: req.severity,
        title: `Missing Security Header: ${req.name}`,
        description: `The security header "${req.name}" is missing from the HTTP response headers. ${req.desc}`,
        affected_file: 'next.config.js / next.config.ts',
        affected_url: data.url,
        tool_hint: 'cursor',
      });
    }
  }
}

// 5. checkCorsPolicy
async function checkCorsPolicy(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  try {
    const res = await safeFetch(`${origin}/api/hello`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'https://evil.com',
        'Access-Control-Request-Method': 'GET'
      }
    });
    const allowOrigin = res.headers.get('access-control-allow-origin');
    if (allowOrigin === '*' || allowOrigin === 'https://evil.com') {
      add({
        category: 'security',
        severity: 'high',
        title: `Permissive CORS Policy`,
        description: `The API headers return Access-Control-Allow-Origin: '${allowOrigin}' when queried from external origins. This allows unauthorized cross-site requests.`,
        affected_file: 'next.config.js or middleware',
        affected_url: `${origin}/api/hello`,
        tool_hint: 'any',
      });
    }
  } catch {
    // ignore
  }
}

// 6. checkNoRateLimiting
async function checkNoRateLimiting(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;

  // Test root or common API endpoint for rapid requests
  const url = `${origin}/`;
  let successCount = 0;

  try {
    const requests = Array.from({ length: 20 }).map(() =>
      safeFetch(url, { method: 'GET' }).then(res => res.status)
    );
    const statuses = await Promise.all(requests);
    successCount = statuses.filter(s => s === 200).length;

    if (successCount === 20) {
      add({
        category: 'security',
        severity: 'high',
        title: `No Rate Limiting Detected`,
        description: `Made 20 consecutive requests in quick succession to the site, and all succeeded with 200 OK. This indicates the site is vulnerable to DDoS attacks and brute forcing.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    }
  } catch {
    // ignore
  }
}

// 7. checkHttpsRedirect
async function checkHttpsRedirect(data: CrawlData, add: (i: IssueDraft) => void) {
  try {
    const url = new URL(data.url);
    if (url.protocol === 'https:') {
      const httpUrl = `http://${url.host}${url.pathname}${url.search}`;

      const res = await safeFetch(httpUrl, { redirect: 'manual' });
      const status = res.status;
      const location = res.headers.get('location') || '';

      if (status !== 301 && status !== 302 && !location.startsWith('https://')) {
        add({
          category: 'security',
          severity: 'medium',
          title: `HTTP requests not redirected to HTTPS`,
          description: `Accessing the site via http:// does not return a 301 or 302 redirect to secure https://. This makes communication susceptible to MITM snooping.`,
          affected_url: httpUrl,
          tool_hint: 'any',
        });
      }
    }
  } catch {
    // ignore
  }
}

// 8. checkCookieFlags
function checkCookieFlags(data: CrawlData, add: (i: IssueDraft) => void) {
  // Check the Set-Cookie headers in crawl pages
  for (const page of data.pages) {
    const setCookie = page.headers['set-cookie'] || page.headers['Set-Cookie'];
    if (setCookie) {
      const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
      for (const cookie of cookies) {
        const lower = cookie.toLowerCase();
        const isAuthCookie = lower.includes('session') || lower.includes('token') || lower.includes('jwt') || lower.includes('sb-');

        if (isAuthCookie) {
          const missingHttpOnly = !lower.includes('httponly');
          const missingSecure = !lower.includes('secure');
          const missingSameSite = !lower.includes('samesite');

          if (missingHttpOnly || missingSecure || missingSameSite) {
            add({
              category: 'security',
              severity: 'medium',
              title: `Insecure Auth Cookie Flags`,
              description: `Session cookie "${cookie.split('=')[0]}" is missing one or more secure flags: ${[
                  missingHttpOnly ? 'HttpOnly' : null,
                  missingSecure ? 'Secure' : null,
                  missingSameSite ? 'SameSite' : null
                ].filter(Boolean).join(', ')
                }.`,
              affected_url: page.url,
              detected_code: cookie,
              tool_hint: 'any',
            });
          }
        }
      }
    }
  }
}

// 9. checkDependencyVersions
async function checkDependencyVersions(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  try {
    const res = await safeFetch(`${origin}/package.json`);
    if (res.ok) {
      const pkg = await res.json();

      // Look for known vulnerable library versions (example check)
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };

      if (deps['lodash'] && deps['lodash'].replace(/[\^~]/g, '').startsWith('4.17.15')) {
        add({
          category: 'security',
          severity: 'medium',
          title: `Vulnerable Dependency: lodash@4.17.15`,
          description: `The package.json file is publicly exposed and lists lodash version 4.17.15, which has a known prototype pollution vulnerability (CVE-2020-8203).`,
          affected_file: 'package.json',
          affected_url: `${origin}/package.json`,
          detected_code: `"lodash": "${deps['lodash']}"`,
          tool_hint: 'any',
        });
      }
    }
  } catch {
    // ignore
  }
}
