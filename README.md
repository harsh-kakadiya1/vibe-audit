# VibeAudit

> **The automated auditing platform built for vibe-coded apps.**

VibeAudit scans websites and codebases for security vulnerabilities, SEO issues, GDPR compliance gaps, accessibility failures, performance problems, and AI-hallucinated content — specifically targeting apps built with AI coding tools like Cursor, Bolt, Windsurf, and GitHub Copilot.

For every issue found, VibeAudit generates a **copy-paste AI fix prompt** tailored to your coding tool so you can resolve it in one shot, without needing to understand the underlying problem.

---

## What It Does

Paste a URL or upload a GitHub repo / ZIP archive. VibeAudit crawls the site with a headless browser, runs **14 audit modules in parallel**, scores each category, and returns actionable fix prompts for every issue.

| Category | What It Checks |
|---|---|
| 🔐 **Security** | Exposed API keys, CORS wildcards, missing CSP/HSTS headers, JWT in localStorage, open redirects |
| 🧠 **AI Hallucinations** | Lorem ipsum, placeholder names, fake phone numbers, dummy testimonials, AI chat artifacts in production |
| 🔍 **SEO** | Missing title/meta tags, broken canonicals, robots.txt, sitemap.xml, Open Graph, Twitter cards |
| 🌍 **GEO** | `llms.txt`, JSON-LD schema, AI search engine indexability (Perplexity, ChatGPT Search, Claude) |
| ⚡ **Performance** | LCP, render-blocking scripts, uncompressed assets, unoptimized images, API waterfalls |
| 🍪 **GDPR** | Cookie consent banners, unconsented analytics, exposed PII, privacy policy compliance |
| ♿ **Accessibility** | WCAG 2.1 — `alt` tags, ARIA roles, color contrast ≥ 4.5:1, keyboard navigation, focus order |
| 💻 **Code Smells** | Monolithic files, duplicate components, dead code, React anti-patterns, unused dependencies |
| 📦 **Dependencies** | Outdated packages, known CVEs, exposed source maps |
| 📱 **Mobile** | Viewport config, tap target sizes, responsive breakpoints |
| 🎯 **Conversion** | Above-the-fold CTA, value proposition clarity, trust signals, broken links |
| 👁️ **UX Audit** | Visual hierarchy, navigation consistency, broken anchor links |
| 🖼️ **Visual Regression** | Screenshot diffs to catch layout regressions |
| 🚀 **Deployment** | Missing env configs, exposed build artifacts, production misconfigurations |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16.2.9 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS v4 |
| **Database** | PostgreSQL — Supabase + Neon Serverless |
| **Auth** | Supabase SSR (cookie-based sessions) + Google OAuth |
| **Browser Crawler** | Playwright (headless Chromium) |
| **Job Queue** | BullMQ + ioredis (Redis) |
| **AI / Fix Prompts** | Groq API (`qwen/qwen3.8-27b`) |
| **AI SDK** | Anthropic Claude (`@anthropic-ai/sdk`) |
| **Payments** | Stripe (subscriptions + webhooks) |
| **Email** | Resend |
| **Archive Handling** | adm-zip |

---

## Project Structure

```
vibe-audit/
├── app/
│   ├── (auth)/
│   │   ├── login/                  # Login page
│   │   └── signup/                 # Signup page
│   ├── (dashboard)/
│   │   ├── dashboard/              # Main dashboard
│   │   ├── scan/[scanId]/          # Scan results page
│   │   ├── audits/[auditId]/       # Audit detail view
│   │   ├── compare/                # Side-by-side audit comparison
│   │   ├── prompts/                # Saved AI fix prompts
│   │   ├── settings/               # User settings
│   │   └── admin/                  # Admin panel
│   ├── api/
│   │   ├── scan/start/             # POST — start a new scan
│   │   ├── scan/status/[scanId]/   # GET — poll scan status
│   │   ├── scan/results/[scanId]/  # GET — full results
│   │   ├── scan/issues/[issueId]/  # PATCH — resolve/update issues
│   │   ├── audits/hallucinations/  # Hallucination audit endpoint
│   │   ├── audits/code-smells/     # Code smell audit endpoint
│   │   ├── audits/conversion/      # Conversion audit endpoint
│   │   ├── auth/                   # Login, signup, logout, Google OAuth
│   │   ├── webhooks/stripe/        # Stripe webhook handler
│   │   ├── checkout/               # Stripe checkout session
│   │   ├── admin/                  # Admin stats, users, feature flags
│   │   └── features/               # Feature flag API
│   ├── blog/                       # Marketing blog pages
│   ├── docs/                       # Documentation pages
│   └── page.tsx                    # Landing page
│
├── lib/
│   ├── scanner/
│   │   ├── index.ts                # Scan orchestrator — runs all modules
│   │   ├── crawler.ts              # Playwright multi-page crawler
│   │   ├── authenticatedCrawler.ts # Crawler with session/cookie auth
│   │   ├── security.ts             # Security header & config checks
│   │   ├── securityUtils.ts        # ZIP path traversal protection
│   │   ├── seo.ts                  # SEO & social tag checks
│   │   ├── performance.ts          # Web performance checks
│   │   ├── gdpr.ts                 # GDPR & cookie compliance
│   │   ├── accessibility.ts        # WCAG 2.1 checks
│   │   ├── geo.ts                  # GEO / AI search checks
│   │   ├── codeSmells.ts           # Basic code smell checks
│   │   ├── codeSmellScanner.ts     # Deep static code smell scanner
│   │   ├── hallucinationScanner.ts # AI hallucination detector
│   │   ├── mobile.ts               # Mobile responsiveness checks
│   │   ├── visualRegression.ts     # Screenshot diff checks
│   │   ├── dependency.ts           # Package CVE & outdated checks
│   │   ├── deployment.ts           # Deployment config checks
│   │   ├── uxAudit.ts              # UX quality checks
│   │   ├── queue.ts                # BullMQ queue setup
│   │   └── workerService.ts        # Background scan worker
│   ├── audits/
│   │   ├── hallucinationDetector.ts # Advanced hallucination analysis
│   │   ├── conversionAudit.ts       # Conversion heuristics
│   │   ├── geoAudit.ts              # GEO++ analysis
│   │   └── securityPlusPlus.ts      # Secret scanning (API keys, tokens)
│   ├── ai/
│   │   └── generatePrompt.ts       # AI fix prompt generation (Groq)
│   ├── db/
│   │   ├── neon.ts                 # Neon serverless Postgres client
│   │   ├── service.ts              # DB query layer
│   │   └── featureFlags.ts         # Feature flag queries
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   └── server.ts               # Server Supabase client (SSR)
│   ├── stripe/index.ts             # Stripe client setup
│   ├── auth.ts                     # Session auth helpers
│   └── rateLimiter.ts              # Sliding window rate limiter
│
├── workers/
│   └── scanWorker.ts               # Standalone BullMQ worker process
│
├── components/                     # Reusable React components
├── types/                          # Shared TypeScript types
├── supabase/migrations/            # Database migration SQL
├── scripts/                        # DB migration runner
└── public/                         # Static assets
```

---

## Scoring

Every scan produces a **Production Readiness Score** (0–100) — a weighted average across 8 dimensions:

| Dimension | Weight |
|---|---|
| Security | 25% |
| Performance | 13% |
| SEO | 12% |
| GEO | 12% |
| GDPR | 10% |
| Accessibility | 10% |
| Conversion | 10% |
| AI Hallucinations | 8% |

Issues deduct points by severity: `critical −25`, `high −10`, `medium −5`, `low −1`.

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A [Supabase](https://supabase.com) project (for auth + DB)
- A [Neon](https://neon.tech) database (for scan data)
- A [Groq](https://console.groq.com) API key (for AI fix prompts)
- *(Optional)* Redis URL for BullMQ job queuing in production

### 1. Clone and install

```bash
git clone https://github.com/your-username/vibe-audit.git
cd vibe-audit
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in:

```env
# Database
DATABASE_URL=postgresql://...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Groq (AI fix prompts)
GROQ_API_KEY=gsk_...

# Stripe (optional — payments)
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_TEAM_PRICE_ID=price_...

# Redis (optional — only needed in production or if USE_REDIS=true)
REDIS_URL=rediss://...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=your-secret
SESSION_SECRET_KEY=your-secret-key

# Google OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

> **Local dev note:** Redis is **not required** locally. The rate limiter and job queue fall back to in-memory mode automatically. Set `USE_REDIS=true` only if you have a local Redis instance.

### 3. Run database migrations

```bash
npm run db:migrate
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How a Scan Works

```
User submits URL
      │
      ▼
POST /api/scan/start
  → Creates scan record (status: queued)
  → Enqueues BullMQ job (or runs directly in dev)
      │
      ▼
scanWorker picks up job
  → Playwright crawls up to N pages
  → Runs 14 audit modules in parallel (Promise.all)
  → Scores each category
  → Generates AI fix prompts for every issue (Groq)
  → Saves results to Postgres
  → Status → complete
      │
      ▼
Frontend polls GET /api/scan/status/[scanId]
  → Redirects to /scan/[scanId] on completion
  → Full results from GET /api/scan/results/[scanId]
```

---

## Subscription Plans

| Feature | Free | Pro | Team |
|---|---|---|---|
| Scans per day | 3 | 50 | Unlimited |
| Pages crawled | 5 | 20 | 50 |
| AI fix prompts | ✓ | ✓ | ✓ |
| Scan history | 7 days | 90 days | Unlimited |
| Code / ZIP scan | — | ✓ | ✓ |
| Authenticated crawl | — | ✓ | ✓ |
| Team members | 1 | 1 | 10 |

---

## Development Notes

- **Scanner modules** live in `lib/scanner/`. Each module exports a single `run*Checks(crawlData)` function and returns `IssueDraft[]`. Add a new module there without touching the orchestrator.
- **Fix prompts** use two modes: `thinkfast` (≤40 words, inline) and `thinkdeep` (≤120 words, architectural). Set via the UI before scanning.
- **Zip Slip protection** — `extractZipSecurely()` in `lib/scanner/securityUtils.ts` validates all archive entry paths before extraction.
- **Hot reload** works normally in dev; no worker restart needed unless you edit `workers/scanWorker.ts`.

---

## Team

| ID | Name | Role |
|---|---|---|
| 23AIML025 | Harsh Kakadiya | Backend — scanner engine, crawler, DB, AI integration, BullMQ |
| 23AIML032 | Juli Kyada | Frontend — dashboard UI, landing page, Stripe, auth, responsive design |

---

## License

Private — CSPIT AIML Department Project, CHARUSAT University, 2026.
