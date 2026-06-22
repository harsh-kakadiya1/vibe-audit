'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UrlInput from '../components/dashboard/UrlInput';
import Logo from '../components/brand/Logo';

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStartScan = async (url: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize audit scan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0b] text-white flex flex-col relative font-sans font-normal antialiased">

      {/* ─── Navigation ─────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-[#1f2228] bg-[#0c0c0b]/90 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Logo size={26} />

          <nav className="hidden md:flex items-center gap-8">
            {['Scan', 'Features', 'Pricing', 'Docs'].map((item) => (
              <Link
                key={item}
                href={item === 'Docs' ? '/docs' : `#${item.toLowerCase()}`}
                className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] hover:text-white transition-colors uppercase"
              >
                {item}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/login"
              className="font-mono text-[11px] tracking-[1.4px] text-[#7d8187] hover:text-white transition-colors uppercase hidden sm:block"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-full border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[12px] tracking-[-0.02em] px-4 py-1.5 transition-colors whitespace-nowrap"
            >
              Try Free ↗
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Hero ───────────────────────────────────── */}
      <section
        id="scan"
        className="relative flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-8 pt-24 pb-32 overflow-hidden"
      >
        {/* Radial glow behind headline */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-start justify-center"
        >
          <div
            style={{
              width: '900px',
              height: '500px',
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.05) 0%, rgba(37,99,235,0.04) 40%, transparent 70%)',
              filter: 'blur(60px)',
              marginTop: '-80px',
            }}
          />
        </div>

        {/* Badge */}
        <div className="relative z-10 mb-8 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e] animate-pulse" />
          <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">
            1,482 sites audited today
          </span>
        </div>

        {/* Headline */}
        <h1
          className="relative z-10 font-sans font-normal text-white select-none"
          style={{
            fontSize: 'clamp(52px, 9vw, 100px)',
            lineHeight: 1,
            letterSpacing: '-0.03em',
            textShadow: '0 0 80px rgba(255,255,255,0.08)',
          }}
        >
          VibeAudit
        </h1>

        {/* Sub-headline */}
        <p className="relative z-10 mt-6 max-w-[520px] font-sans text-[16px] sm:text-[18px] leading-relaxed tracking-[-0.02em] text-[#7d8187]">
          Security scanning for AI-coded sites. Detect database leaks, rate limiting gaps, and SEO issues — in seconds.
        </p>

        {/* URL Input */}
        <div className="relative z-10 w-full mt-10">
          <UrlInput onSubmit={handleStartScan} loading={loading} />
        </div>

        {/* Recent scan pill */}
        <div className="relative z-10 mt-5 flex items-center gap-2 font-mono text-[11px] tracking-[1px] text-[#474747] uppercase">
          <span>Recent:</span>
          <span className="text-[#7d8187]">chatgpt-writer.vercel.app</span>
          <span className="rounded-sm bg-[#141619] border border-[#1f2228] px-1.5 py-0.5 text-white text-[10px]">
            Score 48
          </span>
        </div>

        {/* Announcement strip */}
        <div className="relative z-10 mt-16 w-full max-w-[660px] border border-[#1f2228] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 bg-[#0c0c0b]">
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-[14px] text-white tracking-[-0.02em]">
              Announcing VibeAudit ThinkFast 1.0
            </span>
            <span className="font-sans text-[13px] text-[#7d8187] tracking-[-0.01em]">
              Our fastest and most capable auditing agent yet.
            </span>
          </div>
          <Link
            href="/blog/thinkfast"
            className="shrink-0 rounded-full border border-[#474747] hover:border-white text-white font-sans text-[12px] tracking-[-0.02em] px-4 py-1.5 transition-colors whitespace-nowrap"
          >
            Read ↗
          </Link>
        </div>
      </section>

      {/* ─── Features ───────────────────────────────── */}
      <section id="features" className="border-t border-[#1f2228] py-24 sm:py-32">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">

          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#474747] uppercase">[ Features ]</span>
            <h2
              className="mt-4 font-sans font-normal text-white"
              style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Everything vibe-coded apps miss
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228]">
            {[
              {
                tag: '01 — SECURITY',
                title: 'Vulnerabilities',
                desc: 'Exposed API keys, unauthenticated routes, CORS overrides, rate limiting gaps, and missing cookie flags.',
                cta: 'Scan now',
                svg: (
                  <svg viewBox="0 0 240 120" fill="none" className="w-full h-[100px] opacity-40">
                    <path d="M20 100 C80 60 160 40 220 10" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
                    <circle cx="220" cy="10" r="2.5" fill="#ffffff" />
                    <path d="M20 100 C70 75 150 60 210 35" stroke="#1f2228" strokeWidth="0.8" strokeDasharray="3 3" />
                  </svg>
                ),
              },
              {
                tag: '02 — DISCOVERY',
                title: 'SEO & Indexing',
                desc: 'Title tag lengths, meta descriptions, alt text, sitemaps, robots.txt exclusions, and canonical URLs.',
                cta: 'Run audit',
                svg: (
                  <svg viewBox="0 0 240 120" fill="none" className="w-full h-[100px] opacity-40">
                    <rect x="20" y="15" width="180" height="90" stroke="#ffffff" strokeWidth="1" />
                    <line x1="20" y1="38" x2="200" y2="38" stroke="#ffffff" strokeWidth="0.8" />
                    <circle cx="34" cy="26" r="2" fill="#ffffff" />
                    <circle cx="44" cy="26" r="2" fill="#ffffff" />
                    <circle cx="54" cy="26" r="2" fill="#ffffff" />
                    <path d="M 34 58 L 48 68 L 34 78" stroke="#474747" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="58" y1="78" x2="85" y2="78" stroke="#474747" strokeWidth="1.5" />
                  </svg>
                ),
              },
              {
                tag: '03 — PERFORMANCE',
                title: 'Web Vitals',
                desc: 'Render-blocking scripts, uncompressed images, oversized JS bundles, and live LCP measurements.',
                cta: 'Learn more',
                svg: (
                  <svg viewBox="0 0 240 120" fill="none" className="w-full h-[100px] opacity-40">
                    <rect x="60" y="15" width="120" height="75" stroke="#ffffff" strokeWidth="1" />
                    <rect x="75" y="28" width="120" height="75" stroke="#474747" strokeWidth="0.8" />
                    <rect x="90" y="41" width="120" height="75" stroke="#1f2228" strokeWidth="0.8" />
                    <line x1="108" y1="65" x2="178" y2="65" stroke="#474747" strokeWidth="0.8" strokeDasharray="3 3" />
                    <line x1="108" y1="75" x2="165" y2="75" stroke="#474747" strokeWidth="0.8" strokeDasharray="3 3" />
                  </svg>
                ),
              },
            ].map(({ tag, title, desc, cta, svg }) => (
              <div key={title} className="p-7 sm:p-9 flex flex-col gap-6">
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase">{tag}</span>
                <div className="flex flex-col gap-3">
                  <h3
                    className="font-sans font-normal text-white"
                    style={{ fontSize: 'clamp(24px, 3vw, 32px)', letterSpacing: '-0.025em' }}
                  >
                    {title}
                  </h3>
                  <p className="font-sans text-[14px] leading-relaxed tracking-[-0.01em] text-[#7d8187]">{desc}</p>
                </div>
                <div className="border border-[#1f2228] bg-[#141619]/40 flex items-center justify-center p-4 h-[110px]">
                  {svg}
                </div>
                <Link
                  href="#scan"
                  className="self-start rounded-full border border-[#474747] hover:border-white text-white font-sans text-[12px] tracking-[-0.02em] px-4 py-1.5 transition-colors"
                >
                  {cta} ↗
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Workflow / Copy-prompt ──────────────────── */}
      <section className="border-t border-[#1f2228] py-24 sm:py-32">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row items-start gap-16 lg:gap-24">

          {/* Left */}
          <div className="flex-1 flex flex-col gap-6">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#474747] uppercase">[ Workflow ]</span>
            <h2
              className="font-sans font-normal text-white"
              style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Stop reading source files.<br />Copy the fix prompt.
            </h2>
            <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] max-w-[440px]">
              For every issue detected, VibeAudit generates a precise fix prompt that specifies the file path, affected lines, and exact change needed. Paste directly into Cursor, Copilot, or Bolt.
            </p>
            <ul className="flex flex-col gap-3 mt-2">
              {[
                'File-path specific and framework-aware',
                'Corrected variables and config values included',
                'Validated against compile regressions',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-[14px] tracking-[-0.01em] text-[#7d8187]">
                  <span className="mt-0.5 shrink-0 text-white">+</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right — fix prompt card */}
          <div className="flex-1 w-full border border-[#1f2228] bg-[#0c0c0b] font-mono">
            {/* Card header */}
            <div className="flex items-center justify-between border-b border-[#1f2228] px-5 py-3">
              <span className="text-[10px] tracking-[1.2px] text-[#474747] uppercase">[ Fix Prompt ]</span>
              <span className="flex items-center gap-1.5 text-[10px] tracking-[1.2px] text-[#22c55e] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                Active
              </span>
            </div>
            {/* File path */}
            <div className="border-b border-[#1f2228] px-5 py-2.5 text-[11px] text-[#474747]">
              app/api/auth/route.ts · line 14–22
            </div>
            {/* Prompt body */}
            <div className="px-5 py-5 text-[12px] leading-relaxed text-[#7d8187]">
              {`Fix the unauthenticated endpoint issue in app/api/auth/route.ts. The GET handler returns user profile data without session verification. Import createClient and fetch the session first. If no session found, return a 401: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }).`}
            </div>
            {/* Footer */}
            <div className="border-t border-[#1f2228] flex items-center justify-between px-5 py-3">
              <span className="text-[10px] tracking-[1.2px] text-[#474747] uppercase">Issue 1 of 7 · Security</span>
              <button className="rounded-full border border-[#474747] hover:border-white text-white text-[11px] tracking-[-0.01em] px-3.5 py-1 transition-colors">
                Copy ↗
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Detailed Audit checklist ───────────────── */}
      <section className="border-t border-[#1f2228] py-24 sm:py-32">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#474747] uppercase">[ Capabilities ]</span>
            <h2
              className="mt-4 font-sans font-normal text-white"
              style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Auditing Checklist
            </h2>
            <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] mt-3 max-w-[600px]">
              VibeAudit runs comprehensive checks to cover everything that AI coding tools typically overlook when building rapidly.
            </p>
          </div>

          <div className="flex flex-col border-t border-[#292524]">
            {[
              {
                category: 'SECURITY & SECURE CODING',
                details: 'Credential Scans, Endpoint Verification, Rate Limiting, & Prompt Guards',
                desc: 'Detects hardcoded API keys (OpenAI, Stripe, AWS). Validates that serverless actions and API routes contain active authentication filters. Verifies HttpOnly/Secure flags on cookies, checks CORS headers, and audits AI-powered inputs for prompt injection protections (leveraging Llama-Prompt-Guard).',
              },
              {
                category: 'GENERATIVE ENGINE OPTIMIZATION (GEO)',
                details: 'AI Crawl Permissions, JSON-LD Schema, E-E-A-T & Fact Citations, Content Chunking',
                desc: 'Audits robots.txt to ensure access for search bots (SearchGPT, ChatGPT, Claude, Gemini, Perplexity). Checks for JSON-LD semantic structure crucial for LLMs, validates citation sources (<cite>) to boost authority, and grades subheading density for RAG chunking.',
              },
              {
                category: 'PRIVACY & GDPR COMPLIANCE',
                details: 'Consent Banners, Third-Party Trackers, LocalStorage Audits, & Policies',
                desc: 'Audits cookie consent triggers. Flags tracking scripts (Google Analytics, Meta Pixels) executing before authorization. Scans LocalStorage/Cookies for plain-text PII (emails, tokens). Confirms Privacy Policy and Terms links are visible and compliant.',
              },
              {
                category: 'ACCESSIBILITY (WCAG 2.1 AA)',
                details: 'Alt Text, Interactive Roles, Heading Levels, Labeling, & Focus Outline',
                desc: 'Verifies images contain descriptive alt text. Checks form fields for matching label elements. Identifies buttons or icon links missing aria-label overrides. Flags focus outline suppression and heading hierarchy jumps.',
              },
              {
                category: 'SEO & DISCOVERY STRATEGY',
                details: 'Titles, Descriptions, Headings, Link Sanity, & Robots/Sitemaps',
                desc: 'Audits title tags and meta descriptions for size and presence. Evaluates heading hierarchy (single H1 rule). Crawls site paths to detect 404 responses on internal and outbound links. Asserts robots.txt and sitemap.xml presence.',
              },
              {
                category: 'PERFORMANCE & CORE WEB VITALS',
                details: 'Render Blocking, Bundle Sizes, Unoptimized Media, & Native Next.js Image',
                desc: 'Finds render-blocking JS bundles and style files. Audits high-resolution media compression. Flags standard img tags to recommend Next.js Image component conversions, reducing Largest Contentful Paint (LCP).',
              },
            ].map(({ category, details, desc }) => (
              <div
                key={category}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 py-10 border-b border-[#292524]"
              >
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-[#e5e7eb] uppercase">
                    {category}
                  </span>
                  <span className="font-sans text-[13px] text-[#7d8187] leading-normal font-medium">
                    {details}
                  </span>
                </div>
                <div className="md:col-span-8 font-sans text-[14px] leading-relaxed text-[#a8a29e]">
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ────────────────────────────────── */}
      <section id="pricing" className="border-t border-[#1f2228] py-24 sm:py-32">

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">

          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#474747] uppercase">[ Pricing ]</span>
            <h2
              className="mt-4 font-sans font-normal text-white"
              style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Simple, transparent plans
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#1f2228] divide-y md:divide-y-0 md:divide-x divide-[#1f2228]">
            {[
              {
                label: 'Free',
                price: '$0',
                sub: 'For testing individual pages',
                features: ['1 scan per day', 'Top 3 issues per category', 'Up to 5 pages crawled', 'Generic fix prompts'],
                cta: 'Start free',
                highlight: false,
              },
              {
                label: 'Pro',
                price: '$19',
                priceSub: '/ mo',
                sub: 'For active vibe coders',
                features: ['Unlimited scans', 'All issues, no gating', 'Up to 20 pages crawled', 'Line-aware fix prompts'],
                cta: 'Upgrade',
                highlight: true,
              },
              {
                label: 'Team',
                price: '$49',
                priceSub: '/ mo',
                sub: 'For startups and agencies',
                features: ['Unlimited scans', 'Up to 50 pages crawled', 'Custom AI tool configs', 'Team member seats'],
                cta: 'Start trial',
                highlight: false,
              },
            ].map(({ label, price, priceSub, sub, features, cta, highlight }) => (
              <div
                key={label}
                className={`relative flex flex-col gap-8 p-7 sm:p-9 ${highlight ? 'bg-[#141619]' : 'bg-transparent'}`}
              >
                {highlight && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-[#1f2228] bg-[#141619] px-3 py-0.5 font-mono text-[9px] tracking-[1.4px] text-white uppercase whitespace-nowrap">
                    [ Most Popular ]
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase">{label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-sans text-[36px] tracking-[-0.04em] text-white">{price}</span>
                    {priceSub && <span className="font-sans text-[14px] text-[#474747]">{priceSub}</span>}
                  </div>
                  <span className="font-sans text-[13px] text-[#7d8187] tracking-[-0.01em]">{sub}</span>
                </div>

                <ul className="flex flex-col gap-2.5 border-t border-[#1f2228] pt-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 font-sans text-[13px] text-[#7d8187]">
                      <span className="text-white text-[10px]">+</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`mt-auto rounded-full border text-white font-sans text-[12px] tracking-[-0.02em] py-2.5 text-center transition-colors ${highlight ? 'border-white hover:opacity-80' : 'border-[#474747] hover:border-white'}`}
                >
                  {cta} ↗
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────── */}
      <footer className="border-t border-[#1f2228] relative overflow-hidden">
        {/* Amber horizon gradient */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 w-full h-[500px]"
          style={{
            background:
              'linear-gradient(to top, rgba(255,99,8,0.055) 0%, rgba(189,201,230,0.015) 55%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 pt-16 pb-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-10 pb-12 border-b border-[#1f2228]">
            {[
              { heading: 'VibeAudit', links: [{ label: 'About', href: '/about' }, { label: 'Blog', href: '/blog' }, { label: 'Careers', href: '/careers' }] },
              { heading: 'Product', links: [{ label: 'Scan', href: '#scan' }, { label: 'API', href: '/api-info' }, { label: 'Audit Modules', href: '/features-list' }] },
              { heading: 'Resources', links: [{ label: 'Docs', href: '/docs' }, { label: 'Status', href: '/status' }, { label: 'Support', href: '/support' }] },
              { heading: 'Company', links: [{ label: 'News', href: '/news' }, { label: 'Shop', href: '/shop' }] },
              { heading: 'Legal', links: [{ label: 'Privacy', href: '/privacy' }, { label: 'Terms', href: '/terms' }] },
            ].map(({ heading, links }) => (
              <div key={heading} className="flex flex-col gap-3.5">
                <span className="font-mono text-[10px] tracking-[1.4px] text-white uppercase">{heading}</span>
                <div className="flex flex-col gap-2.5">
                  {links.map(({ label, href }) => (
                    <Link
                      key={label}
                      href={href}
                      className="font-sans text-[14px] tracking-[-0.01em] text-[#7d8187] hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[1.2px] text-[#474747] uppercase">
            <span>© 2026 VibeAudit. Keep vibe coding, securely.</span>
            <div className="flex gap-6">
              <Link href="https://x.com" className="hover:text-white transition-colors">X (Twitter)</Link>
              <Link href="https://github.com" className="hover:text-white transition-colors">GitHub</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
