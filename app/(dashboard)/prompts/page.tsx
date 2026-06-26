'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Search, Zap, Accessibility, TrendingUp, Users,
  Copy, Check, ExternalLink, ArrowLeft, Filter, BookOpen
} from 'lucide-react';

interface PromptTemplate {
  id: string;
  category: string;
  categoryColor: string;
  topic: string;
  description: string;
  prompt: string;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const PROMPT_LIBRARY: PromptTemplate[] = [
  // ── Security ──────────────────────────────────────────────────────────────
  {
    id: 'sec-csp',
    category: 'Security',
    categoryColor: '#f43f5e',
    topic: 'Content Security Policy',
    description: 'Add a strict CSP header to prevent XSS attacks in Next.js',
    prompt: `You are a security engineer. Add a Content-Security-Policy header to this Next.js application that:
- Allows scripts only from 'self' and trusted CDN domains
- Blocks all inline scripts and eval() usage
- Restricts style sources to 'self'
- Reports violations to /api/csp-report

Update next.config.js headers() function. Do not modify any existing styles or functionality.`,
    tags: ['xss', 'headers', 'nextjs', 'csp'],
    difficulty: 'intermediate',
  },
  {
    id: 'sec-env',
    category: 'Security',
    categoryColor: '#f43f5e',
    topic: 'Exposed Environment Variables',
    description: 'Move leaked API keys from client bundle to server-only environment',
    prompt: `You are a security engineer. I have API keys and secrets exposed in the client-side JavaScript bundle. 
Fix this by:
1. Moving all sensitive keys (Supabase, Stripe, OpenAI, Firebase) to server-only .env files
2. Creating server-side API route wrappers (/api/...) for any client calls that need these keys
3. Removing all NEXT_PUBLIC_ prefixes from sensitive variables
4. Adding a .env.example file documenting required variables (without values)

Do not break any existing functionality. Preserve all TypeScript types.`,
    tags: ['env', 'secrets', 'security', 'api-keys'],
    difficulty: 'intermediate',
  },
  {
    id: 'sec-jwt',
    category: 'Security',
    categoryColor: '#f43f5e',
    topic: 'JWT in localStorage → httpOnly Cookie',
    description: 'Move JWT tokens from insecure localStorage to httpOnly cookies',
    prompt: `You are a security engineer. The application is storing JWT tokens in localStorage, which is vulnerable to XSS.

Migrate to httpOnly cookies:
1. Update the login API route to set a httpOnly, Secure, SameSite=Lax cookie
2. Remove all localStorage.setItem/getItem calls for auth tokens
3. Update middleware to read auth from cookie instead of Authorization header
4. Add a /api/auth/refresh endpoint to silently refresh expired tokens
5. Update logout to clear the cookie server-side

Keep all existing auth logic intact. Do not change the UI.`,
    tags: ['jwt', 'cookies', 'auth', 'xss'],
    difficulty: 'advanced',
  },
  {
    id: 'sec-rate-limit',
    category: 'Security',
    categoryColor: '#f43f5e',
    topic: 'API Rate Limiting',
    description: 'Add rate limiting to API routes to prevent abuse',
    prompt: `You are a backend security engineer. Add rate limiting to the API routes in this Next.js application:
1. Implement a sliding window rate limiter using Upstash Redis (or in-memory for dev)
2. Apply limits: 10 requests/minute for auth routes, 60 requests/minute for standard API
3. Return proper 429 Too Many Requests responses with Retry-After header
4. Add IP-based and user-based limiting for authenticated routes
5. Whitelist trusted internal routes

Do not use any paid services beyond what's already in the project.`,
    tags: ['rate-limit', 'api', 'security', 'redis'],
    difficulty: 'advanced',
  },

  // ── SEO & GEO ─────────────────────────────────────────────────────────────
  {
    id: 'seo-meta',
    category: 'SEO & GEO',
    categoryColor: '#ff6308',
    topic: 'Meta Tags & Open Graph',
    description: 'Add comprehensive SEO meta tags and social sharing previews',
    prompt: `You are a senior SEO engineer. Update the page metadata in this Next.js application:
1. Add unique <title> tags per page (50–60 characters, include brand name)
2. Add meta descriptions (150–160 characters, include primary keyword)
3. Add Open Graph tags: og:title, og:description, og:image (1200×630px), og:url, og:type
4. Add Twitter card tags: twitter:card="summary_large_image", twitter:title, twitter:description, twitter:image
5. Add canonical URLs to all pages
6. Ensure robots meta allows indexing on public pages

Use Next.js Metadata API (not <Head> tags). Preserve all existing TypeScript types.`,
    tags: ['seo', 'og', 'twitter-card', 'nextjs', 'metadata'],
    difficulty: 'beginner',
  },
  {
    id: 'seo-jsonld',
    category: 'SEO & GEO',
    categoryColor: '#ff6308',
    topic: 'JSON-LD Structured Data',
    description: 'Add schema.org structured data for AI search engines',
    prompt: `You are an SEO specialist focused on AI search readiness. Add JSON-LD structured data to these pages:
1. Add Organization schema to the homepage with name, logo, url, contactPoint
2. Add FAQPage schema to any FAQ section (helps ChatGPT, Gemini cite your answers)
3. Add SoftwareApplication or Product schema to the product/pricing page
4. Add BreadcrumbList schema to all inner pages
5. Add Article schema to blog posts

Inject scripts using Next.js script tag with type="application/ld+json". 
Validate output against schema.org specs. Do not modify visual design.`,
    tags: ['json-ld', 'schema', 'structured-data', 'geo', 'ai-search'],
    difficulty: 'intermediate',
  },
  {
    id: 'seo-llmstxt',
    category: 'SEO & GEO',
    categoryColor: '#ff6308',
    topic: 'llms.txt — AI Crawler Guidance',
    description: 'Create llms.txt to help AI engines understand your site',
    prompt: `You are an AI search optimization specialist. Create an llms.txt file for this website that:
1. Lists the most important pages (homepage, pricing, docs, blog, about) with descriptions
2. Explains the product's purpose in 2–3 sentences for AI agents
3. Notes which pages contain actionable content vs. marketing copy
4. Includes a sitemap reference
5. Lists allowed AI crawlers in robots.txt (GPTBot, ClaudeBot, Google-Extended, Bingbot)

Place llms.txt at the site root. Update robots.txt to explicitly allow AI crawlers.
Reference: https://llmstxt.org`,
    tags: ['llms-txt', 'robots-txt', 'geo', 'ai-crawlers', 'chatgpt'],
    difficulty: 'beginner',
  },

  // ── Performance ───────────────────────────────────────────────────────────
  {
    id: 'perf-images',
    category: 'Performance',
    categoryColor: '#f59e0b',
    topic: 'Image Optimization',
    description: 'Convert all images to WebP and add lazy loading',
    prompt: `You are a performance optimization engineer. Optimize all images in this Next.js application:
1. Replace all <img> tags with Next.js <Image /> component
2. Add width and height attributes to prevent layout shift (CLS)
3. Add loading="lazy" to below-fold images, loading="eager" + priority to LCP hero image
4. Convert any static images to WebP format (or use Next.js automatic optimization)
5. Add appropriate sizes prop for responsive images
6. Fix any images missing alt text (describe the image content)

Do not change the visual appearance of any images.`,
    tags: ['images', 'webp', 'nextjs', 'lcp', 'cls'],
    difficulty: 'beginner',
  },
  {
    id: 'perf-bundle',
    category: 'Performance',
    categoryColor: '#f59e0b',
    topic: 'Bundle Size Reduction',
    description: 'Reduce JavaScript bundle size with code splitting and tree shaking',
    prompt: `You are a frontend performance engineer. Reduce the JavaScript bundle size:
1. Use dynamic import() for heavy components (modals, charts, rich text editors)
2. Replace moment.js with date-fns or dayjs (saves ~70KB)
3. Import only used icons from lucide-react (not the entire library)
4. Add @next/bundle-analyzer and identify the 3 largest dependencies
5. Enable SWC minification in next.config.js if not already active
6. Move any server-only libraries out of client components

Report: list what was changed and estimated savings per change.`,
    tags: ['bundle', 'code-splitting', 'tree-shaking', 'performance'],
    difficulty: 'intermediate',
  },

  // ── Accessibility ─────────────────────────────────────────────────────────
  {
    id: 'a11y-aria',
    category: 'Accessibility',
    categoryColor: '#10b981',
    topic: 'ARIA Labels & Keyboard Navigation',
    description: 'Fix missing ARIA labels and broken keyboard navigation',
    prompt: `You are an accessibility engineer targeting WCAG 2.1 AA compliance. Fix these issues:
1. Add aria-label to all icon-only buttons (no visible text)
2. Add aria-label or aria-labelledby to all form inputs without visible labels
3. Ensure all interactive elements are reachable via Tab key in logical order
4. Add visible focus rings to all focusable elements (outline: 2px solid)
5. Add role="alert" to error messages so screen readers announce them
6. Ensure modal dialogs trap focus and restore it on close
7. Add skip navigation link at top of page

Do not change the visual design beyond adding focus rings.`,
    tags: ['aria', 'a11y', 'wcag', 'keyboard', 'screen-reader'],
    difficulty: 'intermediate',
  },
  {
    id: 'a11y-contrast',
    category: 'Accessibility',
    categoryColor: '#10b981',
    topic: 'Color Contrast',
    description: 'Fix text contrast ratios to meet WCAG 4.5:1 minimum',
    prompt: `You are an accessibility engineer. Fix color contrast issues in this application:
1. Check all text-[color] Tailwind classes against their backgrounds
2. Normal text must have contrast ratio ≥ 4.5:1
3. Large text (18px+ or 14px+ bold) must have contrast ratio ≥ 3:1
4. UI components (buttons, inputs) must have contrast ratio ≥ 3:1
5. Do not use pure gray on white backgrounds (minimum: #767676 on white)
6. Update CSS variables / Tailwind config to fix global theme colors

List each change with old color, new color, and resulting contrast ratio.`,
    tags: ['contrast', 'wcag', 'a11y', 'colors'],
    difficulty: 'beginner',
  },

  // ── UX & Conversion ───────────────────────────────────────────────────────
  {
    id: 'conv-cta',
    category: 'Conversion',
    categoryColor: '#8b5cf6',
    topic: 'CTA Optimization',
    description: 'Improve call-to-action prominence and messaging',
    prompt: `You are a conversion rate optimization (CRO) specialist. Improve the CTAs on this landing page:
1. Ensure there is exactly ONE primary CTA above the fold with an action verb ("Start Free Trial", not "Learn More")
2. Make the primary CTA button visually dominant (larger, brand color, sufficient padding)
3. Add urgency or value near the CTA ("Free 14-day trial", "No credit card required")
4. Remove or downgrade any competing secondary CTAs in the hero section
5. Add a CTA in the middle of long pages (don't make users scroll back to top)
6. Test button copy: replace vague text with specific outcomes ("Get Your Free Audit" not "Submit")

Preserve all existing functionality. Only change copy and visual prominence.`,
    tags: ['cta', 'conversion', 'landing-page', 'copy'],
    difficulty: 'beginner',
  },
  {
    id: 'conv-trust',
    category: 'Conversion',
    categoryColor: '#8b5cf6',
    topic: 'Trust Signals',
    description: 'Add social proof, testimonials, and trust badges',
    prompt: `You are a conversion rate optimization specialist. Add trust signals to this landing page:
1. Add a testimonials section with 3 real customer quotes (include name, title, company, photo)
2. Add social proof numbers near the hero ("10,000+ sites audited", "4.9/5 rating")
3. Add company logo strip for recognizable clients or press mentions
4. Add an SSL/security badge near any form or checkout
5. Add a money-back guarantee or free trial callout near pricing
6. Add a FAQ section addressing common objections

Create placeholder content with [PLACEHOLDER] markers for real data to be filled in.`,
    tags: ['social-proof', 'testimonials', 'trust', 'landing-page'],
    difficulty: 'beginner',
  },

  // ── Deployment ────────────────────────────────────────────────────────────
  {
    id: 'deploy-headers',
    category: 'Deployment',
    categoryColor: '#38bdf8',
    topic: 'Security Headers',
    description: 'Add all production security headers to Next.js config',
    prompt: `You are a DevSecOps engineer. Add comprehensive security headers to this Next.js application via next.config.js:
1. Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
2. X-Content-Type-Options: nosniff
3. X-Frame-Options: DENY (or SAMEORIGIN if iframes are needed)
4. Referrer-Policy: strict-origin-when-cross-origin
5. Permissions-Policy: disable unused features (camera, microphone, geolocation)
6. Content-Security-Policy: appropriate for this app's dependencies

Use the headers() async function in next.config.js. Apply to all routes matching '/(.*)'`,
    tags: ['headers', 'hsts', 'csp', 'security', 'nextjs'],
    difficulty: 'intermediate',
  },
  {
    id: 'deploy-errors',
    category: 'Deployment',
    categoryColor: '#38bdf8',
    topic: 'Error Boundaries & 404/500 Pages',
    description: 'Add proper error handling for production resilience',
    prompt: `You are a production reliability engineer. Add proper error handling to this Next.js application:
1. Create a custom app/not-found.tsx page (404) matching the site's design
2. Create a custom app/error.tsx global error boundary for 500 errors
3. Add React error boundaries around key UI sections (dashboard, forms)
4. Ensure all async operations have try/catch with user-friendly error messages
5. Add a "Something went wrong" fallback UI with a retry button
6. Log errors to console in development, suppress in production

Keep error pages on-brand. Do not change any existing successful flows.`,
    tags: ['error-handling', '404', '500', 'error-boundary', 'production'],
    difficulty: 'intermediate',
  },
];

const CATEGORIES = ['All', 'Security', 'SEO & GEO', 'Performance', 'Accessibility', 'Conversion', 'Deployment'];

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
  intermediate: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
  advanced: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
};

function PromptCard({ template }: { template: PromptTemplate }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(template.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cursorUrl = `cursor://file?prompt=${encodeURIComponent(template.prompt)}`;
  const claudeUrl = `https://claude.ai/new?q=${encodeURIComponent(template.prompt)}`;

  return (
    <div className="border border-[#1f2228] bg-[#0c0c0b] flex flex-col hover:border-[#ff6308]/30 transition-all duration-300 group">
      {/* Header */}
      <div className="p-5 flex flex-col gap-3 border-b border-[#1f2228]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="font-mono text-[9px] tracking-[1.2px] uppercase font-bold px-2 py-0.5 rounded-full"
                style={{ color: template.categoryColor, backgroundColor: `${template.categoryColor}15`, border: `1px solid ${template.categoryColor}30` }}
              >
                {template.category}
              </span>
              <span className={`font-mono text-[9px] tracking-[1px] uppercase px-2 py-0.5 rounded-full border ${DIFFICULTY_COLORS[template.difficulty]}`}>
                {template.difficulty}
              </span>
            </div>
            <h3 className="text-white font-sans text-sm font-semibold tracking-[-0.01em]">{template.topic}</h3>
            <p className="text-[#7d8187] text-xs leading-relaxed mt-1">{template.description}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {template.tags.map(tag => (
            <span key={tag} className="font-mono text-[9px] text-[#474747] border border-[#1f2228] px-1.5 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Prompt preview */}
      <div className="p-4 flex-1 bg-black/20">
        <pre className="font-mono text-[10px] text-[#7d8187] leading-relaxed whitespace-pre-wrap line-clamp-5 group-hover:line-clamp-none transition-all">
          {template.prompt}
        </pre>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-[#1f2228] flex items-center gap-2 flex-wrap">
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase px-3 py-2 rounded-full border transition-all ${
            copied
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-[#1f2228] text-[#7d8187] hover:border-white hover:text-white'
          }`}
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied!' : 'Copy Prompt'}
        </button>

        <a
          href={claudeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase px-3 py-2 rounded-full border border-[#1f2228] text-[#7d8187] hover:border-[#ff6308]/50 hover:text-[#ff6308] transition-all"
        >
          <ExternalLink className="h-3 w-3" />
          Open in Claude
        </a>

        <a
          href={`https://chat.openai.com/?q=${encodeURIComponent(template.prompt)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase px-3 py-2 rounded-full border border-[#1f2228] text-[#7d8187] hover:border-white hover:text-white transition-all"
        >
          <ExternalLink className="h-3 w-3" />
          Open in ChatGPT
        </a>
      </div>
    </div>
  );
}

export default function PromptLibraryPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return PROMPT_LIBRARY.filter(p => {
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const query = searchQuery.toLowerCase();
      const matchesSearch = !query || 
        p.topic.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query) ||
        p.tags.some(t => t.includes(query)) ||
        p.prompt.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto px-4 md:px-0">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 font-mono text-[10px] tracking-[1.4px] text-[#7d8187] hover:text-white uppercase transition mb-2 w-fit"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-[#ff6308]/10 border border-[#ff6308]/20 flex items-center justify-center shrink-0">
            <BookOpen className="h-5 w-5 text-[#ff6308]" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Production Fix Templates</span>
            </div>
            <h1 className="font-sans font-normal text-white text-xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
              Prompt Library
            </h1>
            <p className="text-gray-400 text-xs font-sans mt-0.5">
              Copy these prompts into Claude, ChatGPT, Cursor, or Windsurf to fix your site issues instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search prompts..."
          className="flex-1 bg-[#0c0c0b] border border-[#1f2228] rounded-full px-5 py-2.5 text-white text-sm outline-none focus:border-[#ff6308]/50 placeholder-[#474747] font-sans"
        />
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="h-3.5 w-3.5 text-[#474747] shrink-0" />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 font-mono text-[9px] tracking-[1px] uppercase px-3 py-1.5 rounded-full border transition-all ${
                activeCategory === cat
                  ? 'border-[#ff6308]/60 bg-[#ff6308]/10 text-[#ff6308]'
                  : 'border-[#1f2228] text-[#474747] hover:text-[#7d8187] hover:border-[#474747]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-4 font-mono text-[10px] text-[#474747]">
        <span>{filtered.length} prompts</span>
        <span>·</span>
        <span>{CATEGORIES.length - 1} categories</span>
        <span>·</span>
        <span>Copy → Paste into any AI tool</span>
      </div>

      {/* Prompt grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-[#474747] font-mono text-sm">
          No prompts match your search. Try a different keyword.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map(template => (
            <PromptCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
