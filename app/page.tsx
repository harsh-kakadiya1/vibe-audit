'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Globe, ArrowRight, ShieldCheck, Sparkles, Menu, X } from 'lucide-react';
import Logo from '../components/brand/Logo';
import { useNotification } from '../components/layout/NotificationContext';

export default function LandingPage() {
  const router = useRouter();
  const { showAlert } = useNotification();
  const [loading, setLoading] = useState(false);
  const [scanUrl, setScanUrl] = useState('');
  const [heroModel, setHeroModel] = useState<'thinkfast' | 'thinkdeep'>('thinkfast');
  const [promptTab, setPromptTab] = useState<'single' | 'merged'>('single');
  const [activeNav, setActiveNav] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHardJump = (targetId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      window.history.replaceState(null, '', `#${targetId}`);
      setActiveNav(targetId);
    }
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const targetId = window.location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        setActiveNav(targetId);
      }
    }

    const sections = ['services', 'about', 'testimonials', 'contact'];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const scrollPos = window.scrollY + 160;
      let current = '';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            current = id;
            break;
          }
        }
      }
      setActiveNav(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStartScan = (url: string) => {
    const raw = url.trim();
    if (!raw) {
      showAlert({
        title: "URL Required",
        message: "Please enter a valid website URL to audit.",
        type: "warning",
        ctaText: "Dismiss"
      });
      return;
    }
    const cleanUrl = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
    if (typeof window !== 'undefined') {
      localStorage.setItem('pendingAuditUrl', cleanUrl);
    }
    router.push(`/login?targetUrl=${encodeURIComponent(cleanUrl)}`);
  };

  return (
    <div className="min-h-screen bg-[#0c0c0b] text-white flex flex-col relative font-sans font-normal antialiased">

      {/* ─── Sticky Transparent Navigation ───────────── */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 -mb-16 ${
          isScrolled || mobileMenuOpen
            ? 'bg-[#0c0c0b]/90 backdrop-blur-md border-b border-[#1f2228]'
            : 'bg-transparent backdrop-blur-[2px] border-b border-transparent'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between relative">
          <Logo size={26} />

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            {[
              { label: 'Services', id: 'services' },
              { label: 'About', id: 'about' },
              { label: 'Testimonials', id: 'testimonials' },
              { label: 'Contact', id: 'contact' },
            ].map(({ label, id }) => {
              const isActive = activeNav === id;
              return (
                <a
                  key={label}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleHardJump(id);
                  }}
                  className={`font-mono text-[11px] tracking-[1.6px] uppercase transition-colors cursor-pointer select-none focus:outline-none ${
                    isActive ? 'text-white font-semibold' : 'text-[#7d8187] hover:text-white'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-semibold text-[12px] px-5 py-1.5 transition-colors whitespace-nowrap"
            >
              Login
            </Link>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-gray-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#1f2228] bg-[#0c0c0b]/95 backdrop-blur-xl px-5 py-4 flex flex-col gap-3 shadow-2xl">
            {[
              { label: 'Services', id: 'services' },
              { label: 'About', id: 'about' },
              { label: 'Testimonials', id: 'testimonials' },
              { label: 'Contact', id: 'contact' },
            ].map(({ label, id }) => (
              <a
                key={label}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleHardJump(id);
                }}
                className="font-mono text-[12px] tracking-[1.4px] uppercase text-gray-300 hover:text-[#ff6308] py-1.5 transition-colors"
              >
                {label}
              </a>
            ))}
            <div className="pt-2 border-t border-[#1f2228] flex items-center gap-3">
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center rounded-none bg-[#ff6308] text-black font-sans font-semibold text-[12.5px] py-2 transition-colors"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ─── Hero ───────────────────────────────────── */}
      <section
        id="scan"
        className="relative min-h-screen lg:h-screen flex flex-col justify-center items-center px-4 sm:px-8 pt-20 pb-10 sm:pt-24 sm:pb-12 overflow-hidden"
        style={{
          backgroundImage: "url('/orange_waves_bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Light, subtle center touch — keeps the orange waves bright and energetic */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 60% 45% at 50% 50%, rgba(12, 12, 11, 0.32) 0%, rgba(12, 12, 11, 0.14) 45%, rgba(12, 12, 11, 0) 70%)',
          }}
        />

        <div className="max-w-[920px] mx-auto flex flex-col items-center text-center relative z-10 w-full my-auto">
          {/* Eyebrow badge (hidden on mobile) */}
          <div className="hidden sm:inline-flex mb-6 items-center gap-2 rounded-full border border-[#ff6308]/30 bg-black/60 backdrop-blur-md px-4 py-1.5 shadow-sm max-w-full">
            <span className="h-2 w-2 rounded-full bg-[#ff6308] animate-pulse shrink-0" />
            <span className="font-mono text-[10.5px] tracking-[1.6px] text-gray-300 uppercase font-medium leading-tight text-center">
              Production Readiness Audit · For AI-Built Websites
            </span>
          </div>

          {/* Heading with Modern Tech Display Font (Space Grotesk) */}
          <h1
            className="text-white text-luminous leading-[1.08] mb-4 sm:mb-6 select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] font-medium"
            style={{
              fontFamily: 'var(--font-space-grotesk), sans-serif',
              fontSize: 'clamp(32px, 5.8vw, 66px)',
              letterSpacing: '-0.035em',
            }}
          >
            Ship AI-Generated Websites <br />
            <span className="text-[#ff6308] font-bold">Production-Ready.</span>
          </h1>

          {/* Description with Clean Modern Typography (Outfit) */}
          <p
            className="text-[14px] sm:text-[16.5px] leading-relaxed text-[#e5e7eb] max-w-[620px] mb-6 sm:mb-8 px-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
            style={{
              fontFamily: 'var(--font-outfit), var(--font-inter), sans-serif',
              letterSpacing: '-0.01em',
              fontWeight: 300,
            }}
          >
            Lovable, Bolt, v0, and Cursor write the code. VibeAudit audits the hidden security vulnerabilities, SEO blindspots, slow APIs, and unauthenticated dashboard routes before you launch.
          </p>

          {/* Slim Centered Audit URL Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleStartScan(scanUrl || 'chatgpt-writer.vercel.app');
            }}
            className="w-full max-w-[540px] mb-6 sm:mb-8"
          >
            <div className="border border-[#2e323b] bg-black/80 backdrop-blur-md p-1 flex items-center gap-2 shadow-2xl shadow-black/90 focus-within:border-[#ff6308]/80 transition-all">
              <div className="flex items-center gap-2 pl-2.5 flex-1 min-w-0">
                <Globe className="w-3.5 h-3.5 text-[#ff6308] shrink-0" />
                <input
                  type="text"
                  value={scanUrl}
                  onChange={(e) => setScanUrl(e.target.value)}
                  placeholder="Enter website URL (e.g. chatgpt-writer.vercel.app)"
                  className="w-full bg-transparent text-[12.5px] sm:text-[13px] text-white placeholder-[#5a5f6b] outline-none font-mono py-1.5"
                />
              </div>

              <button
                type="submit"
                className="rounded-none bg-[#ff6308] hover:bg-[#ff7a28] text-black font-sans font-semibold text-[12px] sm:text-[12.5px] px-4 sm:px-5 py-1.5 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow-md shadow-[#ff6308]/20 shrink-0"
              >
                Audit Free
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Telemetry & Trust Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-[760px] w-full text-center mb-6 sm:mb-8">
            <div className="border border-[#1f2228] bg-black/40 backdrop-blur-sm p-2 sm:p-3">
              <div className="font-mono text-[9px] sm:text-[10px] text-[#ff6308] uppercase tracking-wider mb-1">[ 100% PASSIVE ]</div>
              <div className="font-sans text-[11px] sm:text-[12px] text-gray-300">Non-invasive probe</div>
            </div>
            <div className="border border-[#1f2228] bg-black/40 backdrop-blur-sm p-2 sm:p-3">
              <div className="font-mono text-[9px] sm:text-[10px] text-[#ff6308] uppercase tracking-wider mb-1">[ 0 SECRETS STORED ]</div>
              <div className="font-sans text-[11px] sm:text-[12px] text-gray-300">Ephemeral scan memory</div>
            </div>
            <div className="border border-[#1f2228] bg-black/40 backdrop-blur-sm p-2 sm:p-3">
              <div className="font-mono text-[9px] sm:text-[10px] text-[#ff6308] uppercase tracking-wider mb-1">[ 1-CLICK FIX ]</div>
              <div className="font-sans text-[11px] sm:text-[12px] text-gray-300">Cursor & Claude fix</div>
            </div>
            <div className="border border-[#1f2228] bg-black/40 backdrop-blur-sm p-2 sm:p-3">
              <div className="font-mono text-[9px] sm:text-[10px] text-[#ff6308] uppercase tracking-wider mb-1">[ AUTH DASHBOARD ]</div>
              <div className="font-sans text-[11px] sm:text-[12px] text-gray-300">Crawl behind logins</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto px-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto text-center rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-semibold text-[13px] px-6 py-2.5 transition-colors whitespace-nowrap shadow-sm"
            >
              Get started free
            </Link>
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                handleHardJump('services');
              }}
              className="w-full sm:w-auto text-center rounded-full border border-[#474747] hover:border-white text-white font-sans text-[13px] px-6 py-2.5 transition-colors whitespace-nowrap"
            >
              Explore 7 Audit Vectors ↓
            </a>
          </div>
        </div>
      </section>

      {/* ─── Services / Features ─────────────────────── */}
      <section id="services" className="scroll-mt-16 border-t border-[#1f2228] py-24 sm:py-32 relative overflow-hidden bg-[#0c0c0b]">
        <div id="features" className="sr-only" />
        {/* Ambient background glow */}
        <div className="absolute top-[10%] left-[-15%] w-[500px] h-[500px] bg-gradient-to-br from-[#ff6308]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">

          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Audit Coverage ]</span>
            <h2
              className="mt-4 font-sans font-normal text-white"
              style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Every layer. Public pages<br/><span className="text-[#ff6308]">and your dashboard.</span>
            </h2>
            <p className="mt-4 font-sans text-[14px] text-[#7d8187] max-w-[600px] leading-relaxed">
              Normal scanners stop at your homepage. VibeAudit logs into your app and audits every protected route — the same pages your real users see.
            </p>
          </div>

          {/* Authenticated crawling callout (hidden on mobile) */}
          <div className="hidden sm:flex mb-10 border border-[#ff6308]/20 bg-gradient-to-r from-[#ff6308]/8 to-transparent p-6 flex-col sm:flex-row items-start sm:items-center gap-4 rounded-none">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">★ Core Differentiator</span>
              </div>
              <h3 className="text-white font-sans text-lg tracking-[-0.02em] mb-1">Authenticated Dashboard Crawling</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed">
                Provide your login credentials. VibeAudit's Playwright engine logs in, then crawls your <strong className="text-white">Dashboard → Projects → Settings → Billing → Admin</strong> — every route your users actually hit.
              </p>
            </div>
            <div className="shrink-0 font-mono text-[10px] text-[#7d8187] bg-[#0c0c0b] border border-[#1f2228] p-3 rounded-none text-left min-w-[170px]">
              <div className="text-[#ff6308] mb-1">Public scan covers:</div>
              <div>/ Home, /About, /Pricing</div>
              <div className="text-[#ff6308] mt-2 mb-1">Auth scan also covers:</div>
              <div>/dashboard, /settings</div>
              <div>/billing, /admin, /api</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228]/80 border border-[#1f2228]/80 bg-[#0e0f12]/15">
            {[
              {
                tag: '01 — SECURITY++',
                title: 'Vulnerabilities',
                desc: 'Exposed API keys, hardcoded secrets, unauth routes, JWT in localStorage, CORS overrides, rate-limiting gaps, and missing cookie flags.',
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
                tag: '02 — SEO & GEO',
                title: 'AI Search Readiness',
                desc: 'Social preview cards, JSON-LD schema, llms.txt, robots.txt, Open Graph tags, and structured data for ChatGPT/Gemini citations.',
                cta: 'Run audit',
                svg: (
                  <svg viewBox="0 0 240 120" fill="none" className="w-full h-[100px] opacity-40">
                    <rect x="20" y="15" width="180" height="90" stroke="#ffffff" strokeWidth="1" />
                    <line x1="20" y1="38" x2="200" y2="38" stroke="#ffffff" strokeWidth="0.8" />
                    <circle cx="34" cy="26" r="2" fill="#ffffff" />
                    <circle cx="44" cy="26" r="2" fill="#ffffff" />
                    <circle cx="54" cy="26" r="2" fill="#ffffff" />
                    <path d="M 34 58 L 48 68 L 34 78" stroke="#ff6308" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="58" y1="78" x2="85" y2="78" stroke="#1f2228" strokeWidth="1.5" />
                  </svg>
                ),
              },
              {
                tag: '03 — PRODUCTION HEALTH',
                title: 'Health Score',
                desc: 'Project health score across Security, SEO, Performance, Accessibility, UX, Conversion — with a fix-priority roadmap to reach 100.',
                cta: 'See sample',
                svg: (
                  <svg viewBox="0 0 240 120" fill="none" className="w-full h-[100px] opacity-40">
                    <rect x="60" y="15" width="120" height="75" stroke="#ffffff" strokeWidth="1" />
                    <rect x="75" y="28" width="120" height="75" stroke="#ff6308" strokeWidth="0.8" opacity="0.6" />
                    <rect x="90" y="41" width="120" height="75" stroke="#1f2228" strokeWidth="0.8" />
                    <line x1="108" y1="65" x2="178" y2="65" stroke="#1f2228" strokeWidth="0.8" strokeDasharray="3 3" />
                    <line x1="108" y1="75" x2="165" y2="75" stroke="#1f2228" strokeWidth="0.8" strokeDasharray="3 3" />
                  </svg>
                ),
              },
            ].map(({ tag, title, desc, cta, svg }) => (
              <div key={title} className="p-7 sm:p-9 flex flex-col gap-6 bg-[#0e0f12]/30 hover:bg-[#121316]/70 border border-transparent hover:border-[#ff6308]/30 hover:shadow-2xl hover:shadow-[#ff6308]/5 transition-all duration-300 rounded-none">
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308]/85 uppercase font-medium">{tag}</span>
                <div className="flex flex-col gap-3">
                  <h3
                    className="font-sans font-normal text-white"
                    style={{ fontSize: 'clamp(24px, 3vw, 32px)', letterSpacing: '-0.025em' }}
                  >
                    {title}
                  </h3>
                  <p className="font-sans text-[14px] leading-relaxed tracking-[-0.01em] text-[#7d8187]">{desc}</p>
                </div>
                <div className="border border-[#1f2228]/60 bg-black/30 flex items-center justify-center p-4 h-[110px]">
                  {svg}
                </div>
                <Link
                  href="#scan"
                  className="self-start rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white font-sans text-[12px] tracking-[-0.02em] px-4 py-1.5 transition-all"
                >
                  {cta} ↗
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Workflow / Copy-prompt ──────────────────── */}
      <section className="border-t border-[#1f2228] py-24 sm:py-32 relative overflow-hidden bg-[#0c0c0b]">
        {/* Ambient background glow */}
        <div className="absolute right-[-10%] top-[20%] w-[500px] h-[500px] bg-gradient-to-bl from-[#ff6308]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col lg:flex-row items-start gap-16 lg:gap-24 relative z-10">

          {/* Left */}
          <div className="flex-1 flex flex-col gap-6">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Workflow ]</span>
            <h2
              className="font-sans font-normal text-white"
              style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Stop reading source files.<br />Copy the fix prompt.
            </h2>
            <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] max-w-[440px]">
              For every issue detected, VibeAudit generates a precise fix prompt specifying the exact changes needed. Paste directly into Cursor, Copilot, or Bolt to repair code instantly.
            </p>
            
            <div className="border border-[#ff6308]/40 bg-gradient-to-br from-[#ff8038]/18 via-[#ff6308]/6 to-transparent rounded-xl p-4 my-2 max-w-[440px] relative overflow-hidden shadow-lg shadow-[#ff6308]/5">
              <div className="absolute -right-8 -bottom-8 w-24 h-24 rounded-full bg-[#ff8038]/15 filter blur-xl pointer-events-none" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#ff6308] font-bold block mb-1">Exclusive Feature</span>
              <h4 className="text-white text-xs font-bold mb-1">Merged Multi-Issue Prompting</h4>
              <p className="text-[#7d8187] text-[11px] leading-relaxed">
                If your app has 40 security, performance, or SEO issues, do not copy-paste them one by one. VibeAudit merges all detected issue fixes into a single comprehensive prompt. Apply all fixes in one single pass. **No other tool gives you this.**
              </p>
            </div>

            <ul className="flex flex-col gap-3 mt-2">
              {[
                'File-path specific and framework-aware',
                'Corrected variables and config values included',
                'Validated against compile regressions',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-[14px] tracking-[-0.01em] text-[#7d8187]">
                  <span className="mt-0.5 shrink-0 text-[#ff6308]">+</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right — fix prompt card */}
          <div className="flex-1 w-full border border-[#1f2228]/85 bg-black/35 backdrop-blur-md font-mono shadow-2xl">
            {/* Tab selector */}
            <div className="flex border-b border-[#1f2228]/60 bg-black/45">
              <button
                onClick={() => setPromptTab('single')}
                className={`flex-1 py-3 px-4 text-[10px] uppercase tracking-wider text-center border-r border-[#1f2228]/60 transition-all cursor-pointer ${
                  promptTab === 'single'
                    ? 'bg-[#0f1113]/55 text-white font-bold'
                    : 'text-[#474747] hover:text-[#7d8187]'
                }`}
              >
                Single Fix Prompt
              </button>
              <button
                onClick={() => setPromptTab('merged')}
                className={`flex-1 py-3 px-4 text-[10px] uppercase tracking-wider text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  promptTab === 'merged'
                    ? 'bg-[#0f1113]/55 text-white font-bold'
                    : 'text-[#474747] hover:text-[#7d8187]'
                }`}
              >
                Merged All-in-One Prompt
                <span className="bg-[#ff6308]/20 text-[#ff6308] border border-[#ff6308]/30 px-1.5 py-0.2 rounded-full text-[8px] font-bold tracking-tight">Exclusive</span>
              </button>
            </div>

            {promptTab === 'single' ? (
              <>
                {/* File path */}
                <div className="border-b border-[#1f2228]/60 px-5 py-2.5 text-[11px] text-[#474747]">
                  app/api/auth/route.ts · line 14–22
                </div>
                {/* Prompt body */}
                <div className="px-5 py-5 text-[12px] leading-relaxed text-[#7d8187] min-h-[150px]">
                  {`Fix the unauthenticated endpoint issue in app/api/auth/route.ts. The GET handler returns user profile data without session verification. Import createClient and fetch the session first. If no session found, return a 401: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }).`}
                </div>
                {/* Footer */}
                <div className="border-t border-[#1f2228]/60 flex items-center justify-between px-5 py-3 bg-black/10">
                  <span className="text-[10px] tracking-[1.2px] text-[#474747] uppercase">Issue 1 of 7 · Security</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText("Fix the unauthenticated endpoint issue in app/api/auth/route.ts. The GET handler returns user profile data without session verification. Import createClient and fetch the session first. If no session found, return a 401: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }).");
                      showAlert({
                        title: "Copied!",
                        message: "Copied single fix prompt to clipboard.",
                        type: "success",
                        ctaText: "Done"
                      });
                    }}
                    className="rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white text-[11px] tracking-[-0.01em] px-3.5 py-1 transition-colors cursor-pointer"
                  >
                    Copy ↗
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* File path */}
                <div className="border-b border-[#1f2228]/60 px-5 py-2.5 text-[11px] text-[#ff6308]">
                  7 issues merged across 3 files
                </div>
                {/* Prompt body */}
                <div className="px-5 py-5 text-[12px] leading-relaxed text-[#7d8187] whitespace-pre-line min-h-[150px] font-sans">
                  {`Here are the merged fixes. Apply them in one pass:

1. In \`app/api/auth/route.ts\` (Security):
Verify the user session using createClient before returning any profile data.

2. In \`components/Footer.tsx\` (SEO):
Add missing Alt attribute tags to all social network Link SVGs.

3. In \`app/layout.tsx\` (SEO):
Add a static fallback Title tag in Metadata to ensure search indexing works.

Apply all of these changes now.`}
                </div>
                {/* Footer */}
                <div className="border-t border-[#1f2228]/60 flex items-center justify-between px-5 py-3 bg-black/10">
                  <span className="text-[10px] tracking-[1.2px] text-[#ff6308] uppercase font-medium">Merged Prompt · 1-Click Fix</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`Here are the merged fixes. Apply them in one pass:\n\n1. In app/api/auth/route.ts (Security):\nVerify the user session using createClient before returning any profile data.\n\n2. In components/Footer.tsx (SEO):\nAdd missing Alt attribute tags to all social network Link SVGs.\n\n3. In app/layout.tsx (SEO):\nAdd a static fallback Title tag in Metadata to ensure search indexing works.\n\nApply all of these changes now.`);
                      showAlert({
                        title: "Copied!",
                        message: "Copied merged fix prompt to clipboard.",
                        type: "success",
                        ctaText: "Done"
                      });
                    }}
                    className="rounded-full bg-[#ff6308] hover:bg-[#ff6308]/90 text-white text-[11px] tracking-[-0.01em] px-3.5 py-1.5 transition-colors cursor-pointer shadow-md shadow-[#ff6308]/20"
                  >
                    Copy Merged Prompt ↗
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
      {/* ─── Agency & Freelancer Section (About) ──────── */}
      <section id="about" className="scroll-mt-16 border-t border-[#1f2228] py-24 sm:py-32 bg-[#0c0c0b] relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute left-[-10%] top-[30%] w-[500px] h-[500px] bg-gradient-to-br from-[#ff6308]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Focus Groups ]</span>
              <h2
                className="mt-4 font-sans font-normal text-white mb-6"
                style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
              >
                Vibe code your features.<br />Vibe audit your compliance.
              </h2>
              <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] mb-6">
                As a freelancer or digital agency, your clients expect modern, fast, and feature-rich sites. Vibe-coding with tools like Bolt, Lovable, or Cursor lets you build at 10x speed—but security, SEO crawlers, and privacy regulations often get completely ignored.
              </p>
              <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] mb-8">
                VibeAudit acts as your quality-gate. Run our scanner, retrieve the generated fix prompts, paste them right back into your AI builder, and deliver bulletproof, compliant websites to your clients.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 font-mono text-[10px] uppercase">
                <div className="border border-[#1f2228] hover:border-[#ff6308]/30 p-5 bg-black/25 backdrop-blur-sm transition-all duration-300 flex-1">
                  <div className="text-white font-bold mb-1">Freelancers</div>
                  <div className="text-[#7d8187] text-[9px] leading-relaxed">Protect your clients from leaks and SEO errors with instant audit summaries.</div>
                </div>
                <div className="border border-[#1f2228] hover:border-[#ff6308]/30 p-5 bg-black/25 backdrop-blur-sm transition-all duration-300 flex-1">
                  <div className="text-white font-bold mb-1">Agencies</div>
                  <div className="text-[#7d8187] text-[9px] leading-relaxed">Scale production without compromising on accessibility (a11y) or security.</div>
                </div>
              </div>
            </div>
            
            <div className="border border-[#ff6308]/50 bg-gradient-to-br from-[#ff8038]/15 via-[#0e0f12]/80 to-black/90 backdrop-blur-md shadow-2xl shadow-[#ff6308]/10 p-8 flex flex-col gap-6 relative overflow-hidden">
              {/* Decorative faint glow */}
              <div className="absolute -right-20 -bottom-20 w-60 h-60 rounded-full bg-[#ff8038]/8 filter blur-3xl pointer-events-none" />
              
              <div className="flex items-center gap-2 font-mono text-[9px] text-[#ff6308]/85 uppercase border-b border-[#1f2228] pb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
                <span>Client Site Growth Protection</span>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className="text-white text-xs font-semibold mb-1">1. Build Rapidly (Vibe Coding)</h4>
                    <p className="text-[#7d8187] text-[11px] leading-relaxed">Build beautiful custom features using LLM generative code editors.</p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">10X SPEED</span>
                </div>

                <div className="flex justify-between items-start gap-4 border-t border-[#1f2228] pt-4">
                  <div>
                    <h4 className="text-white text-xs font-semibold mb-1">2. Audit with VibeAudit</h4>
                    <p className="text-[#7d8187] text-[11px] leading-relaxed">Locate API key exposures, index permissions, and WCAG accessibility blocks.</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#ff6308]">SECURE</span>
                </div>

                <div className="flex justify-between items-start gap-4 border-t border-[#1f2228] pt-4">
                  <div>
                    <h4 className="text-white text-xs font-semibold mb-1">3. Apply AI Fix Prompts</h4>
                    <p className="text-[#7d8187] text-[11px] leading-relaxed">Copy the prompt directly into your generative builder to repair files instantly.</p>
                  </div>
                  <span className="text-[10px] font-mono text-amber-500">AUTO-FIX</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Detailed Audit checklist ───────────────── */}
      <section className="border-t border-[#1f2228] py-24 sm:py-32 relative overflow-hidden bg-[#0c0c0b]">
        {/* Ambient background glow */}
        <div className="absolute left-[-15%] bottom-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-[#ff6308]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Capabilities ]</span>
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

          <div className="flex flex-col border-t border-[#1f2228]/45">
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
                className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 py-10 border-b border-[#1f2228]/45 hover:bg-white/[0.01] px-4 -mx-4 transition-colors duration-200"
              >
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-[#e5e7eb] uppercase">
                    {category}
                  </span>
                  <span className="font-sans text-[13px] text-[#7d8187] leading-normal font-medium">
                    {details}
                  </span>
                </div>
                <div className="md:col-span-8 font-sans text-[14px] leading-relaxed text-[#7d8187]">
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials / Proof ────────────────────── */}
      <section id="testimonials" className="scroll-mt-16 border-t border-[#1f2228] py-24 sm:py-32 bg-[#0c0c0b] relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Testimonials ]</span>
            <h2
              className="mt-4 font-sans font-normal text-white"
              style={{ fontSize: 'clamp(30px, 4vw, 48px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              Trusted by Vibe Coders & Agencies
            </h2>
            <p className="font-sans text-[15px] leading-relaxed tracking-[-0.01em] text-[#7d8187] mt-3 max-w-[600px]">
              See how modern development teams protect their generative codebases before deploying to production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-black/40">
            {[
              {
                role: 'FULL-STACK DEVELOPER',
                author: 'Alex Rivera',
                company: 'HyperScale AI',
                quote: 'Cursor built our landing page in 2 hours, but left 3 exposed Supabase service keys and unauthenticated API endpoints. VibeAudit caught them in 15 seconds and gave us 1-click fix prompts.',
                badge: '18 VULNS RESOLVED',
              },
              {
                role: 'AGENCY FOUNDER',
                author: 'Sarah Chen',
                company: 'VibeStudio Labs',
                quote: 'The Authenticated Dashboard Crawl is a game changer. We run VibeAudit before handing off any Bolt or Lovable project to clients. Saved us from massive security leaks multiple times.',
                badge: '100% AUDIT PASS',
              },
              {
                role: 'INDIE HACKER',
                author: 'Liam Vance',
                company: 'SaaSBooster',
                quote: 'The Merged All-in-One Prompt feature is unbelievable. Instead of fixing 40 SEO and security issues one-by-one, I pasted a single prompt into Cursor Composer and everything was solved.',
                badge: 'MERGED PROMPT USER',
              },
            ].map(({ role, author, company, quote, badge }) => (
              <div key={author} className="p-7 sm:p-9 flex flex-col justify-between gap-6 hover:bg-white/[0.01] transition-colors rounded-none">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">{role}</span>
                    <span className="font-mono text-[8px] tracking-[0.5px] uppercase px-1.5 py-0.5 rounded-none border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">{badge}</span>
                  </div>
                  <p className="font-sans text-[14px] leading-relaxed text-[#c7c9ce] italic">
                    "{quote}"
                  </p>
                </div>
                <div className="border-t border-[#1f2228] pt-4 flex flex-col gap-0.5">
                  <span className="font-sans text-[13px] text-white font-medium">{author}</span>
                  <span className="font-mono text-[10px] text-[#7d8187]">{company}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Pricing ────────────────────────────────── */}
      <section id="pricing" className="border-t border-[#1f2228] py-24 sm:py-32 relative overflow-hidden bg-[#0c0c0b]">
        {/* Ambient background glow */}
        <div className="absolute right-[-10%] bottom-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-[#ff6308]/5 to-transparent rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">

          <div className="mb-16">
            <span className="font-mono text-[11px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Pricing ]</span>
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
                className={`relative flex flex-col gap-8 p-7 sm:p-9 transition-all duration-300 ${
                  highlight
                    ? 'bg-gradient-to-br from-[#ff8038]/20 via-[#141619]/95 to-[#ff6308]/5 border border-[#ff6308]/70 shadow-2xl shadow-[#ff6308]/15 z-10'
                    : 'bg-transparent hover:bg-[#121316]/25 border border-transparent hover:border-[#ff6308]/30 transition-all duration-300'
                }`}
              >
                {highlight && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-[#ff6308]/80 bg-[#141619] px-3 py-0.5 font-mono text-[9px] tracking-[1.4px] text-[#ff6308] uppercase whitespace-nowrap">
                    [ Most Popular ]
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <span className={`font-mono text-[10px] tracking-[1.4px] uppercase ${highlight ? 'text-[#ff6308] font-bold' : 'text-[#7d8187]'}`}>{label}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-sans text-[36px] tracking-[-0.04em] text-white">{price}</span>
                    {priceSub && <span className="font-sans text-[14px] text-[#7d8187]">{priceSub}</span>}
                  </div>
                  <span className="font-sans text-[13px] text-[#7d8187] tracking-[-0.01em]">{sub}</span>
                </div>

                <ul className="flex flex-col gap-2.5 border-t border-[#1f2228] pt-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 font-sans text-[13px] text-[#7d8187]">
                      <span className="text-[#ff6308] text-[12px] font-bold font-mono">+</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`mt-auto rounded-full border text-white font-sans text-[12px] tracking-[-0.02em] py-2.5 text-center transition-colors ${
                    highlight
                      ? 'bg-[#ff6308] hover:bg-[#ff6308]/90 border-transparent shadow-lg shadow-[#ff6308]/20 font-semibold'
                      : 'border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5'
                  }`}
                >
                  {cta} ↗
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Contact Section ────────────────────────── */}
      <section id="contact" className="scroll-mt-16 border-t border-[#1f2228] py-20 sm:py-28 bg-[#0c0c0b] relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="border border-[#1f2228] bg-black/40 p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 rounded-none">
            <div className="max-w-xl flex flex-col gap-3">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">[ Direct Contact ]</span>
              <h2 className="text-2xl sm:text-3xl font-sans font-normal text-white tracking-[-0.02em]">
                Have questions or need enterprise compliance?
              </h2>
              <p className="text-sm font-sans text-[#7d8187] leading-relaxed">
                Connect with our security engineers for custom crawl throttles, private VPC scans, or dedicated agency partnerships.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <a
                href="mailto:support@vibeaudit.com"
                className="rounded-none border border-[#1f2228] hover:border-white bg-[#141619] hover:bg-[#1a1c20] text-white font-mono text-[11px] tracking-[1.2px] px-5 py-3 transition-colors text-center uppercase"
              >
                support@vibeaudit.com
              </a>
              <Link
                href="/signup"
                className="rounded-none bg-[#ff6308] hover:bg-[#ff7b29] text-white font-mono text-[11px] tracking-[1.2px] px-6 py-3 transition-colors text-center uppercase font-bold"
              >
                Get Started Free ↗
              </Link>
            </div>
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
              { heading: 'Product', links: [{ label: 'Scan', href: '/#scan' }, { label: 'API', href: '/api-info' }, { label: 'Audit Modules', href: '/features-list' }, { label: 'Models', href: '/models' }] },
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
