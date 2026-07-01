'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Search, Zap, Users, TrendingUp, Globe,
  Eye, Code2, Layers, Smartphone, Diff, Package, Rocket,
  ArrowLeft, BookOpen, Lock, Sparkles, ArrowRight, CheckCircle2, Clock
} from 'lucide-react';

interface AuditFeature {
  id: string;
  icon: React.ElementType;
  name: string;
  description: string;
  status: 'live' | 'beta' | 'coming_soon';
  category: string;
  color: string;
  glowColor: string;
  href?: string;
}

const AUDIT_FEATURES: AuditFeature[] = [
  {
    id: 'secure-audit',
    icon: ShieldCheck,
    name: 'Secure Audit',
    description: 'API key leaks, JWT in localStorage, CORS wildcards, missing headers, open redirects, and code injection risks.',
    status: 'live',
    category: 'Security',
    color: 'text-rose-400',
    glowColor: '#f43f5e',
  },
  {
    id: 'seo-plus',
    icon: Search,
    name: 'SEO++',
    description: 'Google snippet preview, Twitter card, LinkedIn OG, JSON-LD structured data, and AI search readiness score.',
    status: 'live',
    category: 'SEO & GEO',
    color: 'text-[#ff6308]',
    glowColor: '#ff6308',
  },
  {
    id: 'geo',
    icon: Globe,
    name: 'GEO (AI Search)',
    description: 'llms.txt file, AI crawler permissions, FAQ schema, and structured data for ChatGPT, Gemini & Perplexity citations.',
    status: 'live',
    category: 'SEO & GEO',
    color: 'text-orange-400',
    glowColor: '#fb923c',
  },
  {
    id: 'health-score',
    icon: TrendingUp,
    name: 'Production Health Score',
    description: 'Aggregated grade across Security, SEO, Performance, Accessibility, Conversion — with a fix-priority roadmap.',
    status: 'live',
    category: 'Production',
    color: 'text-emerald-400',
    glowColor: '#10b981',
  },
  {
    id: 'hallucination',
    icon: Sparkles,
    name: 'AI Hallucination Detector',
    description: 'Lorem ipsum, placeholder names, fake emails, TODO markers, template variables, and generic dummy content.',
    status: 'live',
    category: 'Content',
    color: 'text-violet-400',
    glowColor: '#8b5cf6',
  },
  {
    id: 'conversion',
    icon: Users,
    name: 'Conversion Audit',
    description: 'CTA prominence, trust signals, testimonials, value proposition, FAQ, pricing transparency, and form friction.',
    status: 'live',
    category: 'UX & Growth',
    color: 'text-sky-400',
    glowColor: '#38bdf8',
  },
  {
    id: 'auth-crawl',
    icon: Lock,
    name: 'Authenticated Crawling',
    description: 'Playwright-powered login flow to audit Dashboard, Settings, Billing, Admin — every protected route your users see.',
    status: 'live',
    category: 'Security',
    color: 'text-amber-400',
    glowColor: '#f59e0b',
  },
  {
    id: 'ux-audit',
    icon: Eye,
    name: 'AI UX Audit',
    description: 'Screenshot analysis for layout issues, CTA visibility, spacing consistency, and mobile breakpoints using vision AI.',
    status: 'live',
    category: 'UX & Growth',
    color: 'text-pink-400',
    glowColor: '#ec4899',
  },
  {
    id: 'code-smells',
    icon: Code2,
    name: 'Code Smell Detection',
    description: 'Duplicate components, bloated files, dead code, unused imports, anti-patterns, and framework-specific smells.',
    status: 'live',
    category: 'Code Quality',
    color: 'text-lime-400',
    glowColor: '#84cc16',
  },
  {
    id: 'accessibility',
    icon: Layers,
    name: 'Accessibility AI',
    description: 'WCAG 2.1 AA compliance — ARIA labels, contrast ratios, keyboard navigation, focus order, and screen reader support.',
    status: 'live',
    category: 'Accessibility',
    color: 'text-teal-400',
    glowColor: '#14b8a6',
  },
  {
    id: 'mobile',
    icon: Smartphone,
    name: 'Mobile Responsive Audit',
    description: 'Multi-viewport rendering at 375px, 768px, 1024px, 1440px — detecting overflow, hidden text, and broken layouts.',
    status: 'live',
    category: 'UX & Growth',
    color: 'text-cyan-400',
    glowColor: '#06b6d4',
  },
  {
    id: 'visual-regression',
    icon: Diff,
    name: 'Visual Regression',
    description: 'Before/after screenshot comparison to catch broken padding, misaligned buttons, and hidden content regressions.',
    status: 'live',
    category: 'Testing',
    color: 'text-indigo-400',
    glowColor: '#6366f1',
  },
  {
    id: 'dependency',
    icon: Package,
    name: 'Dependency Audit',
    description: 'Outdated packages, CVE vulnerabilities, unused deps, and bundle size attribution per library.',
    status: 'live',
    category: 'Code Quality',
    color: 'text-yellow-400',
    glowColor: '#eab308',
  },
  {
    id: 'deployment',
    icon: Rocket,
    name: 'Deployment Audit',
    description: 'Gzip/Brotli compression, CDN usage, HTTP/2 support, cache headers, image formats, and font display settings.',
    status: 'live',
    category: 'Performance',
    color: 'text-rose-300',
    glowColor: '#fda4af',
  },
];

const STATUS_CONFIG = {
  live: { label: 'Live', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-400' },
  beta: { label: 'Beta', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dot: 'bg-amber-400' },
  coming_soon: { label: 'Coming Soon', classes: 'bg-[#1f2228] text-[#474747] border-[#1f2228]', dot: 'bg-[#474747]' },
};

export default function AuditHubPage() {
  const liveCount = AUDIT_FEATURES.filter(f => f.status === 'live').length;
  const betaCount = AUDIT_FEATURES.filter(f => f.status === 'beta').length;
  const soonCount = AUDIT_FEATURES.filter(f => f.status === 'coming_soon').length;

  const categories = [...new Set(AUDIT_FEATURES.map(f => f.category))];

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto px-4 md:px-0">

      {/* Header */}
      <div className="flex flex-col gap-2">
        <Link href="/dashboard" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[1.4px] text-[#7d8187] hover:text-white uppercase transition mb-2 w-fit">
          <ArrowLeft className="h-3 w-3" /> Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-[#ff6308]/10 border border-[#ff6308]/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5 text-[#ff6308]" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Production Readiness Platform</span>
            </div>
            <h1 className="font-sans font-normal text-white text-xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
              All Audit Modules
            </h1>
            <p className="text-gray-400 text-xs font-sans mt-0.5">
              {liveCount} live · {betaCount} beta · {soonCount} coming soon
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Live Audits', count: liveCount, color: 'text-emerald-400', icon: CheckCircle2 },
          { label: 'In Beta', count: betaCount, color: 'text-amber-400', icon: Clock },
          { label: 'Coming Soon', count: soonCount, color: 'text-[#474747]', icon: Rocket },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className="border border-[#1f2228] bg-[#0c0c0b] p-4 flex flex-col gap-1">
            <Icon className={`h-4 w-4 ${color} mb-1`} />
            <div className={`font-sans text-2xl font-light ${color}`}>{count}</div>
            <div className="font-mono text-[9px] text-[#474747] uppercase tracking-wider">{label}</div>
          </div>
        ))}
      </div>

      {/* Feature Grid by category */}
      {categories.map(category => (
        <div key={category}>
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">{category}</span>
            <div className="flex-1 h-px bg-[#1f2228]" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUDIT_FEATURES.filter(f => f.category === category).map((feature) => {
              const Icon = feature.icon;
              const status = STATUS_CONFIG[feature.status];
              const isAvailable = feature.status !== 'coming_soon';
              const href = feature.id === 'compare' ? '/compare' : `/audits/${feature.id}`;

              const cardContent = (
                <div
                  className={`relative border border-[#1f2228] p-5 flex flex-col gap-3 transition-all duration-300 h-full ${
                    isAvailable
                      ? 'bg-[#0c0c0b] hover:border-[#ff6308]/30 hover:bg-[#0f0f0e] cursor-pointer'
                      : 'bg-[#0a0a09] opacity-60'
                  }`}
                >
                  {/* Glow for available features */}
                  {isAvailable && (
                    <div
                      className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{ background: `radial-gradient(ellipse at top right, ${feature.glowColor}08, transparent 70%)` }}
                    />
                  )}

                  <div className="relative flex items-start justify-between gap-2">
                    <div
                      className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${feature.glowColor}15`, border: `1px solid ${feature.glowColor}30` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: feature.glowColor }} />
                    </div>
                    <span className={`font-mono text-[8px] tracking-[0.8px] uppercase px-2 py-0.5 rounded-full border flex items-center gap-1 ${status.classes}`}>
                      <span className={`h-1 w-1 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="text-white font-sans text-sm font-semibold tracking-[-0.01em] mb-1">{feature.name}</h3>
                    <p className="text-[#7d8187] text-xs leading-relaxed">{feature.description}</p>
                  </div>

                  {isAvailable && (
                    <div className="relative flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] text-[#ff6308]/70 uppercase hover:text-[#ff6308] transition-colors mt-auto">
                      Run this audit <ArrowRight className="h-3 w-3" />
                    </div>
                  )}
                </div>
              );

              if (isAvailable) {
                return (
                  <Link key={feature.id} href={href}>
                    {cardContent}
                  </Link>
                );
              }

              return (
                <div key={feature.id}>
                  {cardContent}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Quick links */}
      <div className="border-t border-[#1f2228] pt-6 flex items-center gap-4 flex-wrap">
        <Link href="/prompts" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase text-[#7d8187] hover:text-white transition">
          <BookOpen className="h-3.5 w-3.5" /> Prompt Library
        </Link>
        <Link href="/compare" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase text-[#7d8187] hover:text-white transition">
          <Diff className="h-3.5 w-3.5" /> Competitor Benchmark
        </Link>
        <Link href="/dashboard" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.8px] uppercase text-[#7d8187] hover:text-white transition">
          <TrendingUp className="h-3.5 w-3.5" /> Dashboard
        </Link>
      </div>
    </div>
  );
}
