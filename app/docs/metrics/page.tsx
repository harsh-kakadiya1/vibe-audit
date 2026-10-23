'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Search, Globe, Zap, Lock, Eye, BarChart3,
  ArrowRight, ChevronRight
} from 'lucide-react';
import PublicLayout from '../../../components/layout/PublicLayout';
import { METRICS_DATA } from '../../../lib/docs/metricsData';

const ICONS: Record<string, React.ElementType> = {
  ShieldCheck,
  Search,
  Globe,
  Zap,
  Lock,
  Eye,
  BarChart3,
};

export default function MetricsIndexPage() {
  const metricsList = Object.values(METRICS_DATA);

  return (
    <PublicLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col gap-10">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase">
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
          <ChevronRight className="h-3 w-3 text-[#2a2c33]" />
          <span className="text-[#ff6308]">Metrics & Scoring Methodology</span>
        </div>

        {/* ─── Hero Section (Landing page style, cornery, zero cheap glow) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-10 rounded-none relative">
          <div className="flex flex-col items-start max-w-3xl">
            {/* Eyebrow badge matching landing page */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-black/60 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
                Audit Standards · 7 Core Vectors
              </span>
            </div>

            <h1 className="font-sans font-normal text-white text-3xl sm:text-5xl tracking-[-0.03em] leading-tight">
              Scoring Methodology & Metrics
            </h1>

            <p className="mt-3 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-2xl">
              Every production web application is continuously evaluated across 7 architectural vectors. Review the scoring criteria, algorithmic formulas, and exact benchmark requirements for an A Grade.
            </p>
          </div>
        </div>

        {/* ─── Metrics Grid (Cornery, sharp border divide matching landing page features) ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
          {metricsList.map((m, idx) => {
            const Icon = ICONS[m.iconName] || BarChart3;
            return (
              <Link
                key={m.slug}
                href={`/docs/metrics/${m.slug}`}
                className="p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-[#121316]/50 transition-colors rounded-none border-b border-[#1f2228] group"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 border border-[#1f2228] bg-[#111316] flex items-center justify-center rounded-none group-hover:border-[#ff6308]/40 transition-colors">
                      <Icon className="h-5 w-5 text-[#ff6308]" />
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[1.2px] text-[#ff6308] border border-[#ff6308]/30 px-2 py-0.5 bg-[#ff6308]/10 rounded-none">
                      {m.weight}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-sans font-normal text-white text-xl tracking-[-0.02em] group-hover:text-[#ff6308] transition-colors">
                      {m.title}
                    </h3>
                    <p className="mt-2 font-sans text-[13px] leading-relaxed text-[#7d8187] line-clamp-3">
                      {m.shortDescription}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1f2228] flex flex-col gap-1.5">
                    <span className="font-mono text-[9px] uppercase tracking-[1.4px] text-[#474747]">Core Checks:</span>
                    <ul className="space-y-1">
                      {m.tooltipPoints.slice(0, 2).map((pt, i) => (
                        <li key={i} className="font-sans text-[12px] text-[#7d8187] flex items-start gap-1.5 truncate">
                          <span className="text-[#ff6308]">•</span>
                          <span className="truncate">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1f2228] flex items-center justify-between font-sans text-[12px] text-[#7d8187] group-hover:text-white transition-colors">
                  <span>Explore guide</span>
                  <span className="text-[#ff6308] group-hover:translate-x-1 transition-transform">↗</span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ─── Global Synthesis Box (Landing page workflow box style) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-7 sm:p-9 rounded-none flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">Composite Formula</span>
            <h2 className="font-sans font-normal text-white text-lg tracking-[-0.02em]">How the Overall Grade is Synthesized</h2>
            <p className="font-sans text-[13px] text-[#7d8187]">The overall launch health grade is a mathematically weighted synthesis of all 8 audit vectors.</p>
          </div>

          <div className="border border-[#1f2228] bg-black/50 p-4 font-mono text-[11px] text-gray-300 overflow-x-auto leading-relaxed rounded-none">
            Overall = (Security × 0.25) + (Performance × 0.13) + (SEO × 0.12) + (GEO × 0.12) + (GDPR × 0.10) + (Accessibility × 0.10) + (Conversion × 0.10) + (Hallucination × 0.08)
          </div>
        </div>

      </div>
    </PublicLayout>
  );
}
