/**
 * Security++ Audit
 * Goes beyond basic header checks to detect secret leaks,
 * JWT in localStorage, CORS issues, and common web vulnerabilities
 */

export interface SecurityPlusPlusIssue {
  id: string;
  category: 'secrets' | 'auth' | 'headers' | 'cors' | 'injection' | 'transport' | 'dependencies';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  evidence?: string;
  fix: string;
  owaspRef?: string;
  cvssScore?: number;
}

export interface SecurityPlusPlusResult {
  score: number;
  issues: SecurityPlusPlusIssue[];
  summary: string;
  checkedAt: string;
}

// ── Secret/API Key Patterns ────────────────────────────────────────────────

const SECRET_PATTERNS: { pattern: RegExp; name: string; severity: 'critical' | 'high' }[] = [
  { pattern: /AIza[0-9A-Za-z\-_]{35}/g, name: 'Google API Key', severity: 'critical' },
  { pattern: /sk-[A-Za-z0-9]{48}/g, name: 'OpenAI API Key', severity: 'critical' },
  { pattern: /sk-ant-[A-Za-z0-9\-_]{95}/g, name: 'Anthropic API Key', severity: 'critical' },
  { pattern: /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/g, name: 'JWT Token (hardcoded)', severity: 'critical' },
  { pattern: /AAAA[A-Za-z0-9\-_]{7}:[A-Za-z0-9\-_]{140}/g, name: 'Firebase Server Key', severity: 'critical' },
  { pattern: /[0-9a-zA-Z\-_]{39}:[0-9a-zA-Z\-_]{32}@/g, name: 'Supabase Service Key', severity: 'critical' },
  { pattern: /pk_live_[0-9a-zA-Z]{24}/g, name: 'Stripe Live Key', severity: 'critical' },
  { pattern: /sk_live_[0-9a-zA-Z]{24}/g, name: 'Stripe Live Secret', severity: 'critical' },
  { pattern: /ghp_[0-9a-zA-Z]{36}/g, name: 'GitHub Personal Token', severity: 'critical' },
  { pattern: /xox[baprs]\-[0-9a-zA-Z\-]{10,48}/g, name: 'Slack Token', severity: 'high' },
  { pattern: /PRIVATE KEY/g, name: 'Private Key in code', severity: 'critical' },
  { pattern: /BEGIN RSA PRIVATE KEY/g, name: 'RSA Private Key', severity: 'critical' },
  { pattern: /aws_access_key_id\s*=\s*[A-Z0-9]{20}/gi, name: 'AWS Access Key ID', severity: 'critical' },
  { pattern: /aws_secret_access_key\s*=\s*[A-Za-z0-9/+=]{40}/gi, name: 'AWS Secret Access Key', severity: 'critical' },
];

// ── JWT storage detection patterns ─────────────────────────────────────────

const JWT_LOCALSTORAGE_PATTERNS = [
  /localStorage\.setItem\s*\(\s*['"`][^'"]*[Tt]oken[^'"]*['"`]/g,
  /localStorage\.setItem\s*\(\s*['"`][^'"]*[Jj][Ww][Tt][^'"]*['"`]/g,
  /localStorage\.setItem\s*\(\s*['"`]auth[^'"]*['"`]/g,
  /localStorage\.setItem\s*\(\s*['"`]access_token['"`]/g,
  /localStorage\.setItem\s*\(\s*['"`]session['"`]/g,
];

// ── CORS wildcard patterns ──────────────────────────────────────────────────

const CORS_WILDCARD_PATTERNS = [
  /Access-Control-Allow-Origin:\s*\*/i,
  /['"`]Access-Control-Allow-Origin['"`]\s*:\s*['"`]\*['"`]/i,
  /origin:\s*['"`]\*['"`]/i,
];

// ── Open redirect patterns ─────────────────────────────────────────────────

const OPEN_REDIRECT_PATTERNS = [
  /router\.push\s*\(\s*[a-zA-Z$_][a-zA-Z0-9$_]*\s*\)/g, // router.push(variable) — potentially unsafe
  /window\.location\s*=\s*[a-zA-Z$_][a-zA-Z0-9$_]*/g,
  /window\.location\.href\s*=\s*[a-zA-Z$_][a-zA-Z0-9$_]*/g,
];

// ── eval() and dangerous patterns ─────────────────────────────────────────

const DANGEROUS_PATTERNS = [
  { pattern: /\beval\s*\(/g, name: 'eval() usage', issue: 'Code injection risk' },
  { pattern: /dangerouslySetInnerHTML/g, name: 'dangerouslySetInnerHTML', issue: 'Potential XSS if content is user-supplied' },
  { pattern: /innerHTML\s*=/g, name: 'innerHTML assignment', issue: 'Potential XSS if content is user-supplied' },
  { pattern: /document\.write\s*\(/g, name: 'document.write()', issue: 'XSS risk and performance issue' },
  { pattern: /new Function\s*\(/g, name: 'new Function()', issue: 'Code injection risk' },
];

// ── Missing security header checks ────────────────────────────────────────

export function checkResponseHeaders(headers: Record<string, string>): SecurityPlusPlusIssue[] {
  const issues: SecurityPlusPlusIssue[] = [];
  const h = (name: string) => headers[name.toLowerCase()] || headers[name] || '';

  if (!h('content-security-policy')) {
    issues.push({
      id: 'missing-csp',
      category: 'headers',
      severity: 'high',
      title: 'Missing Content-Security-Policy header',
      description: 'CSP prevents XSS by controlling which scripts, styles, and resources can be loaded.',
      fix: "Add to next.config.js headers():\n{ key: 'Content-Security-Policy', value: \"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';\" }",
      owaspRef: 'OWASP A03:2021',
      cvssScore: 6.1,
    });
  }

  if (!h('strict-transport-security')) {
    issues.push({
      id: 'missing-hsts',
      category: 'transport',
      severity: 'high',
      title: 'Missing HSTS header',
      description: 'Without Strict-Transport-Security, browsers may connect over HTTP instead of HTTPS.',
      fix: "Add: { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' }",
      owaspRef: 'OWASP A02:2021',
    });
  }

  if (!h('x-content-type-options')) {
    issues.push({
      id: 'missing-xcto',
      category: 'headers',
      severity: 'medium',
      title: 'Missing X-Content-Type-Options header',
      description: 'Without nosniff, browsers may MIME-sniff responses, enabling content injection attacks.',
      fix: "Add: { key: 'X-Content-Type-Options', value: 'nosniff' }",
      cvssScore: 4.3,
    });
  }

  if (!h('x-frame-options') && !h('content-security-policy').includes('frame-ancestors')) {
    issues.push({
      id: 'missing-xfo',
      category: 'headers',
      severity: 'medium',
      title: 'Missing clickjacking protection',
      description: 'Without X-Frame-Options or CSP frame-ancestors, your site can be embedded in iframes (clickjacking).',
      fix: "Add: { key: 'X-Frame-Options', value: 'DENY' }",
      owaspRef: 'OWASP A05:2021',
      cvssScore: 5.4,
    });
  }

  if (!h('referrer-policy')) {
    issues.push({
      id: 'missing-referrer',
      category: 'headers',
      severity: 'low',
      title: 'Missing Referrer-Policy header',
      description: 'Without a referrer policy, URLs with sensitive params may be leaked to third parties.',
      fix: "Add: { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }",
    });
  }

  if (!h('permissions-policy')) {
    issues.push({
      id: 'missing-permissions',
      category: 'headers',
      severity: 'low',
      title: 'Missing Permissions-Policy header',
      description: 'Permissions-Policy restricts access to powerful browser APIs (camera, microphone, geolocation).',
      fix: "Add: { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }",
    });
  }

  return issues;
}

// ── Main code scan function ────────────────────────────────────────────────

export function scanCodeForSecurityIssues(codeSnippets: string[]): SecurityPlusPlusIssue[] {
  const issues: SecurityPlusPlusIssue[] = [];
  const combined = codeSnippets.join('\n');

  // Check for exposed secrets
  for (const { pattern, name, severity } of SECRET_PATTERNS) {
    const matches = combined.match(pattern);
    if (matches) {
      issues.push({
        id: `secret-${name.toLowerCase().replace(/\s/g, '-')}`,
        category: 'secrets',
        severity,
        title: `Exposed ${name} found in code`,
        description: `A ${name} was found hardcoded in your source code. If this is committed to a public repo, it is already compromised.`,
        evidence: matches[0].substring(0, 20) + '...',
        fix: `Move this key to an environment variable:\n\nprocess.env.${name.toUpperCase().replace(/\s/g, '_')}\n\nNever commit real keys. Rotate the exposed key immediately.`,
        owaspRef: 'OWASP A02:2021',
        cvssScore: 9.8,
      });
    }
  }

  // Check for JWT in localStorage
  const jwtInStorage = JWT_LOCALSTORAGE_PATTERNS.some(p => p.test(combined));
  if (jwtInStorage) {
    issues.push({
      id: 'jwt-localstorage',
      category: 'auth',
      severity: 'high',
      title: 'JWT/auth token stored in localStorage',
      description: 'Storing auth tokens in localStorage makes them accessible to any JavaScript, including injected XSS scripts. Use httpOnly cookies instead.',
      fix: 'Move to httpOnly cookie:\n\nresponse.cookies.set("token", jwt, { httpOnly: true, secure: true, sameSite: "lax" })',
      owaspRef: 'OWASP A07:2021',
      cvssScore: 7.5,
    });
  }

  // Check for dangerous patterns
  for (const { pattern, name, issue } of DANGEROUS_PATTERNS) {
    const matches = combined.match(pattern);
    if (matches) {
      issues.push({
        id: `dangerous-${name.toLowerCase().replace(/[\s()]/g, '-')}`,
        category: 'injection',
        severity: name === 'dangerouslySetInnerHTML' ? 'medium' : 'high',
        title: `${name} detected`,
        description: `${issue}. Found ${matches.length} occurrence(s) in the codebase.`,
        fix: name === 'dangerouslySetInnerHTML'
          ? 'If user content, sanitize with DOMPurify before rendering:\nimport DOMPurify from "dompurify";\n<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />'
          : `Remove or replace ${name} usage with safer alternatives.`,
        owaspRef: 'OWASP A03:2021',
      });
    }
  }

  // Check for CORS wildcard
  const corsWildcard = CORS_WILDCARD_PATTERNS.some(p => p.test(combined));
  if (corsWildcard) {
    issues.push({
      id: 'cors-wildcard',
      category: 'cors',
      severity: 'high',
      title: 'CORS wildcard (*) origin allowed',
      description: 'Allowing all origins via Access-Control-Allow-Origin: * lets any website make authenticated requests to your API.',
      fix: "Restrict to your domain:\nAccess-Control-Allow-Origin: https://yourdomain.com\n\nIn Next.js:\nresponse.headers.set('Access-Control-Allow-Origin', process.env.NEXT_PUBLIC_APP_URL!)",
      owaspRef: 'OWASP A05:2021',
      cvssScore: 6.5,
    });
  }

  return issues;
}

// ── Aggregate score ────────────────────────────────────────────────────────

export function computeSecurityScore(issues: SecurityPlusPlusIssue[]): SecurityPlusPlusResult {
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const highCount = issues.filter(i => i.severity === 'high').length;
  const medCount = issues.filter(i => i.severity === 'medium').length;
  const lowCount = issues.filter(i => i.severity === 'low').length;

  const score = Math.max(0, 100 - (criticalCount * 30) - (highCount * 15) - (medCount * 7) - (lowCount * 3));

  const summary = issues.length === 0
    ? 'No security issues found. Excellent security posture!'
    : `Found ${issues.length} security issues: ${criticalCount} critical, ${highCount} high, ${medCount} medium, ${lowCount} low. Score: ${score}/100.`;

  return {
    score,
    issues,
    summary,
    checkedAt: new Date().toISOString(),
  };
}
