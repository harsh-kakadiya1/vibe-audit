'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Globe, Shield, Search, Terminal, ArrowRight, CheckCircle2,
  Lock, Sparkles, Cpu, Layers, Zap, Eye, ChevronRight, Server, FileCode, Check
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function HowItWorksPage() {
  const [activeStep, setActiveStep] = useState<number>(1);

  const PIPELINE_STEPS = [
    {
      step: '01',
      title: 'Target URL Ingestion & Proxy Dispatch',
      shortTitle: 'Ingestion & DNS',
      tag: 'Step 01 — Gateway & Discovery',
      icon: Globe,
      summary: 'Target validation, hostname safety checks, and routing through globally distributed headless crawler clusters.',
      details: [
        'Validates target protocol (HTTPS/HTTP), resolves DNS A/AAAA records, and checks SSRF safety.',
        'Initializes an ephemeral headless browser sandbox context with dedicated user-agent signatures.',
        'Routes traffic through distributed global edge proxies to identify region-specific firewall blocks and CDN redirects.'
      ],
      techNote: 'DNS Resolution · Headless Sandbox · Edge Routing'
    },
    {
      step: '02',
      title: 'Headless Dynamic Crawling & Route Mapping',
      shortTitle: 'Dynamic Crawl',
      tag: 'Step 02 — DOM Traversal',
      icon: Terminal,
      summary: 'Dynamic execution of client-side JavaScript, rendering modern SPAs (Next.js, Vite, React, Vue, Svelte).',
      details: [
        'Executes full client JavaScript hydration, waiting for network idle state to capture dynamically rendered components.',
        'Recursively discovers internal navigation links (<a href="...">) to assemble a complete route matrix of your site.',
        'Extracts page metadata, rendered DOM trees, CSS stylesheets, and referenced script bundles without modifying any server state.'
      ],
      techNote: 'Client Hydration · Route Matrix Discovery · Ephemeral Session'
    },
    {
      step: '03',
      title: 'Script Decompilation & Secret Entropy Scan',
      shortTitle: 'Secret Scanning',
      tag: 'Step 03 — Static Security Audit',
      icon: Shield,
      summary: 'Deep static analysis of compiled webpack/vite bundles and source maps for hardcoded credentials and API keys.',
      details: [
        'Parses all loaded JavaScript chunks, client-side bundles, and inline script tags.',
        'Executes high-entropy pattern matching across 20+ credential formats (OpenAI sk-*, Stripe sk_live_*, AWS AKIA*, Supabase service keys, Firebase tokens).',
        'Flags accidental exposure caused by NEXT_PUBLIC_ or VITE_ variable prefixing in client codebases.'
      ],
      techNote: 'High-Entropy Regex · Bundle Decompilation · 20+ Secret Signatures'
    },
    {
      step: '04',
      title: 'Response Headers & Defense-in-Depth Verification',
      shortTitle: 'Header Telemetry',
      tag: 'Step 04 — Infrastructure Hardening',
      icon: Server,
      summary: 'Analysis of HTTP response headers to ensure protection against XSS, clickjacking, and session hijacking.',
      details: [
        'Verifies presence and strictness of Content-Security-Policy (CSP) directives.',
        'Checks HSTS (Strict-Transport-Security) preload headers, X-Frame-Options: DENY, and X-Content-Type-Options: nosniff.',
        'Inspects Cross-Origin Resource Sharing (CORS) access-control headers for wildcard (*) credential vulnerabilities.',
        'Audits authentication cookie flags: HttpOnly, Secure, and SameSite=Lax/Strict.'
      ],
      techNote: 'CSP Directives · HSTS Verification · Cookie Flag Telemetry'
    },
    {
      step: '05',
      title: 'GEO & Search Engine Visibility Verification',
      shortTitle: 'GEO & AI Search',
      tag: 'Step 05 — Search & AI Discoverability',
      icon: Search,
      summary: 'Audits indexing readiness for traditional search engines (Google) and AI answer engines (ChatGPT, Perplexity, Gemini).',
      details: [
        'Checks for valid /llms.txt and /llms-full.txt files at the domain root for LLM documentation ingestion.',
        'Validates robots.txt rules to ensure reputable AI bots (GPTBot, PerplexityBot, ClaudeBot) are not inadvertently blocked.',
        'Parses Schema.org JSON-LD structured data (Organization, SoftwareApplication, FAQPage, Article).',
        'Validates OpenGraph and Twitter social share cards (1200x630 preview assets).'
      ],
      techNote: 'llms.txt Specification · AI Bot Directives · Schema.org JSON-LD'
    },
    {
      step: '06',
      title: 'AI Fix Prompt Generation & Synthesis',
      shortTitle: 'AI Fix Prompts',
      tag: 'Step 06 — 1-Click Code Remediation',
      icon: Sparkles,
      summary: 'Translates all identified vulnerabilities and anomalies into precise, framework-aware copy-paste fix prompts.',
      details: [
        'Maps every detected issue to specific file paths (e.g. app/layout.tsx, middleware.ts, next.config.ts).',
        'Generates tailored fix prompts ready to paste directly into Cursor Composer (Ctrl+I), GitHub Copilot, or Bolt.',
        'Offers Merged Multi-Issue Prompting to patch dozens of security, SEO, and performance bugs in a single unified pass.'
      ],
      techNote: 'File-Path Resolution · Cursor Composer · Merged Multi-Issue Prompts'
    },
  ];

  return (
    <PublicLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-16 flex flex-col gap-12 font-sans">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[1.4px] text-[#474747] uppercase">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3 text-[#2a2c33]" />
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
          <ChevronRight className="h-3 w-3 text-[#2a2c33]" />
          <span className="text-[#ff6308]">How It Works</span>
        </div>

        {/* ─── Hero Header (Landing page console style, cornery, zero cheap glow) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-10 rounded-none relative">
          <div className="flex flex-col items-start max-w-3xl">
            {/* Eyebrow badge matching landing page */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-black/60 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
                Under The Hood · Engine Architecture
              </span>
            </div>

            <h1 className="font-sans font-normal text-white text-3xl sm:text-5xl tracking-[-0.03em] leading-tight">
              How VibeAudit Scans Your Website
            </h1>

            <p className="mt-3 font-sans text-[14px] leading-relaxed text-[#7d8187] max-w-2xl">
              VibeAudit combines isolated headless browser crawling, static JavaScript bundle decompilation, and edge header telemetry to analyze production readiness in seconds—without touching your databases or modifying live code.
            </p>
          </div>
        </div>

        {/* ─── High-Level Pipeline Flow (Visual Banner) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-5 sm:p-6 rounded-none flex flex-col gap-3">
          <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
            High-Level Scan Pipeline
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#1f2228] border border-[#1f2228] bg-black/40 rounded-none text-left">
            {PIPELINE_STEPS.map((s, idx) => (
              <button
                key={s.step}
                onClick={() => setActiveStep(idx + 1)}
                className={`p-3.5 flex flex-col gap-1 transition-colors text-left cursor-pointer rounded-none ${
                  activeStep === idx + 1
                    ? 'bg-[#141619] border-t-2 sm:border-t-0 sm:border-b-2 border-[#ff6308]'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className={`font-mono text-[9px] font-bold ${activeStep === idx + 1 ? 'text-[#ff6308]' : 'text-gray-500'}`}>
                  STAGE {s.step}
                </span>
                <span className="font-sans text-[11px] text-white font-medium truncate">
                  {s.shortTitle}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── Active Stage Deep-Dive Card (Cornery, sharp border divide) ─── */}
        {(() => {
          const current = PIPELINE_STEPS[activeStep - 1] || PIPELINE_STEPS[0];
          const Icon = current.icon;
          return (
            <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-10 rounded-none flex flex-col gap-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1f2228] pb-5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 border border-[#1f2228] bg-[#111316] flex items-center justify-center text-[#ff6308] rounded-none">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
                      {current.tag}
                    </span>
                    <h2 className="font-sans font-normal text-xl sm:text-2xl text-white tracking-[-0.02em]">
                      {current.title}
                    </h2>
                  </div>
                </div>

                <span className="font-mono text-[10px] text-gray-400 border border-[#1f2228] px-2.5 py-1 bg-black rounded-none shrink-0 self-start sm:self-auto">
                  {current.techNote}
                </span>
              </div>

              <p className="font-sans text-[14px] leading-relaxed text-gray-300">
                {current.summary}
              </p>

              <div className="border border-[#1f2228] bg-black/40 divide-y divide-[#1f2228] rounded-none">
                {current.details.map((point, i) => (
                  <div key={i} className="p-4 flex items-start gap-3">
                    <span className="font-mono text-[10px] text-[#ff6308] border border-[#1f2228] px-1.5 py-0.5 bg-black shrink-0">
                      0{i + 1}
                    </span>
                    <p className="font-sans text-[13px] text-[#7d8187] leading-relaxed">
                      {point}
                    </p>
                  </div>
                ))}
              </div>

              {/* Navigation buttons between stages */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={activeStep === 1}
                  onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
                  className="font-mono text-[11px] uppercase tracking-wider text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition cursor-pointer"
                >
                  ← Previous Stage
                </button>
                <button
                  disabled={activeStep === PIPELINE_STEPS.length}
                  onClick={() => setActiveStep(prev => Math.min(PIPELINE_STEPS.length, prev + 1))}
                  className="font-mono text-[11px] uppercase tracking-wider text-[#ff6308] hover:text-[#ff7b29] disabled:opacity-30 transition cursor-pointer"
                >
                  Next Stage →
                </button>
              </div>
            </div>
          );
        })()}

        {/* ─── 6 Pipeline Stages Grid (Landing page feature grid style) ─── */}
        <div>
          <div className="mb-6">
            <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Detailed Architecture ]</span>
            <h2 className="mt-2 font-sans font-normal text-white text-2xl sm:text-3xl tracking-[-0.025em]">
              The 6 Stages of Every Audit Run
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
            {PIPELINE_STEPS.map((stage) => {
              const Icon = stage.icon;
              return (
                <div 
                  key={stage.step}
                  className="p-7 sm:p-8 flex flex-col justify-between gap-6 hover:bg-[#121316]/40 transition-colors border-b border-[#1f2228] rounded-none"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="h-9 w-9 border border-[#1f2228] bg-[#111316] flex items-center justify-center text-[#ff6308] rounded-none">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-[1.2px] text-[#ff6308] border border-[#ff6308]/30 px-2 py-0.5 bg-[#ff6308]/10 rounded-none">
                        STAGE {stage.step}
                      </span>
                    </div>

                    <h3 className="font-sans font-normal text-white text-lg tracking-[-0.02em] leading-snug">
                      {stage.title}
                    </h3>

                    <p className="font-sans text-[13px] leading-relaxed text-[#7d8187]">
                      {stage.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1f2228] font-mono text-[10px] text-[#474747]">
                    {stage.techNote}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── Security, Safety & Privacy Guarantees ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-7 sm:p-10 rounded-none flex flex-col gap-6">
          <div>
            <span className="font-mono text-[10px] tracking-[1.6px] text-[#ff6308]/85 uppercase">[ Safety & Governance ]</span>
            <h2 className="mt-2 font-sans font-normal text-white text-2xl tracking-tight">
              Safety, Privacy & Sandboxing Principles
            </h2>
            <p className="mt-1 font-sans text-[13.5px] text-[#7d8187] max-w-2xl">
              We understand you are testing mission-critical deployments. VibeAudit adheres to strict automated security constraints:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-black/40 rounded-none">
            {[
              {
                title: '100% Read-Only Inspection',
                desc: 'Our crawler never triggers destructive database mutations, never submits dangerous form inputs, and performs passive audits strictly over public resources.'
              },
              {
                title: 'Zero Secrets Stored on Disk',
                desc: 'Credentials and auth tokens tested during Authenticated Crawls are held exclusively in ephemeral RAM during the run and purged upon completion.'
              },
              {
                title: 'Rate-Limit Aware & Courteous',
                desc: 'Crawlers respect origin throughput, throttle concurrency, and never exceed 3 parallel requests to protect your serverless functions from exhaustion.'
              }
            ].map((item, idx) => (
              <div key={idx} className="p-6 flex flex-col gap-2">
                <span className="font-mono text-[10px] text-[#ff6308] font-bold">✓ GUARANTEE 0{idx + 1}</span>
                <h4 className="font-sans text-white text-sm font-medium">{item.title}</h4>
                <p className="font-sans text-xs text-[#7d8187] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Bottom CTA Strip (matching landing page CTA) ─── */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 rounded-none">
          <div className="flex flex-col gap-1 max-w-xl">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">Launch Inspection</span>
            <h3 className="font-sans font-normal text-white text-2xl tracking-tight">
              Test your website's production readiness now
            </h3>
            <p className="font-sans text-[13.5px] text-[#7d8187] mt-1 leading-relaxed">
              Takes less than 15 seconds. Get instant score breakdowns across Security, SEO, GEO, Speed, Privacy, and Accessibility.
            </p>
          </div>
          <Link
            href="/#scan"
            className="rounded-full bg-white hover:bg-neutral-200 text-black font-sans font-semibold text-[12.5px] px-6 py-2.5 transition-colors whitespace-nowrap shrink-0"
          >
            Start free audit ↗
          </Link>
        </div>

      </div>
    </PublicLayout>
  );
}
