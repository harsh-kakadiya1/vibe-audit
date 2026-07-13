import { CrawlData, IssueDraft } from '../../types';
import { safeFetch } from './securityUtils';

export async function runGdprChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];
  const add = (draft: IssueDraft) => issues.push(draft);

  checkCookieConsent(data, add);
  checkThirdPartyTrackers(data, add);
  checkPrivacyPolicyLinks(data, add);
  checkLocalStorageData(data, add);
  await checkDataLeaks(data, add);

  return issues;
}

// 1. Cookie consent banner
function checkCookieConsent(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const html = page.html.toLowerCase();

    const hasCookieBanner =
      html.includes('cookie') &&
      (html.includes('consent') ||
        html.includes('accept') ||
        html.includes('gdpr') ||
        html.includes('cookieyes') ||
        html.includes('cookiebot') ||
        html.includes('onetrust') ||
        html.includes('osano') ||
        html.includes('cookie-banner') ||
        html.includes('cookie-notice') ||
        html.includes('cookie-consent') ||
        html.includes('cookie_consent'));

    if (!hasCookieBanner) {
      add({
        category: 'gdpr',
        severity: 'high',
        title: 'Missing Cookie Consent Banner',
        description: `No cookie consent banner or CMP (Consent Management Platform) was detected on ${page.url}. Under GDPR/CCPA, sites setting non-essential cookies must obtain user consent before doing so.`,
        affected_url: page.url,
        tool_hint: 'cursor',
      });
      break; // Report once for the site
    }
  }
}

// 2. Third-party trackers
function checkThirdPartyTrackers(data: CrawlData, add: (i: IssueDraft) => void) {
  const trackers = [
    { name: 'Google Analytics (GA4)', patterns: ['googletagmanager.com', 'google-analytics.com', 'gtag(', 'ga(\'send\''] },
    { name: 'Facebook Pixel', patterns: ['connect.facebook.net', 'fbq(', 'facebook-pixel'] },
    { name: 'Hotjar', patterns: ['hotjar.com', 'hj(', '_hjSettings'] },
    { name: 'Mixpanel', patterns: ['mixpanel.com', 'mixpanel.init'] },
    { name: 'Intercom', patterns: ['intercom.io', 'Intercom('] },
    { name: 'Segment', patterns: ['segment.com', 'analytics.load(', 'analytics.page('] },
  ];

  const allHtml = data.pages.map(p => p.html).join('\n').toLowerCase();
  const foundTrackers: string[] = [];

  for (const tracker of trackers) {
    const found = tracker.patterns.some(pattern => allHtml.includes(pattern.toLowerCase()));
    if (found) foundTrackers.push(tracker.name);
  }

  if (foundTrackers.length > 0) {
    add({
      category: 'gdpr',
      severity: 'medium',
      title: `Third-Party Tracking Scripts Detected`,
      description: `The following tracking services were found in page source: ${foundTrackers.join(', ')}. Under GDPR, these require explicit user consent before loading. Ensure they are only loaded after consent is granted.`,
      affected_url: data.url,
      detected_code: foundTrackers.join(', '),
      tool_hint: 'cursor',
    });
  }
}

// 3. Privacy Policy / Terms links
function checkPrivacyPolicyLinks(data: CrawlData, add: (i: IssueDraft) => void) {
  const allHtml = data.pages.map(p => p.html).join('\n').toLowerCase();

  const hasPrivacyPolicy =
    allHtml.includes('privacy policy') ||
    allHtml.includes('privacy-policy') ||
    allHtml.includes('/privacy') ||
    allHtml.includes('datenschutz');

  const hasTerms =
    allHtml.includes('terms of service') ||
    allHtml.includes('terms of use') ||
    allHtml.includes('terms-of-service') ||
    allHtml.includes('/terms');

  if (!hasPrivacyPolicy) {
    add({
      category: 'gdpr',
      severity: 'high',
      title: 'Missing Privacy Policy Link',
      description: 'No Privacy Policy page or link was found on this site. GDPR Article 13/14 requires sites collecting personal data to provide a clear, accessible privacy policy explaining what data is collected and how it is used.',
      affected_url: data.url,
      affected_file: 'app/layout.tsx or footer component',
      tool_hint: 'cursor',
    });
  }

  if (!hasTerms) {
    add({
      category: 'gdpr',
      severity: 'low',
      title: 'Missing Terms of Service Link',
      description: 'No Terms of Service or Terms of Use page was detected. While not strictly required by GDPR, it is a best practice for commercial services to publish legal terms defining user responsibilities and service limitations.',
      affected_url: data.url,
      tool_hint: 'any',
    });
  }
}

// 4. GDPR-problematic localStorage usage
function checkLocalStorageData(data: CrawlData, add: (i: IssueDraft) => void) {
  const allHtml = data.pages.map(p => p.html).join('\n') + data.jsBundles.join('\n');
  const lower = allHtml.toLowerCase();

  const sensitiveKeys = ['email', 'user_id', 'userId', 'token', 'auth', 'session', 'password'];
  const usesLocalStorage = lower.includes('localstorage.setitem') || lower.includes('localstorage.setItem'.toLowerCase());

  if (usesLocalStorage) {
    const foundSensitive = sensitiveKeys.filter(k => lower.includes(`localstorage.setitem('${k}`) || lower.includes(`localstorage.setitem("${k}`));
    if (foundSensitive.length > 0) {
      add({
        category: 'gdpr',
        severity: 'high',
        title: `Sensitive Data Stored in localStorage`,
        description: `Detected storage of potentially sensitive values (${foundSensitive.join(', ')}) in localStorage. localStorage is not encrypted and persists indefinitely. Under GDPR, sensitive personal data must be handled with appropriate security measures.`,
        affected_url: data.url,
        detected_code: `localStorage.setItem('${foundSensitive[0]}', ...)`,
        tool_hint: 'cursor',
      });
    }
  }
}

// 5. Exposed user data API endpoints
async function checkDataLeaks(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  const endpoints = ['/api/users', '/api/subscribers', '/api/emails', '/api/customers'];

  for (const endpoint of endpoints) {
    try {
      const res = await safeFetch(`${origin}${endpoint}`, { signal: AbortSignal.timeout(4000) });
      if (res.status === 200) {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data2 = await res.json();
          if (Array.isArray(data2) && data2.length > 0 && (data2[0].email || data2[0].name)) {
            add({
              category: 'gdpr',
              severity: 'critical',
              title: `Unauthenticated User Data Exposure: ${endpoint}`,
              description: `The endpoint ${endpoint} returned a list of user records including personal data (email/name) without authentication. This is a GDPR Article 5 violation (data minimization & integrity). Restrict this endpoint immediately.`,
              affected_url: `${origin}${endpoint}`,
              affected_file: `app/api${endpoint}/route.ts`,
              tool_hint: 'cursor',
            });
          }
        }
      }
    } catch {
      // ignore
    }
  }
}
