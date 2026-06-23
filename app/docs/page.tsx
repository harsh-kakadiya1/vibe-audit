'use client';

import React from 'react';
import Link from 'next/link';
import PublicLayout from '../../components/layout/PublicLayout';

export default function DocsPage() {
  return (
    <PublicLayout>
      <div className="max-w-[1000px] mx-auto px-4 sm:px-8 py-20 sm:py-32 flex flex-col md:flex-row gap-12">
        {/* Navigation Sidebar */}
        <aside className="md:w-64 shrink-0 flex flex-col gap-6 border-r border-[#1f2228]/60 pr-8">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#474747] uppercase">Overview</span>
            <Link href="#getting-started" className="text-white text-sm font-medium hover:text-[#2563eb] transition-colors">Getting Started</Link>
            <Link href="#crawler-behavior" className="text-[#7d8187] text-sm hover:text-white transition-colors">Crawler Behavior</Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#474747] uppercase">Vulnerabilities</span>
            <Link href="#credential-exposure" className="text-[#7d8187] text-sm hover:text-white transition-colors">Credential Exposure</Link>
            <Link href="#geo-compliance" className="text-[#7d8187] text-sm hover:text-white transition-colors">GEO SEO Compliance</Link>
          </div>
        </aside>

        {/* Content Area */}
        <article className="flex-1 max-w-[650px] leading-relaxed">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit Docs
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-8">
            Developer Documentation
          </h1>

          <section id="getting-started" className="mb-12">
            <h2 className="text-xl font-bold text-white mb-4">Getting Started</h2>
            <p className="text-[#7d8187] text-sm mb-4">
              VibeAudit provides continuous scanning of vibe-coded application deployments. To initiate your first audit:
            </p>
            <ol className="list-decimal pl-5 text-[#7d8187] text-sm flex flex-col gap-2.5 mb-6">
              <li>Enter your website URL in the landing page search bar or within your dashboard.</li>
              <li>Select your preferred model: <strong>ThinkFast</strong> (lightweight, ~5 seconds) or <strong>ThinkDeep</strong> (full scans including geo headers, ~20 seconds).</li>
              <li>Review the generated report showing detailed scores and click on any specific issue card to fetch step-by-step AI fix prompts.</li>
            </ol>
          </section>

          <section id="crawler-behavior" className="mb-12 border-t border-[#1f2228]/50 pt-8">
            <h2 className="text-xl font-bold text-white mb-4">Crawler Behavior</h2>
            <p className="text-[#7d8187] text-sm mb-4">
              VibeAudit utilizes headless browser clusters to dynamically traverse route matrices. By default:
            </p>
            <ul className="list-disc pl-5 text-[#7d8187] text-sm flex flex-col gap-2.5">
              <li><strong>ThinkFast</strong>: Crawls up to 5 main pages, skipping heavy GEO firewall diagnostics to return results instantly.</li>
              <li><strong>ThinkDeep</strong>: Crawls up to 20 pages, inspecting HTTP response headers, CDN configurations, and index blocking instructions globally.</li>
            </ul>
          </section>

          <section id="credential-exposure" className="mb-12 border-t border-[#1f2228]/50 pt-8">
            <h2 className="text-xl font-bold text-white mb-4">Credential Exposure</h2>
            <p className="text-[#7d8187] text-sm mb-4">
              Our analyzer searches compiled client scripts, HTML attributes, and source maps for patterns matching database passwords, Supabase keys, Stripe keys, and custom authorization headers. If a vulnerability is found, an exact prompt configuration is supplied to migrate the credential into a secure endpoint.
            </p>
          </section>

          <section id="geo-compliance" className="mb-12 border-t border-[#1f2228]/50 pt-8">
            <h2 className="text-xl font-bold text-white mb-4">GEO SEO Compliance</h2>
            <p className="text-[#7d8187] text-sm mb-4">
              Search engine crawlers and users see different headers or redirect loops depending on where the DNS queries originate. This is especially true for vibe-coded applications deployed on serverless edges without proper regional testing.
            </p>
            <p className="text-[#7d8187] text-sm mb-4">
              Our <strong>ThinkDeep</strong> model routes page crawls through a distributed network of global proxies (including US, EU, and Asia Pacific locations) to verify:
            </p>
            <ul className="list-disc pl-5 text-[#7d8187] text-sm flex flex-col gap-2.5 mb-4">
              <li><strong>SEO Cloaking</strong>: Ensures search engine bots from any region receive the same semantic HTML tags and meta structures as real users.</li>
              <li><strong>GDPR Consent Blocks</strong>: Verifies that required cookie flags, script loading restrictions, and regional policy modals trigger correctly for EU traffic.</li>
              <li><strong>Regional Firewalls</strong>: Flags accidental CDN blocklists that reject crawlers or clients operating in specific countries.</li>
            </ul>
            <p className="text-[#7d8187] text-sm">
              If regional discrepancy is detected, VibeAudit generates an Edge Middleware fix prompt to unify headers and resolve redirection blocks seamlessly.
            </p>
          </section>
        </article>
      </div>
    </PublicLayout>
  );
}
