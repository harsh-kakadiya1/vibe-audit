'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Search, Globe, Zap, Lock, Eye, BarChart3,
  Hash, ArrowUpRight, ChevronRight, Terminal, Sparkles
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<string>('getting-started');

  // Track active on-page section as user scrolls
  useEffect(() => {
    const sectionIds = ['getting-started', 'crawler-behavior', 'credential-exposure', 'geo-compliance', 'scoring-methodology'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const ON_PAGE_SECTIONS = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      desc: 'Quickstart & running your first scan',
    },
    {
      id: 'crawler-behavior',
      title: 'Crawler Behavior',
      desc: 'ThinkFast vs ThinkDeep sandbox cluster logic',
    },
    {
      id: 'credential-exposure',
      title: 'Credential Exposure',
      desc: 'API key, Supabase & client secret scans',
    },
    {
      id: 'geo-compliance',
      title: 'GEO SEO Compliance',
      desc: 'Edge regional cloaking & global crawler headers',
    },
    {
      id: 'scoring-methodology',
      title: 'Scoring Methodology',
      desc: 'How scores & deductions are calculated',
    },
  ];

  const METRIC_GUIDES = [
    {
      title: 'Security Score',
      slug: 'security',
      icon: ShieldCheck,
      desc: 'API keys, JWT in storage & CSP headers',
    },
    {
      title: 'SEO Score',
      slug: 'seo',
      icon: Search,
      desc: 'Meta tags, single H1, robots & sitemaps',
    },
    {
      title: 'GEO (AI Search)',
      slug: 'geo',
      icon: Globe,
      desc: 'llms.txt, AI bots (GPTBot) & JSON-LD',
    },
    {
      title: 'Performance Score',
      slug: 'performance',
      icon: Zap,
      desc: 'Core Web Vitals, LCP & bundle sizes',
    },
    {
      title: 'GDPR & Privacy',
      slug: 'gdpr',
      icon: Lock,
      desc: 'Cookie consent, tracker scripts & PII',
    },
    {
      title: 'Accessibility Score',
      slug: 'accessibility',
      icon: Eye,
      desc: 'WCAG 2.1 AA, ARIA roles & contrast ratio',
    },
    {
      title: 'Overall Health Grade',
      slug: 'overall',
      icon: BarChart3,
      desc: 'Weighted aggregate score calculation',
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col md:flex-row items-start gap-8 lg:gap-10 relative font-sans">
        
        {/* ─── Sticky Left Index Sidebar (Compact to fit without scrolling) ─── */}
        <aside className="w-full md:w-72 lg:w-80 shrink-0 md:sticky md:top-20 border border-[#1f2228] bg-[#0c0c0b] p-4 rounded-none flex flex-col gap-4 select-none">
          
          {/* Index Header — Enlarged Heading */}
          <div className="flex items-center justify-between border-b border-[#1f2228] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#ff6308] animate-pulse" />
              <span className="font-mono text-[13px] tracking-[1.6px] text-white uppercase font-bold">
                Documentation Index
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#7d8187] uppercase border border-[#1f2228] px-1.5 py-0.5">
              v1.4
            </span>
          </div>

          {/* Section 1: Architecture Deep-Dive — Enlarged Heading */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
              [ 01. Engine Architecture ]
            </span>
            <Link
              href="/how-it-works"
              className="group py-2 px-2.5 border border-[#1f2228] bg-black/40 hover:border-[#ff6308]/70 transition-all flex items-center justify-between gap-2 rounded-none"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-sans text-[11px] font-medium text-white group-hover:text-[#ff6308] transition-colors">
                  How It Works
                </span>
                <span className="text-[#474747] text-[10px]">·</span>
                <span className="font-sans text-[10px] text-[#7d8187] truncate">
                  6-stage scan pipeline
                </span>
              </div>
              <span className="font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded-none border border-[#ff6308]/30 bg-[#ff6308]/10 text-[#ff6308] shrink-0 font-bold">
                PAGE ↗
              </span>
            </Link>
          </div>

          {/* Section 2: On This Page (Quick Jump Anchors) — Enlarged Heading & Slim 4-side Border */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[1.4px] text-[#7d8187] uppercase font-bold">
                [ 02. On This Page · Jump ]
              </span>
              <span className="font-mono text-[9px] text-[#555860] uppercase"># Section</span>
            </div>
            <div className="flex flex-col gap-1 border border-[#1f2228] bg-black/30 p-1">
              {ON_PAGE_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(sec.id);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        window.history.replaceState(null, '', `#${sec.id}`);
                        setActiveSection(sec.id);
                      }
                    }}
                    className={`py-1.5 px-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer text-left rounded-none bg-transparent ${
                      isActive
                        ? 'border border-[#ff6308] text-[#ff6308]'
                        : 'border border-transparent hover:border-[#1f2228] text-white/90 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`font-mono text-[9px] ${isActive ? 'text-[#ff6308]' : 'text-[#474747]'}`}>#</span>
                      <span className={`font-sans text-[11px] font-medium truncate ${isActive ? 'text-[#ff6308]' : 'text-white'}`}>
                        {sec.title}
                      </span>
                    </div>
                    <span className={`font-sans text-[9.5px] truncate max-w-[110px] text-right ${isActive ? 'text-[#ff6308]/80' : 'text-[#555860]'}`}>
                      {sec.desc}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Section 3: 7 Metric Blueprints — Enlarged Heading */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[1.4px] text-[#7d8187] uppercase font-bold">
                [ 03. Metric Blueprints ]
              </span>
              <Link
                href="/docs/metrics"
                className="font-mono text-[9px] text-[#ff6308] hover:underline uppercase flex items-center gap-0.5"
              >
                All 7 ↗
              </Link>
            </div>
            <div className="flex flex-col gap-0.5 border border-[#1f2228] bg-black/30 p-1">
              {[
                { title: 'Security Score', slug: 'security', icon: ShieldCheck, hint: 'API keys & CSP' },
                { title: 'SEO Score', slug: 'seo', icon: Search, hint: 'Meta & Sitemaps' },
                { title: 'GEO (AI Search)', slug: 'geo', icon: Globe, hint: 'llms.txt & Bots' },
                { title: 'Performance', slug: 'performance', icon: Zap, hint: 'Core Web Vitals' },
                { title: 'GDPR & Privacy', slug: 'gdpr', icon: Lock, hint: 'Cookies & PII' },
                { title: 'Accessibility', slug: 'accessibility', icon: Eye, hint: 'WCAG 2.1 AA' },
                { title: 'Overall Health', slug: 'overall', icon: BarChart3, hint: 'A–F Algorithm' },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <Link
                    key={m.slug}
                    href={`/docs/metrics/${m.slug}`}
                    className="py-1.5 px-2.5 flex items-center justify-between gap-2 bg-transparent transition-all rounded-none group border border-transparent hover:border-[#ff6308]/60"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="h-3 w-3 text-[#ff6308] shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="font-sans text-[11px] font-medium text-white group-hover:text-[#ff6308] transition-colors truncate">
                        {m.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-sans text-[9px] text-[#555860] group-hover:text-[#7d8187] truncate max-w-[105px]">
                        {m.hint}
                      </span>
                      <ArrowUpRight className="h-2.5 w-2.5 text-[#474747] group-hover:text-[#ff6308]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

        </aside>

        {/* ─── Scrollable Right Content Area ──────────── */}
        <article className="flex-1 min-w-0 border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-10 rounded-none flex flex-col gap-10">
          
          {/* Header Title & Badge */}
          <div className="flex flex-col items-start border-b border-[#1f2228] pb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-black/60 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
                VibeAudit Developer Reference
              </span>
            </div>

            <h1 className="font-sans font-normal text-white text-3xl sm:text-4xl tracking-[-0.03em] leading-tight">
              Developer Documentation
            </h1>

            <p className="mt-3 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-2xl">
              Complete technical guides on how VibeAudit traverses client route matrices, tests headless dynamic SPAs, flags exposed secrets, and generates 1-click Cursor Composer prompts.
            </p>
          </div>

          {/* Section: Getting Started */}
          <section id="getting-started" className="scroll-mt-24 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                Section 01
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-normal text-white tracking-[-0.02em]">
              Getting Started
            </h2>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              VibeAudit provides continuous scanning of vibe-coded application deployments. To initiate your first audit:
            </p>
            <ol className="list-decimal pl-5 text-[#7d8187] text-sm flex flex-col gap-2.5 border border-[#1f2228] bg-black/30 p-5">
              <li>Enter your target website URL in the landing page search bar or from your dashboard.</li>
              <li>Select your preferred model: <strong>ThinkFast</strong> (lightweight, ~5 seconds) or <strong>ThinkDeep</strong> (full scans including geo headers, ~20 seconds).</li>
              <li>Review the generated report showing detailed scores and click on any specific issue card to fetch step-by-step AI fix prompts.</li>
            </ol>
          </section>

          {/* Section: Crawler Behavior */}
          <section id="crawler-behavior" className="scroll-mt-24 border-t border-[#1f2228] pt-8 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                Section 02
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-normal text-white tracking-[-0.02em]">
              Crawler Behavior
            </h2>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              VibeAudit utilizes headless browser clusters to dynamically traverse route matrices. By default:
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="border border-[#1f2228] bg-black/30 p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] text-[#ff6308] uppercase font-bold">ThinkFast</span>
                <p className="text-[#7d8187] text-xs leading-relaxed">
                  Crawls up to 5 main pages, skipping heavy GEO firewall diagnostics to return results instantly in ~5s.
                </p>
              </div>
              <div className="border border-[#1f2228] bg-black/30 p-4 flex flex-col gap-1.5">
                <span className="font-mono text-[10px] text-[#ff6308] uppercase font-bold">ThinkDeep</span>
                <p className="text-[#7d8187] text-xs leading-relaxed">
                  Crawls up to 20 pages, inspecting HTTP response headers, CDN configurations, and index blocking instructions globally.
                </p>
              </div>
            </div>
          </section>

          {/* Section: Credential Exposure */}
          <section id="credential-exposure" className="scroll-mt-24 border-t border-[#1f2228] pt-8 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                Section 03
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-normal text-white tracking-[-0.02em]">
              Credential Exposure
            </h2>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              Our analyzer searches compiled client scripts, HTML attributes, and source maps for patterns matching database passwords, Supabase keys, Stripe keys, and custom authorization headers. If a vulnerability is found, an exact prompt configuration is supplied to migrate the credential into a secure endpoint.
            </p>
          </section>

          {/* Section: GEO SEO Compliance */}
          <section id="geo-compliance" className="scroll-mt-24 border-t border-[#1f2228] pt-8 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                Section 04
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-normal text-white tracking-[-0.02em]">
              GEO SEO Compliance
            </h2>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              Search engine crawlers and users see different headers or redirect loops depending on where the DNS queries originate. This is especially true for vibe-coded applications deployed on serverless edges without proper regional testing.
            </p>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              Our <strong>ThinkDeep</strong> model routes page crawls through a distributed network of global proxies (including US, EU, and Asia Pacific locations) to verify:
            </p>
            <ul className="list-disc pl-5 text-[#7d8187] text-sm flex flex-col gap-2 border border-[#1f2228] bg-black/30 p-5">
              <li><strong>SEO Cloaking</strong>: Ensures search engine bots from any region receive the same semantic HTML tags and meta structures as real users.</li>
              <li><strong>GDPR Consent Blocks</strong>: Verifies that required cookie flags, script loading restrictions, and regional policy modals trigger correctly for EU traffic.</li>
              <li><strong>Regional Firewalls</strong>: Flags accidental CDN blocklists that reject crawlers or clients operating in specific countries.</li>
            </ul>
          </section>

          {/* Section: Scoring Methodology & 7 Metrics */}
          <section id="scoring-methodology" className="scroll-mt-24 border-t border-[#1f2228] pt-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                Section 05
              </span>
              <Link
                href="/docs/metrics"
                className="font-mono text-[10px] text-[#ff6308] hover:underline uppercase flex items-center gap-1"
              >
                Open Metrics Index ↗
              </Link>
            </div>
            <h2 className="text-xl sm:text-2xl font-normal text-white tracking-[-0.02em]">
              Scoring Methodology & Metrics
            </h2>
            <p className="text-[#7d8187] text-sm leading-relaxed">
              Learn how VibeAudit scores your website across all 7 production dimensions, how deductions are calculated, and what benchmarks are required to achieve an A Grade:
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-2">
              {METRIC_GUIDES.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.slug}
                    href={`/docs/metrics/${item.slug}`}
                    className="p-4 border border-[#1f2228] bg-[#0e1013] hover:border-[#ff6308]/60 transition-all flex flex-col gap-2 rounded-none group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-[#ff6308]" />
                        <span className="text-sm font-medium text-white group-hover:text-[#ff6308] transition-colors">
                          {item.title}
                        </span>
                      </div>
                      <ArrowUpRight className="h-3 w-3 text-[#7d8187] group-hover:text-[#ff6308]" />
                    </div>
                    <span className="text-xs text-[#7d8187]">{item.desc}</span>
                  </Link>
                );
              })}
            </div>
          </section>

        </article>
      </div>
    </PublicLayout>
  );
}
