'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ShieldCheck, Search, Globe, Zap, Lock, Eye, BarChart3,
  ArrowRight, Copy, Check, ChevronRight
} from 'lucide-react';
import PublicLayout from '../../../../components/layout/PublicLayout';
import { METRICS_DATA, MetricDoc } from '../../../../lib/docs/metricsData';

const ICONS: Record<string, React.ElementType> = {
  ShieldCheck,
  Search,
  Globe,
  Zap,
  Lock,
  Eye,
  BarChart3,
};

export default function MetricDetailPage() {
  const params = useParams();
  const rawMetric = (params?.metric as string) || 'security';
  const metricKey = rawMetric.toLowerCase();

  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'calculation' | 'problems' | 'standard' | 'checklist'>('overview');

  const metric: MetricDoc = METRICS_DATA[metricKey] || METRICS_DATA.security;
  const IconComponent = ICONS[metric.iconName] || BarChart3;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const allMetrics = Object.values(METRICS_DATA);

  return (
    <PublicLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col gap-10">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase">
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
          <ChevronRight className="h-3 w-3 text-[#2a2c33]" />
          <Link href="/docs/metrics" className="hover:text-white transition-colors">Metrics & Scoring</Link>
          <ChevronRight className="h-3 w-3 text-[#2a2c33]" />
          <span className="text-[#ff6308]">{metric.title}</span>
        </div>

        {/* ─── Hero Header (Landing Page console style, cornery, zero cheap glow) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-10 rounded-none relative">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex items-start gap-6">
              {/* Cornery Icon box */}
              <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-none border border-[#1f2228] bg-[#111316] flex items-center justify-center shrink-0">
                <IconComponent className="h-7 w-7 sm:h-8 sm:w-8 text-[#ff6308]" />
              </div>

              <div className="flex flex-col items-start text-left">
                {/* Eyebrow badge matching landing page */}
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-black/60 px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
                  <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
                    {metric.category} · {metric.weight}
                  </span>
                </div>

                <h1 className="font-sans font-normal text-white text-2xl sm:text-4xl tracking-[-0.03em] leading-tight">
                  {metric.title}
                </h1>
                
                <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-[#7d8187] max-w-2xl">
                  {metric.subtitle}
                </p>
              </div>
            </div>

            {/* Quick Actions (matching landing page CTA style) */}
            <div className="flex sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
              <Link
                href="/dashboard"
                className="rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-semibold text-[12px] px-5 py-2 transition-colors text-center whitespace-nowrap"
              >
                Audit your site ↗
              </Link>
              <Link
                href="/docs/metrics"
                className="rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white font-sans text-[12px] px-4 py-2 transition-all text-center whitespace-nowrap"
              >
                All 7 metrics guides
              </Link>
            </div>
          </div>

          {/* Metric Switcher Strip (Cornery, sharp border divide) */}
          <div className="mt-8 pt-6 border-t border-[#1f2228] flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase mr-2">Switch Metric:</span>
            {allMetrics.map((m) => {
              const isSelected = m.slug === metric.slug;
              const MIcon = ICONS[m.iconName] || BarChart3;
              return (
                <Link
                  key={m.slug}
                  href={`/docs/metrics/${m.slug}`}
                  className={`px-3 py-1.5 text-[11px] font-mono tracking-tight flex items-center gap-1.5 transition-all rounded-none border ${
                    isSelected
                      ? 'border-[#ff6308] bg-[#ff6308]/10 text-white font-bold'
                      : 'border-[#1f2228] bg-[#0c0c0b] text-[#7d8187] hover:border-[#474747] hover:text-white'
                  }`}
                >
                  <MIcon className={`h-3 w-3 ${isSelected ? 'text-[#ff6308]' : 'text-[#7d8187]'}`} />
                  <span>{m.title.replace(' Score', '').replace(' Grade', '')}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ─── Tabs Navigation (Razor-sharp technical bar) ─── */}
        <div className="border-b border-[#1f2228] flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
          {[
            { id: 'overview', label: '01. Why It Matters' },
            { id: 'calculation', label: '02. How We Calculate' },
            { id: 'problems', label: '03. Common Problems' },
            { id: 'standard', label: '04. Benchmark Standard' },
            { id: 'checklist', label: '05. Checklist & Code Fixes' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-4 font-mono text-[10px] sm:text-[11px] tracking-[1.4px] uppercase transition-all border-b-2 whitespace-nowrap cursor-pointer rounded-none ${
                activeTab === tab.id
                  ? 'border-[#ff6308] text-white font-bold bg-[#141619]/40'
                  : 'border-transparent text-[#7d8187] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── TAB 1: Overview & Why It Matters ─── */}
        {activeTab === 'overview' && (
          <section className="flex flex-col gap-8 animate-in fade-in duration-150">
            <div>
              <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Core Significance ]</span>
              <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
                Why {metric.title} matters and what it measures
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-3xl">
                {metric.shortDescription} Understanding and securing this vector is essential to prevent vulnerabilities, preserve brand integrity, and pass production audits.
              </p>
            </div>

            {/* Cornery 3-column grid matching landing page style */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
              {metric.whyItMatters.map((item, idx) => (
                <div 
                  key={idx}
                  className="p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-[#121316]/50 transition-colors rounded-none"
                >
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308]/85 uppercase font-medium">
                      0{idx + 1} — Risk Impact
                    </span>
                    <h3 className="font-sans font-normal text-white text-lg tracking-[-0.02em] leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-sans text-[13.5px] leading-relaxed text-[#7d8187]">
                      {item.description}
                    </p>
                  </div>
                  {item.stat && (
                    <div className="pt-4 border-t border-[#1f2228] font-mono text-[10px] tracking-tight text-[#ff6308]/90">
                      ★ {item.stat}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Callout Strip matching landing page authenticated crawling announcement */}
            <div className="border border-[#1f2228] bg-[#0e0f12]/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-none">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">Calculation Breakdown</span>
                <span className="font-sans text-[13px] text-white">Curious how the engine calculates point deductions?</span>
                <span className="font-sans text-[12px] text-[#7d8187]">Review starting scores, critical tiers, and formula weighting.</span>
              </div>
              <button
                onClick={() => setActiveTab('calculation')}
                className="rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white font-sans text-[12px] px-4 py-1.5 transition-all whitespace-nowrap cursor-pointer shrink-0"
              >
                View scoring formula ↗
              </button>
            </div>
          </section>
        )}

        {/* ─── TAB 2: How We Calculate The Score ─── */}
        {activeTab === 'calculation' && (
          <section className="flex flex-col gap-8 animate-in fade-in duration-150">
            <div>
              <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Algorithmic Formula ]</span>
              <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
                Calculation methodology & point deductions
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-3xl">
                {metric.howCalculated.summary}
              </p>
            </div>

            {/* Technical Formula Box */}
            <div className="border border-[#1f2228] bg-black/40 p-5 font-mono text-xs text-gray-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-none">
              <div className="flex items-center gap-3">
                <span className="text-[#ff6308] font-bold">[FORMULA]:</span>
                <span className="text-white">{metric.howCalculated.formula}</span>
              </div>
              <span className="font-mono text-[10px] uppercase text-[#ff6308] border border-[#ff6308]/30 px-2 py-0.5 bg-[#ff6308]/10 rounded-none shrink-0">
                Baseline: {metric.howCalculated.startingScore} pts
              </span>
            </div>

            {/* Severity Deductions Table (Crisp cornery border structure) */}
            <div className="border border-[#1f2228] bg-[#0c0c0b] rounded-none overflow-hidden">
              <div className="px-6 py-3.5 border-b border-[#1f2228] bg-[#0e0f12]/60 flex items-center justify-between font-mono text-[10px] uppercase tracking-[1.4px]">
                <span className="text-[#474747]">Severity Level</span>
                <span className="text-[#ff6308]">Point Deduction</span>
              </div>
              <div className="divide-y divide-[#1f2228]">
                {metric.howCalculated.severityDeductions.map((deduction, idx) => (
                  <div key={idx} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#121316]/40 transition-colors">
                    <div className="flex items-start gap-4">
                      <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-[1.2px] border rounded-none shrink-0 ${
                        deduction.severity === 'Critical' ? 'border-rose-500/40 text-rose-400 bg-rose-500/10' :
                        deduction.severity === 'High' ? 'border-orange-500/40 text-orange-400 bg-orange-500/10' :
                        deduction.severity === 'Medium' ? 'border-amber-500/40 text-amber-400 bg-amber-500/10' :
                        'border-neutral-700 text-neutral-300 bg-neutral-900'
                      }`}>
                        {deduction.severity}
                      </span>
                      <p className="font-sans text-[13px] text-[#7d8187] leading-relaxed">
                        {deduction.description}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-rose-400 font-bold shrink-0 sm:text-right">
                      {deduction.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ─── TAB 3: Common Problems ─── */}
        {activeTab === 'problems' && (
          <section className="flex flex-col gap-8 animate-in fade-in duration-150">
            <div>
              <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Detected Anomalies ]</span>
              <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
                Frequently identified bugs & vulnerability patterns
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-3xl">
                These flaws are routinely discovered in vibe-coded, AI-generated applications due to omission of backend verification or misconfigured environment variables.
              </p>
            </div>

            {/* Cornery Grid matching landing page feature cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
              {metric.commonProblems.map((problem, idx) => (
                <div 
                  key={idx}
                  className="p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-[#121316]/50 transition-colors rounded-none border-b border-[#1f2228]"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-[1.2px] border rounded-none ${
                        problem.severity === 'critical' ? 'border-rose-500/40 text-rose-400 bg-rose-500/10' :
                        problem.severity === 'high' ? 'border-orange-500/40 text-orange-400 bg-orange-500/10' :
                        problem.severity === 'medium' ? 'border-amber-500/40 text-amber-400 bg-amber-500/10' :
                        'border-neutral-700 text-neutral-300 bg-neutral-900'
                      }`}>
                        {problem.severity} severity
                      </span>
                      <span className="font-mono text-[10px] text-[#ff6308] truncate max-w-[200px]">
                        {problem.impact}
                      </span>
                    </div>

                    <h3 className="font-sans font-normal text-white text-lg tracking-[-0.02em] leading-snug">
                      {problem.title}
                    </h3>

                    <p className="font-sans text-[13px] leading-relaxed text-[#7d8187]">
                      {problem.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1f2228] flex items-center justify-between font-mono text-[10px] text-[#474747]">
                    <span>Flagged by VibeAudit Engine</span>
                    <button 
                      onClick={() => setActiveTab('checklist')}
                      className="text-white hover:text-[#ff6308] transition-colors cursor-pointer"
                    >
                      Remediation ↗
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── TAB 4: What Site Needs To Be ─── */}
        {activeTab === 'standard' && (
          <section className="flex flex-col gap-8 animate-in fade-in duration-150">
            <div>
              <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Production Standard ]</span>
              <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
                What a site actually needs to be: The benchmark
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-3xl">
                To achieve a 90–100 score in {metric.title}, your web architecture must satisfy these precise operational benchmarks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
              {metric.whatSiteNeedsToBe.map((req, idx) => (
                <div 
                  key={idx}
                  className="p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-[#121316]/50 transition-colors rounded-none border-b border-[#1f2228]"
                >
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-medium">
                      0{idx + 1} — Criterion
                    </span>

                    <h3 className="font-sans font-normal text-white text-lg tracking-[-0.02em] leading-snug">
                      {req.title}
                    </h3>

                    <p className="font-sans text-[13px] leading-relaxed text-[#7d8187]">
                      {req.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1f2228] flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#474747] uppercase">Requirement:</span>
                    <span className="text-white border border-[#1f2228] px-2 py-0.5 bg-black">
                      {req.requirement}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── TAB 5: Checklist & Code Fixes ─── */}
        {activeTab === 'checklist' && (
          <section className="flex flex-col gap-8 animate-in fade-in duration-150">
            <div>
              <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Actionable Roadmap ]</span>
              <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
                Pre-deployment checklist & copyable code fixes
              </h2>
              <p className="mt-2 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-3xl">
                Inspect these items before deploying. Copy the production-ready code snippet into your application.
              </p>
            </div>

            {/* Checklist Box */}
            <div className="border border-[#1f2228] bg-[#0c0c0b] divide-y divide-[#1f2228] rounded-none">
              {metric.bestPracticesChecklist.map((item, idx) => (
                <div key={item.id} className="p-5 flex items-start gap-4 hover:bg-[#121316]/30 transition-colors">
                  <div className="font-mono text-[10px] text-[#ff6308] border border-[#1f2228] bg-black px-2 py-0.5 shrink-0 rounded-none">
                    0{idx + 1}
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-sans text-sm font-medium text-white">{item.title}</h4>
                    <p className="font-sans text-xs text-[#7d8187] leading-relaxed">{item.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Code Snippet Box (matching landing page prompt container) */}
            {metric.codeSnippet && (
              <div className="border border-[#1f2228] bg-black/40 rounded-none overflow-hidden font-mono shadow-xl">
                <div className="px-5 py-3 border-b border-[#1f2228] bg-black/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[#ff6308] font-bold">{metric.codeSnippet.filename}</span>
                    <span className="text-[#474747] text-[10px]">· {metric.codeSnippet.title}</span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(metric.codeSnippet!.code)}
                    className="rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white text-[11px] px-3.5 py-1 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Code ↗</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-6 text-[12px] font-mono text-gray-300 overflow-x-auto leading-relaxed bg-[#0c0c0b]">
                  <code>{metric.codeSnippet.code}</code>
                </pre>
              </div>
            )}
          </section>
        )}

        {/* ─── Bottom CTA Strip (matching landing page CTA) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 rounded-none">
          <div className="flex flex-col gap-1 max-w-xl">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">Continuous Scanning</span>
            <h3 className="font-sans font-normal text-white text-2xl tracking-tight">
              Audit your site's {metric.title} now
            </h3>
            <p className="font-sans text-[13.5px] text-[#7d8187] mt-1 leading-relaxed">
              Identify secret key leaks, header omissions, and performance bottlenecks. Get actionable 1-click AI fix prompts.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-semibold text-[12.5px] px-6 py-2.5 transition-colors whitespace-nowrap shrink-0"
          >
            Launch audit ↗
          </Link>
        </div>

      </div>
    </PublicLayout>
  );
}
