# VibeAudit — Full Product Build Prompt

> Paste this into Cursor, Windsurf, Claude, or any AI coding tool to scaffold the entire platform.

---

## What you are building

Build a SaaS web application called **VibeAudit** — a security, SEO, and code quality auditing tool designed specifically for developers who build with AI coding tools like Cursor, Bolt, Lovable, and Windsurf ("vibe coders"). 

The core value proposition: users paste their site URL, the platform scans it for security vulnerabilities, SEO issues, and performance problems, and for each issue found, generates a **ready-to-use AI fix prompt** the user can copy and paste directly into their AI coding tool to resolve the issue instantly — without needing to understand the underlying technical problem themselves.

---

## Tech stack

- **Framework**: Next.js 14 (App Router) a
- **Language**: TypeScript throughout
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL + Auth)
- **Payments**: Stripe
- **Crawler/Scanner**: Playwright (headless browser) running in a background job
- **AI prompt generation**: Anthropic Claude API (`claude-sonnet-4-6`)
- **Job queue**: BullMQ with Redis (for async scan jobs)
- **Deployment**: Vercel (frontend) + Railway or Render (background workers)
- **Email**: Resend

---

## Project structure

```
vibeaudit/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── scan/[scanId]/page.tsx
│   │   └── settings/page.tsx
│   ├── api/
│   │   ├── scan/start/route.ts
│   │   ├── scan/status/[scanId]/route.ts
│   │   ├── scan/results/[scanId]/route.ts
│   │   ├── webhooks/stripe/route.ts
│   │   └── worker/route.ts
│   ├── layout.tsx
│   └── page.tsx              ← landing page
├── components/
│   ├── ui/                   ← reusable primitives
│   ├── scan/
│   │   ├── IssueList.tsx
│   │   ├── IssueCard.tsx
│   │   ├── FixPromptBox.tsx
│   │   ├── ScoreCard.tsx
│   │   └── ScanProgress.tsx
│   └── dashboard/
│       ├── SiteCard.tsx
│       └── UrlInput.tsx
├── lib/
│   ├── scanner/
│   │   ├── index.ts          ← orchestrator
│   │   ├── crawler.ts        ← Playwright crawler
│   │   ├── security.ts       ← security checks
│   │   ├── seo.ts            ← SEO checks
│   │   ├── performance.ts    ← performance checks
│   │   └── types.ts
│   ├── ai/
│   │   └── generatePrompt.ts ← Claude API call
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── stripe/
│       └── index.ts
├── workers/
│   └── scanWorker.ts
├── types/
│   └── index.ts
└── supabase/
    └── migrations/
        └── 001_initial.sql
```

---

## Database schema (Supabase / PostgreSQL)

```sql
-- Users are handled by Supabase Auth (auth.users)

create table public.profiles (
  id uuid references auth.users(id) primary key,
  email text not null,
  plan text not null default 'free',          -- 'free' | 'pro' | 'team'
  stripe_customer_id text,
  stripe_subscription_id text,
  scans_used_today integer not null default 0,
  scans_reset_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  url text not null,
  label text,
  created_at timestamptz not null default now()
);

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references public.sites(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  status text not null default 'queued',      -- 'queued' | 'running' | 'complete' | 'failed'
  security_score integer,
  seo_score integer,
  performance_score integer,
  overall_score integer,
  pages_crawled integer default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references public.scans(id) on delete cascade,
  category text not null,                     -- 'security' | 'seo' | 'performance'
  severity text not null,                     -- 'critical' | 'high' | 'medium' | 'low'
  title text not null,
  description text not null,
  affected_file text,
  affected_line integer,
  affected_url text,
  fix_prompt text not null,                   -- the AI prompt to copy-paste
  tool_hint text,                             -- 'cursor' | 'bolt' | 'windsurf' | 'any'
  is_resolved boolean not null default false,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- Row level security
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.scans enable row level security;
alter table public.issues enable row level security;

create policy "Users see own profile" on public.profiles for all using (auth.uid() = id);
create policy "Users see own sites" on public.sites for all using (auth.uid() = user_id);
create policy "Users see own scans" on public.scans for all using (auth.uid() = user_id);
create policy "Users see own issues" on public.issues for all
  using (scan_id in (select id from public.scans where user_id = auth.uid()));
```

---

## Scanner module — what to check

### Security checks (`lib/scanner/security.ts`)

Implement each of these as a separate check function that returns `Issue[]`:

**Critical severity:**
1. `checkExposedApiKeys` — crawl all loaded JS files, regex-scan for patterns like `sk-`, `AKIA`, `supabase.co`, hardcoded JWTs, Firebase API keys, OpenAI keys, Stripe live keys
2. `checkMissingAuthOnApiRoutes` — fetch `/_next/static` manifest, enumerate API routes, request each without auth headers, flag any that return 200 with data
3. `checkSqlInjection` — on any visible form inputs, inject `' OR 1=1 --` and `<script>alert(1)</script>`, check if reflected in response or causes server error

**High severity:**
4. `checkMissingSecurityHeaders` — HEAD request to root URL, check for: `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, `Referrer-Policy`
5. `checkCorsPolicy` — send OPTIONS request with `Origin: https://evil.com`, check if `Access-Control-Allow-Origin: *` is returned on API routes
6. `checkNoRateLimiting` — fire 20 rapid requests to any POST endpoint, check if all succeed with 200 (flag if no 429 ever returned)

**Medium severity:**
7. `checkHttpsRedirect` — request the http:// version, verify 301/302 redirect to https://
8. `checkCookieFlags` — parse `Set-Cookie` headers, flag any auth/session cookies missing `HttpOnly`, `Secure`, or `SameSite`
9. `checkDependencyVersions` — if `package.json` is publicly accessible, parse it and flag known vulnerable package versions

---

### SEO checks (`lib/scanner/seo.ts`)

**Medium severity:**
1. `checkMetaDescriptions` — crawl up to 10 pages, check each for `<meta name="description">`, flag missing or duplicate
2. `checkTitleTags` — check `<title>` present, under 60 chars, unique across pages
3. `checkH1Tags` — each page should have exactly one `<h1>`, not zero, not multiple
4. `checkImageAltText` — find all `<img>` tags, flag those missing `alt` attribute or with empty alt on non-decorative images
5. `checkOpenGraph` — check for `og:title`, `og:description`, `og:image` on key pages

**Low severity:**
6. `checkSitemapXml` — GET `/sitemap.xml`, flag if missing or malformed
7. `checkRobotsTxt` — GET `/robots.txt`, flag if missing, warn if it disallows too much
8. `checkCanonicalUrls` — check `<link rel="canonical">` present on pages
9. `checkBrokenLinks` — crawl all internal `<a href>` links, HEAD each, flag 404s
10. `checkStructuredData` — check for JSON-LD schema markup on homepage

---

### Performance checks (`lib/scanner/performance.ts`)

1. `checkPageSize` — total transfer size of all resources on homepage, flag if over 3MB
2. `checkUnoptimizedImages` — find `<img>` tags not using Next.js `<Image>` or without `loading="lazy"`, flag images over 200KB
3. `checkRenderBlockingResources` — check for `<script>` tags in `<head>` without `defer` or `async`
4. `checkLargeJsBundles` — parse JS asset sizes from network requests, flag bundles over 500KB uncompressed
5. `checkCoreWebVitals` — use Playwright to measure LCP, CLS, FID on load (use `web-vitals` injection)

---

## AI prompt generation (`lib/ai/generatePrompt.ts`)

For each detected issue, call the Claude API to generate a fix prompt. The system prompt should produce prompts that are:
- Specific to the file/line/URL where the issue was found
- Written as if instructing an AI coding assistant (Cursor, Bolt, Windsurf)
- Actionable in a single copy-paste (no "first do X, then Y, then Z across multiple sessions")
- Including the exact variable names, file paths, and framework-specific syntax detected on the site

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function generateFixPrompt(issue: {
  title: string;
  description: string;
  category: string;
  severity: string;
  affectedFile?: string;
  affectedLine?: number;
  affectedUrl?: string;
  siteFramework: string; // 'nextjs' | 'vite' | 'remix' | 'unknown'
  detectedCode?: string; // the actual problematic code snippet if found
}): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 500,
    system: `You generate fix prompts for AI coding assistants (like Cursor, Bolt, or Windsurf).
Your output is ONLY the prompt text — no preamble, no explanation, no markdown.
The prompt must be specific, actionable, and completable in a single AI coding session.
Include exact file paths, variable names, and framework-specific patterns.
Write it as a direct instruction: "Fix the X issue in Y by doing Z. Specifically..."
Keep it under 120 words. Be precise, not generic.`,
    messages: [
      {
        role: "user",
        content: `Generate a fix prompt for this issue:
Title: ${issue.title}
Category: ${issue.category}
Severity: ${issue.severity}
File: ${issue.affectedFile ?? "unknown"}
Line: ${issue.affectedLine ?? "unknown"}
Framework: ${issue.siteFramework}
Detected code: ${issue.detectedCode ?? "not available"}
Description: ${issue.description}`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}
```

---

## API routes

### `POST /api/scan/start`
- Auth required
- Body: `{ url: string, siteId?: string }`
- Validate URL format
- Check user's daily scan limit (free: 1, pro: unlimited)
- Create a `scan` record with status `queued`
- Upsert a `site` record
- Push job to BullMQ queue with `{ scanId, url, userId }`
- Return `{ scanId }`

### `GET /api/scan/status/[scanId]`
- Auth required, ownership check
- Return `{ status, pagesScrawled, issuesFound, scores }`
- Used for polling from the frontend during scan

### `GET /api/scan/results/[scanId]`
- Auth required, ownership check
- Return full scan with all issues
- Free plan: return only top 3 issues per category (gate the rest)
- Pro plan: return all issues

### `PATCH /api/scan/issues/[issueId]/resolve`
- Auth required, ownership check
- Set `is_resolved = true`, `resolved_at = now()`
- Return updated issue

### `POST /api/webhooks/stripe`
- No auth (Stripe webhook signature verification instead)
- Handle `customer.subscription.created`, `customer.subscription.deleted`, `invoice.payment_failed`
- Update `profiles.plan` accordingly

---

## Background worker (`workers/scanWorker.ts`)

```typescript
// Pseudocode — implement fully

async function processScanJob(job: { scanId: string; url: string; userId: string }) {
  // 1. Update scan status to 'running'
  await supabase.from('scans').update({ status: 'running', started_at: new Date() }).eq('id', job.scanId)

  // 2. Launch Playwright browser
  const browser = await chromium.launch()
  const page = await browser.newPage()

  // 3. Crawl the site — collect:
  //    - All page URLs (up to 20 pages, BFS from root)
  //    - All JS bundle URLs loaded
  //    - All response headers
  //    - Full HTML of each page
  //    - Network request log
  const crawlData = await crawlSite(page, job.url)

  // 4. Run all checks in parallel
  const [securityIssues, seoIssues, perfIssues] = await Promise.all([
    runSecurityChecks(crawlData),
    runSeoChecks(crawlData),
    runPerformanceChecks(crawlData),
  ])

  const allIssues = [...securityIssues, ...seoIssues, ...perfIssues]

  // 5. For each issue, generate AI fix prompt (batch to avoid rate limits)
  const issuesWithPrompts = await Promise.all(
    allIssues.map(issue => generateFixPrompt({ ...issue, siteFramework: crawlData.framework }))
  )

  // 6. Calculate scores
  const scores = calculateScores(issuesWithPrompts)

  // 7. Save everything to database
  await supabase.from('issues').insert(issuesWithPrompts.map(i => ({ ...i, scan_id: job.scanId })))
  await supabase.from('scans').update({
    status: 'complete',
    completed_at: new Date(),
    ...scores,
    pages_crawled: crawlData.pages.length,
  }).eq('id', job.scanId)

  await browser.close()
}
```

---

## Scoring algorithm

```typescript
function calculateScores(issues: Issue[]) {
  const weights = { critical: 25, high: 10, medium: 5, low: 1 }

  const secIssues = issues.filter(i => i.category === 'security')
  const seoIssues = issues.filter(i => i.category === 'seo')
  const perfIssues = issues.filter(i => i.category === 'performance')

  const deduct = (list: Issue[]) =>
    list.reduce((sum, i) => sum + (weights[i.severity] ?? 0), 0)

  const security_score = Math.max(0, 100 - deduct(secIssues))
  const seo_score = Math.max(0, 100 - deduct(seoIssues))
  const performance_score = Math.max(0, 100 - deduct(perfIssues))
  const overall_score = Math.round((security_score * 0.5) + (seo_score * 0.3) + (performance_score * 0.2))

  return { security_score, seo_score, performance_score, overall_score }
}
```

---

## Frontend pages

### Landing page (`app/page.tsx`)
- Hero: Large headline — "Your vibe-coded site probably has 4 security holes. Find them in 60 seconds."
- URL input bar front and center (works without login for first scan, then prompts signup)
- Live counter: "X sites scanned today"
- Social proof: Show anonymized recent scan results ("mycoolapp.vercel.app — 41 security score, 4 critical issues found")
- Feature section: Security / SEO / AI Fix Prompts — each with a real example
- Pricing table (Free / Pro / Team)
- CTA: "Scan your site free"

### Dashboard (`app/(dashboard)/dashboard/page.tsx`)
- List of user's sites with last scan scores
- "Add site" URL input
- Quick re-scan button on each site card
- Scan history per site

### Scan results (`app/(dashboard)/scan/[scanId]/page.tsx`)
- Score cards row: Security / SEO / Performance / Total
- Left panel: filterable issue list (filter by category, severity)
- Right panel: selected issue detail with:
  - Issue title + description
  - Affected file/URL
  - The AI fix prompt (monospace box with copy button)
  - "Mark as fixed" button
  - "Explain this issue" button (triggers Claude chat about it)
- Progress bar if scan is still running (poll `/api/scan/status/[scanId]` every 3 seconds)

---

## Pricing and plan limits

| Feature | Free | Pro ($19/mo) | Team ($49/mo) |
|---|---|---|---|
| Scans per day | 1 | Unlimited | Unlimited |
| Sites tracked | 1 | 10 | Unlimited |
| Issues shown | Top 3 per category | All issues | All issues |
| Fix prompts | Generic only | File-specific, line-aware | File-specific + custom tool format |
| Re-scan after fix | No | Yes | Yes |
| Shareable report | No | PDF download | Public link + PDF |
| Pages crawled | 5 | 20 | 50 |
| Email alerts | No | Weekly digest | Instant on new critical |

---

## Environment variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRO_PRICE_ID=
STRIPE_TEAM_PRICE_ID=

# Redis (for BullMQ)
REDIS_URL=

# App
NEXT_PUBLIC_APP_URL=https://vibeaudit.com
CRON_SECRET=                    # for triggering worker via cron if not using persistent worker

# Resend (email)
RESEND_API_KEY=
```

---

## Build order (do this in sequence)

1. **Database** — run the SQL migration, confirm RLS policies work with a test user
2. **Auth** — Supabase Auth with email/password and Google OAuth, protect dashboard routes with middleware
3. **Scanner core** — build `crawler.ts` with Playwright, make it crawl a real URL and return structured data
4. **Checks** — implement security checks first (highest user value), then SEO, then performance
5. **AI prompts** — integrate Claude API, test prompt quality on 5 real issues manually
6. **Job queue** — wire BullMQ, test end-to-end scan flow: start → queue → worker → complete
7. **API routes** — build all routes, test with Postman/curl
8. **Frontend** — scan results page first (most complex), then dashboard, then landing page
9. **Payments** — Stripe checkout + webhook, test plan upgrades and downgrades
10. **Polish** — loading states, error boundaries, empty states, mobile layout

---

## Key implementation notes

- **Playwright in serverless**: Playwright can't run in Vercel functions. Run the worker on Railway, Render, or a VPS. Use BullMQ to queue jobs from Vercel and process them on the worker server.
- **Rate limit Claude API calls**: When scanning a site with 15 issues, generate prompts in batches of 5 with a small delay to avoid hitting API rate limits.
- **Cache scan results**: Don't re-scan the same URL within 10 minutes even if the user requests it. Store and serve cached results.
- **Detect framework**: Before running checks, detect whether the site is Next.js, Vite, Remix, etc. from HTML comments, script src patterns, and response headers. Pass this to the prompt generator so prompts use correct file paths and patterns.
- **Handle SPAs**: Many vibe-coded sites are SPAs. Use Playwright's `waitForNetworkIdle()` and `waitForSelector()` before scraping HTML to ensure the page is fully rendered.
- **Respect robots.txt**: Before crawling, parse `/robots.txt` and exclude disallowed paths.
- **Timeout safety**: Set a 90-second hard timeout on the entire scan job. Partial results are better than hung jobs.

---

## Example fix prompts to aim for (quality bar)

**Exposed API key:**
> Fix the security issue in `src/lib/supabase.js` line 4. The Supabase URL and anon key are hardcoded. Move them to `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Update `supabase.js` to use `process.env.NEXT_PUBLIC_SUPABASE_URL` and `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY`. Add `.env.local` to `.gitignore`. Do not commit the actual key values.

**Missing meta description:**
> Add meta descriptions to all pages missing them. In Next.js App Router, add a `metadata` export to `app/about/page.tsx`, `app/pricing/page.tsx`, and `app/blog/page.tsx`. Each description should be 120–160 characters, describe the page content, and include the main keyword naturally. Use the `export const metadata: Metadata = { description: '...' }` pattern.

**No rate limiting:**
> Add rate limiting to `pages/api/contact.js`. Install `@upstash/ratelimit` and `@upstash/redis`. Limit to 5 requests per IP per hour. Return a 429 status with `{ error: 'Too many requests' }` when the limit is exceeded. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to your environment variables.

---

*This prompt covers the full product. Build iteratively — get a working scan → result display → copy prompt flow live first, then layer in auth, payments, and polish.*
