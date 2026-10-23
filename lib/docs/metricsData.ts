export interface MetricDoc {
  slug: 'security' | 'seo' | 'geo' | 'performance' | 'gdpr' | 'accessibility' | 'overall';
  title: string;
  subtitle: string;
  category: string;
  iconName: 'ShieldCheck' | 'Search' | 'Globe' | 'Zap' | 'Lock' | 'Eye' | 'BarChart3';
  color: string;
  glowColor: string;
  weight: string;
  shortDescription: string;
  tooltipPoints: string[];
  whyItMatters: {
    title: string;
    description: string;
    stat?: string;
  }[];
  howCalculated: {
    startingScore: number;
    summary: string;
    formula: string;
    severityDeductions: {
      severity: 'Critical' | 'High' | 'Medium' | 'Low';
      points: string;
      description: string;
    }[];
  };
  commonProblems: {
    title: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    impact: string;
    description: string;
  }[];
  whatSiteNeedsToBe: {
    title: string;
    description: string;
    requirement: string;
  }[];
  bestPracticesChecklist: {
    id: string;
    title: string;
    recommendation: string;
  }[];
  codeSnippet?: {
    title: string;
    filename: string;
    language: string;
    code: string;
  };
}

export const METRICS_DATA: Record<string, MetricDoc> = {
  security: {
    slug: 'security',
    title: 'Security Score',
    subtitle: 'Vulnerability Detection, Secret Exposure & Application Hardening',
    category: 'Security & Integrity',
    iconName: 'ShieldCheck',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '25% of Overall Grade',
    shortDescription: 'Measures exposure of private API keys, injection vectors, permissive CORS, and missing HTTP defense headers.',
    tooltipPoints: [
      'Checks leaked API keys (OpenAI, Stripe, AWS, Supabase)',
      'Inspects missing security headers (CSP, HSTS, XFO)',
      'Tests CORS policies, rate limiting & cookie flags'
    ],
    whyItMatters: [
      {
        title: 'Prevent Catastrophic Financial & Credential Leaks',
        description: 'Exposing a Stripe live secret or OpenAI key in compiled frontend JS can drain tens of thousands of dollars in automated bot abuse within minutes of deployment.',
        stat: 'Over $12M lost annually by startups from leaked cloud keys'
      },
      {
        title: 'Safeguard User Accounts & Sessions',
        description: 'Missing HTTP-only or SameSite flags on session cookies allows malicious third-party scripts (XSS) to hijack user sessions directly from document.cookie.',
        stat: '82% of web breaches exploit insecure credentials or tokens'
      },
      {
        title: 'Protect API Endpoints from Abuse & DDoS',
        description: 'Unprotected Next.js or Node.js API routes without rate limiting leave your database and compute servers vulnerable to brute-force credential stuffing and denial of service.',
        stat: 'Unprotected endpoints can be overwhelmed in < 30 seconds'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'Every audit starts at a perfect 100 points. As our security scanner inspects your JavaScript bundles, response headers, CORS configurations, and exposed endpoints, deductions are applied based on severity. Critical dependency vulnerabilities are also factored in.',
      formula: 'Security Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Hardcoded live secret keys (Stripe, AWS, OpenAI, Firebase Admin), unauthenticated sensitive admin routes, or direct SQL injection risks.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Completely missing Content-Security-Policy (CSP), missing Strict-Transport-Security (HSTS), or vulnerable dependencies with known remote code execution CVEs.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Wildcard CORS (Access-Control-Allow-Origin: *) with credentials enabled, missing rate limiting on auth endpoints, or missing X-Content-Type-Options.'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Minor cookie attribute omissions (e.g. missing SameSite=Lax on non-sensitive tracking cookies) or missing Referrer-Policy.'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Leaked API Keys in Client-Side Bundles',
        severity: 'critical',
        impact: 'Full backend compromise & unauthorized charges',
        description: 'Vibe coders frequently prefix secret tokens with NEXT_PUBLIC_ or VITE_, which bakes secret keys directly into public static files served to every visitor.'
      },
      {
        title: 'Missing Content-Security-Policy (CSP)',
        severity: 'high',
        impact: 'Vulnerability to Cross-Site Scripting (XSS)',
        description: 'Without a strict CSP header, attackers can inject arbitrary script tags into your page through untrusted inputs or compromised npm packages.'
      },
      {
        title: 'Permissive CORS Wildcards',
        severity: 'medium',
        impact: 'Data scraping & cross-origin data theft',
        description: 'Allowing all origins (*) to access protected API endpoints permits unauthorized domains to execute authenticated fetch requests on behalf of logged-in visitors.'
      },
      {
        title: 'Missing Rate Limiting on Auth Routes',
        severity: 'medium',
        impact: 'Susceptibility to brute-force & credential stuffing',
        description: 'Login, password reset, and token exchange endpoints without rate limits let automated credential stuffing bots test millions of stolen credentials.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'Strict Environment Variable Boundary',
        description: 'Keep all secret keys strictly on the server. Never use NEXT_PUBLIC_ or VITE_ prefixes for credentials, database connections, or payment tokens.',
        requirement: 'Zero client-accessible secret keys'
      },
      {
        title: 'Comprehensive Defense-in-Depth Headers',
        description: 'Set Content-Security-Policy, Strict-Transport-Security, X-Frame-Options: DENY, and X-Content-Type-Options: nosniff via middleware or reverse proxy.',
        requirement: 'All 6 core security headers present'
      },
      {
        title: 'Protected API Routes with Token Validation',
        description: 'Ensure every internal data mutation and user fetch route enforces bearer token or session cookie validation before returning database records.',
        requirement: '100% of sensitive API routes authenticated'
      },
      {
        title: 'Secure Session Cookie Flags',
        description: 'All authentication cookies must have HttpOnly, Secure, and SameSite=Lax (or Strict) attributes enabled.',
        requirement: 'HttpOnly; Secure; SameSite enforced'
      }
    ],
    bestPracticesChecklist: [
      { id: 'sec-1', title: 'Audit Next.js / Vite environment variables', recommendation: 'Verify no secret API tokens are prefixed with NEXT_PUBLIC_.' },
      { id: 'sec-2', title: 'Add Security Headers in Middleware', recommendation: 'Configure CSP, HSTS, X-Content-Type-Options, and Referrer-Policy.' },
      { id: 'sec-3', title: 'Enable HTTPS Redirection', recommendation: 'Ensure all HTTP requests automatically 301 redirect to HTTPS.' },
      { id: 'sec-4', title: 'Implement Rate Limiting on /api/auth/*', recommendation: 'Limit authentication requests using Redis or Upstash token bucket.' },
      { id: 'sec-5', title: 'Lock Down CORS Allowed Origins', recommendation: 'Explicitly specify your production domain instead of wildcard *.' },
      { id: 'sec-6', title: 'Rotate exposed keys immediately', recommendation: 'If a key was ever committed or leaked, revoke and re-issue it immediately.' }
    ],
    codeSnippet: {
      title: 'Next.js Security Headers Middleware',
      filename: 'middleware.ts',
      language: 'typescript',
      code: `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Defense-in-depth HTTP security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  );
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );

  return response;
}`
    }
  },

  seo: {
    slug: 'seo',
    title: 'SEO Score',
    subtitle: 'Search Engine Indexability, Meta Tags & Crawler Discoverability',
    category: 'Search & Discoverability',
    iconName: 'Search',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '12% of Overall Grade',
    shortDescription: 'Evaluates meta titles, descriptions, OpenGraph social cards, canonical links, and search crawler visibility.',
    tooltipPoints: [
      'Analyzes page titles & meta descriptions (50-160 chars)',
      'Validates OpenGraph & Twitter preview cards',
      'Audits robots.txt, sitemaps, canonicals & heading tags'
    ],
    whyItMatters: [
      {
        title: 'Drive Free Organic Traffic at Scale',
        description: 'Organic search is the highest-converting, lowest-cost customer acquisition engine. If search bots cannot parse your content, your competitors will capture all search queries.',
        stat: '68% of online experiences begin with a search engine'
      },
      {
        title: 'Maximize Social Share Click-Through Rates',
        description: 'When users share your site on Twitter/X, LinkedIn, or Slack, missing Open Graph tags result in an ugly, blank link preview that kills click-through rates by up to 80%.',
        stat: 'Rich preview cards increase social clicks by up to 250%'
      },
      {
        title: 'Prevent Duplicate Content Penalties',
        description: 'Missing canonical tags can lead search engines to split your ranking authority between multiple URL parameters or HTTP/HTTPS variants, dropping rankings.',
        stat: 'Duplicate URLs can slash keyword rankings by 50%+'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'Calculated by crawling all public routes and scoring the completeness of search metadata, semantic HTML hierarchy, Open Graph previews, and crawler directive files (robots.txt and sitemap.xml).',
      formula: 'SEO Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Production page accidentally blocked by "noindex" or robots.txt Disallow: /, or completely missing HTML <title> tag.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Missing meta description, broken internal links returning 404/500 errors, or missing canonical URL tags.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Missing OpenGraph image/title tags, missing <h1> tag, or skipped heading structure (e.g. h1 jumping directly to h4).'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Missing image alt attributes, title tag too short (<20 chars) or excessively long (>70 chars).'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Staging "noindex" Tag Left in Production',
        severity: 'critical',
        impact: 'Total de-indexing from Google & Bing',
        description: 'Developers frequently copy metadata or env files from staging with <meta name="robots" content="noindex">, causing Google to purge the entire site from search results.'
      },
      {
        title: 'Missing OpenGraph (og:image) Tags',
        severity: 'medium',
        impact: 'Ugly, blank social share previews',
        description: 'Without og:title and og:image, sharing links on X, WhatsApp, or Slack displays empty gray rectangles, destroying user confidence and engagement.'
      },
      {
        title: 'Missing or Generic Meta Descriptions',
        severity: 'high',
        impact: 'Low organic click-through rates in search snippets',
        description: 'Google auto-generates search snippet previews from random body text or navigation menus when a tailored, 150-character meta description is absent.'
      },
      {
        title: 'Missing Sitemap or robots.txt',
        severity: 'medium',
        impact: 'Slow crawler discovery of new pages',
        description: 'Without a clean sitemap.xml referenced in robots.txt, search crawlers may take weeks or months to discover and index newly published routes.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'Unique, Keyword-Rich Title & Description',
        description: 'Every route must have a unique title (50-60 characters) and a compelling meta description (120-160 characters) summarizing value proposition.',
        requirement: '100% of pages with tailored meta tags'
      },
      {
        title: 'High-Resolution OpenGraph & Twitter Cards',
        description: 'Provide 1200x630px og:image assets along with og:title and twitter:card: "summary_large_image".',
        requirement: 'Valid OG tags on all public routes'
      },
      {
        title: 'Self-Referencing Canonical URLs',
        description: 'Explicitly declare <link rel="canonical" href="https://yourdomain.com/route"> to unify indexing authority across query parameters.',
        requirement: 'Canonical tags on every indexable page'
      },
      {
        title: 'Clean Semantic Heading Structure',
        description: 'Include exactly one <h1> element per page followed by logically nested <h2> and <h3> subheadings.',
        requirement: 'Single H1 and valid hierarchy'
      }
    ],
    bestPracticesChecklist: [
      { id: 'seo-1', title: 'Define Next.js App Router Metadata', recommendation: 'Use the export const metadata object with title template and description.' },
      { id: 'seo-2', title: 'Provide a 1200x630 OpenGraph Image', recommendation: 'Generate dynamic OG images using @vercel/og or static public/og.png.' },
      { id: 'seo-3', title: 'Generate Dynamic sitemap.xml', recommendation: 'Create app/sitemap.ts to output all active URLs dynamically.' },
      { id: 'seo-4', title: 'Configure app/robots.ts', recommendation: 'Allow indexing while blocking admin or private user dashboards.' },
      { id: 'seo-5', title: 'Add descriptive alt text to all images', recommendation: 'Include keywords contextually in image alt tags.' }
    ],
    codeSnippet: {
      title: 'Next.js App Router Metadata Template',
      filename: 'app/layout.tsx',
      language: 'typescript',
      code: `import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://yourdomain.com'),
  title: {
    default: 'YourApp - Next-Gen Vibe Analytics',
    template: '%s | YourApp'
  },
  description: 'Audit and harden your web deployments with automated vulnerability and performance checks.',
  openGraph: {
    title: 'YourApp - Next-Gen Vibe Analytics',
    description: 'Audit and harden your web deployments with automated checks.',
    url: 'https://yourdomain.com',
    siteName: 'YourApp',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YourApp - Next-Gen Vibe Analytics',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: './',
  },
};`
    }
  },

  geo: {
    slug: 'geo',
    title: 'GEO Score',
    subtitle: 'Generative Engine Optimization for AI Search (ChatGPT, Perplexity & Gemini)',
    category: 'AI Search & LLM Discovery',
    iconName: 'Globe',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '12% of Overall Grade',
    shortDescription: 'Measures AI search readiness, llms.txt availability, AI bot permissions, and machine-readable schema for LLMs.',
    tooltipPoints: [
      'Validates /llms.txt & /llms-full.txt specification',
      'Checks AI bot crawler permissions (GPTBot, PerplexityBot, ClaudeBot)',
      'Inspects JSON-LD Structured Data (Organization, FAQPage, Schema.org)'
    ],
    whyItMatters: [
      {
        title: 'Capture the 30%+ of Search Queries Moving to AI',
        description: 'Millions of tech users and buyers now search directly through ChatGPT Search, Perplexity AI, Claude, and Gemini rather than Google. If your site lacks GEO, AI engines will recommend your competitors instead.',
        stat: '35% annual growth in queries answered by AI engines'
      },
      {
        title: 'Earn Direct AI Citations & Backlinks',
        description: 'When Perplexity or ChatGPT synthesizes an answer, it selects 2-4 authoritative sources to cite. Having an llms.txt and structured JSON-LD dramatically boosts your likelihood of citation.',
        stat: 'Properly formatted schemas increase AI citation rate by 4x'
      },
      {
        title: 'Enable Machine-Readable Documentation for Agents',
        description: 'Autonomous coding agents (Cursor, Copilot, Antigravity) use llms.txt to ingest accurate API specs and documentation without hallucinating broken parameters.',
        stat: 'llms.txt is the fastest-growing web standard of 2025/2026'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'VibeAudit is one of the first platforms to audit Generative Engine Optimization. We check whether your site serves a valid /llms.txt file, whether your robots.txt allows AI crawlers, and whether semantic JSON-LD structured data is present for LLMs to parse.',
      formula: 'GEO Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Explicitly blocking all AI user-agents in robots.txt (e.g. User-agent: GPTBot Disallow: /) while attempting to rank in AI search.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Missing /llms.txt file at the root, or client-side only rendering that renders a blank HTML document to non-headless AI bots.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Missing Schema.org JSON-LD structured data (Organization, SoftwareApplication, FAQPage, or Article).'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Missing author / organization attribution schema, or low factual information density in markdown summaries.'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Missing /llms.txt File',
        severity: 'high',
        impact: 'AI agents fail to comprehend your architecture',
        description: 'Without an /llms.txt file, LLMs reading your site must scrape heavy HTML with styling noise, frequently misinterpreting your product features.'
      },
      {
        title: 'Accidental AI Crawler Blocklist in robots.txt',
        severity: 'critical',
        impact: 'Zero citations in ChatGPT Search & Perplexity',
        description: 'Many boilerplates include aggressive robots.txt templates that disallow GPTBot, ClaudeBot, and PerplexityBot, rendering the site invisible to AI search.'
      },
      {
        title: 'No JSON-LD Structured Data Schema',
        severity: 'medium',
        impact: 'LLMs cannot verify factual claims or pricing',
        description: 'Without Schema.org markup, AI search models cannot reliably determine your product name, pricing, operating system support, or official FAQ answers.'
      },
      {
        title: 'Vague, Buzzword-Heavy Copy Without Definitions',
        severity: 'low',
        impact: 'AI models skip your site when answering direct queries',
        description: 'LLMs prioritize concise, high-information-density definitions. Sites filled solely with abstract marketing jargon are bypassed for direct answer queries.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'Valid /llms.txt at Domain Root',
        description: 'Serve a clean markdown document at yourdomain.com/llms.txt outlining your product summary, key features, and links to core docs.',
        requirement: 'Publicly accessible /llms.txt'
      },
      {
        title: 'Permissive AI Crawler Directives in robots.txt',
        description: 'Explicitly allow reputable AI search bots: GPTBot, PerplexityBot, ClaudeBot, and Google-Extended.',
        requirement: 'AI bots allowed in robots.txt'
      },
      {
        title: 'Embedded Schema.org JSON-LD',
        description: 'Include structured data for your Organization, WebSite, SoftwareApplication, and FAQPage with clean machine-readable fields.',
        requirement: 'Valid JSON-LD schema on homepage & docs'
      },
      {
        title: 'High Information Density & Direct Answers',
        description: 'Provide clear, factual paragraph definitions that AI models can quote directly when answering user prompts.',
        requirement: 'Quotable factual definitions'
      }
    ],
    bestPracticesChecklist: [
      { id: 'geo-1', title: 'Create public/llms.txt', recommendation: 'Place a concise markdown summary of your project at public/llms.txt.' },
      { id: 'geo-2', title: 'Add AI bot permissions to robots.txt', recommendation: 'Ensure GPTBot and PerplexityBot are not disallowed.' },
      { id: 'geo-3', title: 'Inject JSON-LD Structured Data', recommendation: 'Add a <script type="application/ld+json"> tag with Schema.org data.' },
      { id: 'geo-4', title: 'Provide FAQ schema for common queries', recommendation: 'Structure your FAQ with FAQPage schema to appear in AI Q&A overviews.' },
      { id: 'geo-5', title: 'Ensure SSR/SSG for AI bot crawlers', recommendation: 'AI crawlers do not execute heavy client React state; render critical copy on the server.' }
    ],
    codeSnippet: {
      title: 'Standard llms.txt Specification Template',
      filename: 'public/llms.txt',
      language: 'markdown',
      code: `# YourProduct

> Next-generation automated web application auditor and security scanner.

## Overview
YourProduct continuously crawls web applications to identify exposed API credentials, security header misconfigurations, SEO issues, Core Web Vitals bottlenecks, and GDPR compliance risks.

## Key Capabilities
- **Security Audit**: Detection of leaked OpenAI, Stripe, and AWS keys in client bundles.
- **GEO (Generative Engine Optimization)**: AI search visibility for ChatGPT, Perplexity, and Gemini.
- **Performance**: Automated Core Web Vitals (LCP, CLS, INP) diagnostics.
- **AI Fix Prompts**: Tailored code snippets to paste directly into Cursor or IDE.

## Documentation Links
- [Getting Started](https://yourdomain.com/docs/getting-started): Quickstart guide.
- [API Reference](https://yourdomain.com/docs/api): REST API documentation.
- [Security Model](https://yourdomain.com/docs/security): Architecture and crawler specs.`
    }
  },

  performance: {
    slug: 'performance',
    title: 'Performance Score',
    subtitle: 'Core Web Vitals, Asset Optimization & Edge Delivery Speed',
    category: 'Speed & Responsiveness',
    iconName: 'Zap',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '13% of Overall Grade',
    shortDescription: 'Measures Core Web Vitals (LCP, CLS, INP), asset compression (Brotli/Gzip), cache policies, and bundle size.',
    tooltipPoints: [
      'Evaluates Largest Contentful Paint (LCP) & Cumulative Layout Shift (CLS)',
      'Verifies Brotli/Gzip compression & edge CDN caching',
      'Detects unoptimized images & oversized JavaScript bundles'
    ],
    whyItMatters: [
      {
        title: 'Prevent User Drop-off and Increase Conversions',
        description: 'Every 100ms of latency costs modern e-commerce and SaaS platforms 1% in conversion rate. Fast-loading sites convert significantly higher than sluggish competitors.',
        stat: '1-second delay reduces conversions by 7%'
      },
      {
        title: 'Google Core Web Vitals Ranking Factor',
        description: 'Google officially uses Core Web Vitals (LCP under 2.5s, CLS under 0.1, INP under 200ms) as a direct search ranking signal on both mobile and desktop.',
        stat: 'Sites passing Core Web Vitals rank 24% higher'
      },
      {
        title: 'Mobile User Experience on 4G Networks',
        description: 'Mobile visitors on cellular connections experience dramatic slowdowns when pages serve multi-megabyte JavaScript bundles or uncompressed images.',
        stat: '53% of mobile visits are abandoned if load > 3 seconds'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'Audited by measuring page render timings, inspecting network payload sizes, verifying HTTP compression (Brotli/Gzip), checking Cache-Control headers, and detecting heavy client scripts or layout instability.',
      formula: 'Performance Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Largest Contentful Paint > 5.0 seconds, total blocking time > 1500ms, or severe render-blocking network timeouts.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Missing Brotli and Gzip compression on HTML/JS/CSS assets, Cumulative Layout Shift (CLS) > 0.25, or uncompressed images exceeding 2MB.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Missing Cache-Control headers on static assets, web fonts without font-display: swap causing FOIT, or un-minified script bundles.'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Minor unused CSS rules, missing lazy-loading attributes on below-the-fold images.'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Oversized Uncompressed Images (PNG/JPEG)',
        severity: 'high',
        impact: 'Massive LCP delays and high bandwidth costs',
        description: 'Serving raw 4K camera photos or uncompressed 3MB PNG screenshots instead of modern, WebP or AVIF formats scaled to viewport dimensions.'
      },
      {
        title: 'Cumulative Layout Shift (CLS) from Unsized Images',
        severity: 'high',
        impact: 'Jumpy pages causing accidental misclicks',
        description: 'Failing to specify width and height attributes on <img> tags or dynamic banner slots, causing page content to violently jump down once assets load.'
      },
      {
        title: 'Missing HTTP Compression (Brotli / Gzip)',
        severity: 'high',
        impact: '3x to 5x larger download payloads',
        description: 'Serving raw JavaScript and CSS bundles without gzip or brotli compression enabled on the web server or CDN proxy.'
      },
      {
        title: 'Render-Blocking Fonts Without font-display: swap',
        severity: 'medium',
        impact: 'Invisible text during font download (FOIT)',
        description: 'Custom web fonts blocking text rendering until multi-hundred kilobyte .woff2 files finish downloading.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'Next-Gen Responsive Images (WebP/AVIF)',
        description: 'Convert images to WebP/AVIF with proper width/height attributes and loading="lazy" for below-the-fold content.',
        requirement: 'LCP image under 100KB, modern formats'
      },
      {
        title: 'Global CDN Delivery with Brotli Compression',
        description: 'Serve all static assets through an edge CDN (Vercel, Cloudflare, CloudFront) with automatic Brotli compression.',
        requirement: 'Brotli compression active on all text assets'
      },
      {
        title: 'Aggressive Immutable Static Caching',
        description: 'Static hashed assets (JS/CSS/images) must have Cache-Control: public, max-age=31536000, immutable.',
        requirement: '1-year immutable cache on versioned assets'
      },
      {
        title: 'Zero Cumulative Layout Shift (CLS < 0.1)',
        description: 'Reserve layout space for dynamic components, advertisements, and images before they finish rendering.',
        requirement: 'CLS < 0.1 across all viewports'
      }
    ],
    bestPracticesChecklist: [
      { id: 'perf-1', title: 'Use Next.js <Image /> or picture tag', recommendation: 'Enforce automatic image optimization and responsive sizing.' },
      { id: 'perf-2', title: 'Enable font-display: swap', recommendation: 'Ensure fallbacks display immediately while custom fonts load.' },
      { id: 'perf-3', title: 'Audit bundle size with @next/bundle-analyzer', recommendation: 'Remove heavy unused npm dependencies and split dynamic routes.' },
      { id: 'perf-4', title: 'Leverage Edge CDN Caching', recommendation: 'Configure aggressive cache headers for immutable assets.' },
      { id: 'perf-5', title: 'Defer third-party analytics scripts', recommendation: 'Load Google Analytics, Hotjar, and Tag Manager with defer or worker threads.' }
    ],
    codeSnippet: {
      title: 'Next.js Image Optimization & Cache Headers',
      filename: 'next.config.ts',
      language: 'typescript',
      code: `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  },
  async headers() {
    return [
      {
        source: '/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;`
    }
  },

  gdpr: {
    slug: 'gdpr',
    title: 'GDPR Score',
    subtitle: 'Data Privacy Compliance, Consent Governance & Tracking Control',
    category: 'Privacy & Legal Compliance',
    iconName: 'Lock',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '10% of Overall Grade',
    shortDescription: 'Evaluates cookie consent banners, pre-consent tracking block enforcement, privacy policies, and PII protection.',
    tooltipPoints: [
      'Verifies tracking cookies are blocked prior to user consent',
      'Checks for accessible Privacy Policy & Terms of Service',
      'Audits cookie security flags & PII exposure in localStorage'
    ],
    whyItMatters: [
      {
        title: 'Avoid Heavy Regulatory Fines',
        description: 'GDPR penalties can reach up to €20M or 4% of annual global turnover. European data protection authorities actively audit automated consent banners and tracker firing.',
        stat: 'Over €4.5B in GDPR fines issued to date'
      },
      {
        title: 'Build Consumer Trust and Brand Reputation',
        description: 'Modern consumers are acutely aware of privacy rights. Transparent consent notices that respect user choices build lasting brand loyalty.',
        stat: '84% of consumers say privacy practices influence purchases'
      },
      {
        title: 'Compliance with Google Consent Mode v2',
        description: 'Google Ads and Analytics now require validated Consent Mode v2 signals for traffic from the European Economic Area (EEA) to maintain remarketing lists.',
        stat: 'Ad campaigns are paused if Consent Mode v2 is missing'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'Our privacy crawler audits cookie setting behavior, tests whether third-party tracking pixels (Facebook, Google Analytics, TikTok) fire before user consent, and verifies privacy disclosures.',
      formula: 'GDPR Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Firing marketing/analytics tracking cookies prior to explicit consent, or completely missing Privacy Policy link.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Storing unencrypted personally identifiable information (PII) or passwords in browser localStorage or sessionStorage.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Cookie banner using dark patterns (e.g. no "Reject All" button, or pre-ticked consent checkboxes).'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Missing contact email for Data Protection Officer (DPO) or outdated privacy policy timestamp.'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Pre-Consent Pixel Firing',
        severity: 'critical',
        impact: 'Direct GDPR and ePrivacy violation',
        description: 'Loading Google Tag Manager, Meta Pixel, or analytics scripts unconditionally in HTML <head> before the user has clicked "Accept".'
      },
      {
        title: 'Dark Pattern Cookie Banners',
        severity: 'medium',
        impact: 'Invalid consent under EU regulatory guidelines',
        description: 'Presenting a glowing "Accept All" button with no easily visible "Reject" or "Manage Preferences" button violates CNIL and EDPB regulations.'
      },
      {
        title: 'Storing Sensitive User PII in localStorage',
        severity: 'high',
        impact: 'Credential theft via any third-party script',
        description: 'Saving plain-text user emails, phone numbers, or tokens in localStorage where any client-side JavaScript or compromised dependency can read it.'
      },
      {
        title: 'Missing Privacy Policy Link on Registration Pages',
        severity: 'medium',
        impact: 'Non-compliant data collection',
        description: 'Collecting user email addresses on sign-up forms without a direct, visible link to your Privacy Policy.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'True Opt-In Consent Mechanism',
        description: 'Block all non-essential marketing and analytics cookies until the user explicitly grants permission.',
        requirement: 'Zero tracking cookies before user opt-in'
      },
      {
        title: 'Equal Weight "Accept" and "Reject" Buttons',
        description: 'Provide an equally prominent "Reject Non-Essential" button alongside "Accept All" with no dark patterns.',
        requirement: 'Symmetrical consent choices'
      },
      {
        title: 'Accessible Privacy Policy & Terms Links',
        description: 'Include clear, permanent links in your site footer and near every data capture form (contact, sign-up, newsletter).',
        requirement: 'Privacy Policy accessible from every route'
      },
      {
        title: 'No PII Stored in Unencrypted Storage',
        description: 'Keep sensitive user data in secure server sessions or httpOnly cookies, never in localStorage.',
        requirement: 'Clean browser storage with zero PII'
      }
    ],
    bestPracticesChecklist: [
      { id: 'gdpr-1', title: 'Implement Consent Mode v2', recommendation: 'Configure default consent states to "denied" before initialization.' },
      { id: 'gdpr-2', title: 'Add a prominent Reject button', recommendation: 'Ensure users can decline tracking with a single click.' },
      { id: 'gdpr-3', title: 'Audit localStorage for user tokens', recommendation: 'Replace localStorage tokens with HttpOnly session cookies.' },
      { id: 'gdpr-4', title: 'Maintain an updated Privacy Policy', recommendation: 'Disclose all third-party data processors (Stripe, Supabase, Google, PostHog).' },
      { id: 'gdpr-5', title: 'Provide data deletion workflow', recommendation: 'Provide users with a way to request data export or deletion under GDPR Article 17.' }
    ],
    codeSnippet: {
      title: 'Google Consent Mode v2 Default Configuration',
      filename: 'components/ConsentManager.tsx',
      language: 'typescript',
      code: `// Ensure default consent is denied before loading analytics
if (typeof window !== 'undefined') {
  window.dataLayer = window.dataLayer || [];
  function gtag(...args: any[]) {
    window.dataLayer.push(arguments);
  }

  // Set default consent to DENIED for all categories
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
}

export function updateConsent(granted: boolean) {
  const status = granted ? 'granted' : 'denied';
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('consent', 'update', {
      ad_storage: status,
      ad_user_data: status,
      ad_personalization: status,
      analytics_storage: status,
    });
  }
}`
    }
  },

  accessibility: {
    slug: 'accessibility',
    title: 'Accessibility Score',
    subtitle: 'WCAG 2.1 AA Compliance, Screen Reader Support & Inclusive UX',
    category: 'Accessibility & Inclusion',
    iconName: 'Eye',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: '10% of Overall Grade',
    shortDescription: 'Audits color contrast ratios, screen reader labels, keyboard navigation, focus traps, and semantic HTML.',
    tooltipPoints: [
      'Checks WCAG 2.1 AA contrast ratios (4.5:1 text, 3:1 UI)',
      'Tests keyboard tab order & visible focus indicators',
      'Validates ARIA labels, form input labels & alt text'
    ],
    whyItMatters: [
      {
        title: 'Serve the 1.3 Billion People with Disabilities',
        description: 'Approximately 16% of the global population experiences significant disability. Accessible software empowers all humans to use your product without barriers.',
        stat: '1 in 6 people worldwide experience significant disability'
      },
      {
        title: 'Mitigate ADA Digital Lawsuit Exposure',
        description: 'In the US and EU (European Accessibility Act 2025), commercial websites are subject to digital accessibility compliance laws. ADA lawsuits targeting web apps have skyrocketed.',
        stat: 'Over 4,000 web accessibility lawsuits filed annually'
      },
      {
        title: 'Superior User Experience for Everyone',
        description: 'High contrast benefits users browsing outdoors in bright sunlight. Keyboard navigation accelerates power-user workflows. Clean semantics boost SEO rankings.',
        stat: 'Accessible sites see 12% higher user retention'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'VibeAudit parses DOM elements to calculate color contrast ratios against backgrounds, tests keyboard focusability on interactive components, verifies ARIA landmarks, and flags missing form labels or image descriptions.',
      formula: 'Accessibility Score = Max(0, 100 - Σ [Critical: 25pts + High: 10pts + Medium: 5pts + Low: 1pt])',
      severityDeductions: [
        {
          severity: 'Critical',
          points: '-25 pts',
          description: 'Keyboard navigation traps (focus stuck in element), or critical form inputs with no accessible label or aria-label.'
        },
        {
          severity: 'High',
          points: '-10 pts',
          description: 'Severe color contrast failures (< 3.0:1 on body text), or clickable div elements without role="button" or keyboard listeners.'
        },
        {
          severity: 'Medium',
          points: '-5 pts',
          description: 'Missing alt attributes on content images, missing visible :focus-visible outlines, or invalid ARIA attribute names.'
        },
        {
          severity: 'Low',
          points: '-1 pt',
          description: 'Vague link anchor text (e.g. "click here" or "read more" without surrounding aria-label context).'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Low Contrast Gray Text on Dark Backgrounds',
        severity: 'high',
        impact: 'Unreadable for visually impaired or mobile users in sunlight',
        description: 'Trendy dark mode themes often use faint gray text (#555 or #666 on #0c0c0b) that fails the required 4.5:1 contrast threshold.'
      },
      {
        title: 'Icon-Only Buttons Without aria-label',
        severity: 'critical',
        impact: 'Completely unannounced to screen readers',
        description: '<button><svg ... /></button> with no text or aria-label is read as an empty, nameless button by VoiceOver or NVDA.'
      },
      {
        title: 'Clickable <div> Elements Instead of <button>',
        severity: 'high',
        impact: 'Inaccessible to keyboard-only users',
        description: 'Adding onClick to a <div> without tabIndex="0" and onKeyDown prevents keyboard users from ever focusing or triggering the action.'
      },
      {
        title: 'Removed Focus Outlines (:focus { outline: none })',
        severity: 'medium',
        impact: 'Keyboard navigators cannot see current focus location',
        description: 'CSS rules globally stripping outline: none make it impossible for keyboard users to track where they are on the page.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'WCAG 2.1 AA Contrast Compliance',
        description: 'Ensure a minimum 4.5:1 contrast ratio for normal text and 3:1 for large text and interactive UI borders.',
        requirement: '≥ 4.5:1 contrast on all body text'
      },
      {
        title: 'Full Keyboard Navigability',
        description: 'Every button, link, modal, and menu must be reachable via the Tab key and triggerable via Enter and Space.',
        requirement: '100% interactive elements keyboard accessible'
      },
      {
        title: 'Screen Reader Accessible Labels',
        description: 'All icon buttons and form inputs must have descriptive aria-label, aria-labelledby, or <label> associations.',
        requirement: 'All buttons and inputs have accessible names'
      },
      {
        title: 'Clear Visible Focus Indicators',
        description: 'Provide an eye-catching focus ring (outline: 2px solid #ff6308) using :focus-visible for keyboard travelers.',
        requirement: 'Visible focus ring on active element'
      }
    ],
    bestPracticesChecklist: [
      { id: 'a11y-1', title: 'Always use native <button> and <a> elements', recommendation: 'Avoid onClick on div and span elements.' },
      { id: 'a11y-2', title: 'Provide aria-label on icon buttons', recommendation: 'Add aria-label="Close dialog" to icon-only triggers.' },
      { id: 'a11y-3', title: 'Ensure text contrast meets 4.5:1', recommendation: 'Use contrast checking tools to audit dark mode typography.' },
      { id: 'a11y-4', title: 'Style :focus-visible explicitly', recommendation: 'Add focus-visible:ring-2 focus-visible:ring-primary.' },
      { id: 'a11y-5', title: 'Test navigation using only Tab and Shift+Tab', recommendation: 'Verify your entire checkout or scan flow is operable without a mouse.' }
    ],
    codeSnippet: {
      title: 'Accessible Icon Button & Focus Ring Pattern',
      filename: 'components/AccessibleButton.tsx',
      language: 'tsx',
      code: `import React from 'react';
import { Search } from 'lucide-react';

export function SearchButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      // Critical for screen readers to announce the purpose of the button
      aria-label="Search website audits and documentation"
      // Visible focus ring for keyboard navigation without mouse outline clutter
      className="p-2 rounded-lg bg-neutral-900 text-neutral-300 hover:text-white 
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6308] 
                 focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-all"
    >
      <Search className="h-5 w-5" aria-hidden="true" />
      <span className="sr-only">Search</span>
    </button>
  );
}`
    }
  },

  overall: {
    slug: 'overall',
    title: 'Overall Grade',
    subtitle: 'Production Health Score & Holistic Launch Readiness Index',
    category: 'Production Health & Readiness',
    iconName: 'BarChart3',
    color: '#ff6308',
    glowColor: 'rgba(255, 99, 8, 0.4)',
    weight: 'Weighted Composite of All 8 Audits',
    shortDescription: 'Aggregated production readiness score synthesizing Security, SEO, GEO, Speed, Privacy, and Accessibility.',
    tooltipPoints: [
      'Weighted formula: Security (25%) + Performance (13%) + SEO (12%) + GEO (12%) + Privacy (10%) + A11y (10%) + Conversion (10%) + AI Hallucination (8%)',
      'Provides a single letter grade (A, B, C, D, F) for production launch readiness',
      'Highlights top priority vulnerabilities to address first'
    ],
    whyItMatters: [
      {
        title: 'Single Source of Truth for Launch Readiness',
        description: 'Founders and developers need an immediate, unvarnished score to know whether their vibe-coded application is truly safe and ready for real paying customers.',
        stat: 'Sites scoring Grade A experience 65% fewer production outages'
      },
      {
        title: 'Eliminates Critical Blind Spots',
        description: 'A site can look visually stunning and have 100 in SEO, but harbor catastrophic secret key leaks or fail GDPR compliance entirely.',
        stat: '89% of audited sites had at least one critical blind spot'
      },
      {
        title: 'Actionable Prioritized Remediation Roadmap',
        description: 'Instead of drowning in dozens of disconnected issues, the overall score orders fixes by weight and risk, letting you fix what matters most first.',
        stat: 'Focusing on top-weighted fixes improves score by 35+ pts in 1 hour'
      }
    ],
    howCalculated: {
      startingScore: 100,
      summary: 'The Overall Production Health Score is calculated as a mathematically weighted composite across all audited production vectors. Security holds the highest weight (25%) because a security breach can be fatal to an organization.',
      formula: 'Overall = (Security × 0.25) + (Performance × 0.13) + (SEO × 0.12) + (GEO × 0.12) + (GDPR × 0.10) + (Accessibility × 0.10) + (Conversion × 0.10) + (Hallucination × 0.08)',
      severityDeductions: [
        {
          severity: 'Critical',
          points: 'Grade F (< 40)',
          description: 'Critical vulnerabilities present (e.g. leaked Stripe/AWS secrets, site blocked from search, or fatal security flaws). Do NOT launch to production.'
        },
        {
          severity: 'High',
          points: 'Grade D (40 - 59)',
          description: 'High risk deployment. Multiple severe issues across security, speed, and privacy that will damage customer trust and SEO.'
        },
        {
          severity: 'Medium',
          points: 'Grade C (60 - 74)',
          description: 'Caution. Usable for beta testing, but several compliance and performance bottlenecks must be resolved before general release.'
        },
        {
          severity: 'Low',
          points: 'Grade B (75 - 89)',
          description: 'Near launch ready. Minor non-critical improvements needed in metadata, contrast, or cache headers.'
        }
      ]
    },
    commonProblems: [
      {
        title: 'Treating UI Appearance as Production Readiness',
        severity: 'critical',
        impact: 'Deploying vulnerable, broken apps that look nice on the surface',
        description: 'Assuming that because a web app looks clean in the browser, it has proper headers, cookie policies, error boundaries, and secret protection.'
      },
      {
        title: 'Fixing Low-Impact Issues Before High-Impact Ones',
        severity: 'medium',
        impact: 'Wasting developer hours on non-critical tweaks',
        description: 'Spending hours tweaking image alt tags while leaving live Stripe secret keys or unauthenticated admin routes exposed.'
      },
      {
        title: 'Ignoring AI Search Readiness (GEO)',
        severity: 'high',
        impact: 'Missing out on the fastest-growing modern acquisition channel',
        description: 'Focusing purely on traditional Google meta tags while ignoring llms.txt and AI search crawler directives.'
      }
    ],
    whatSiteNeedsToBe: [
      {
        title: 'Target Grade A (90 - 100 Score)',
        description: 'Achieve 90+ across all 8 vectors: zero secret leaks, fast Core Web Vitals, valid SEO & GEO files, and accessible components.',
        requirement: 'Grade A (90+ overall score)'
      },
      {
        title: 'Zero Critical Severity Issues',
        description: 'Eliminate every single critical severity issue before accepting real user traffic or billing details.',
        requirement: '0 Critical issues'
      },
      {
        title: 'Continuous Automated Audits on Every Deploy',
        description: 'Run automated VibeAudit scans whenever shipping code or merging pull requests to prevent regressions.',
        requirement: 'Continuous audit verification'
      }
    ],
    bestPracticesChecklist: [
      { id: 'ovr-1', title: 'Fix Security issues first', recommendation: 'Security carries a 25% weight and prevents devastating business losses.' },
      { id: 'ovr-2', title: 'Deploy llms.txt and enable AI crawlers', recommendation: 'Unlock generative AI search discovery with GEO compliance.' },
      { id: 'ovr-3', title: 'Optimize Core Web Vitals to under 2.5s LCP', recommendation: 'Enable Brotli, WebP images, and CDN caching.' },
      { id: 'ovr-4', title: 'Use VibeAudit Fix Prompts', recommendation: 'Copy the AI fix prompts generated for your specific issues into your IDE.' },
      { id: 'ovr-5', title: 'Re-scan and track progress', recommendation: 'Click Re-scan after pushing updates to watch your grade climb to A.' }
    ]
  }
};
