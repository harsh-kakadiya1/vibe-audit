'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

const MODULES = [
  {
    title: 'Credential Exposure Scanners',
    category: 'Security',
    description: 'Scans files, client bundles, and source maps for leaked environment variables, client API tokens, or hardcoded master access keys.',
    rulesCount: '48 Heuristics',
  },
  {
    title: 'Global GEO SEO Audit',
    category: 'SEO Compliance',
    description: 'Simulates crawler nodes across multiple global servers (USA, EU, APAC, Middle East) to locate localization and compliance blockades.',
    rulesCount: '12 Regional Scopes',
  },
  {
    title: 'Performance & Edge Analytics',
    category: 'Latency',
    description: 'Measures bundle weight, Time-to-First-Byte (TTFB), and Edge rendering blockages typical of dynamically built frameworks.',
    rulesCount: '8 Metrics',
  },
  {
    title: 'GDPR Cookie & Consent Tracker',
    category: 'Compliance',
    description: 'Verifies cookie settings, HTTPOnly configurations, script headers, and compliance with the EU cookie directives.',
    rulesCount: '14 Protocols',
  },
  {
    title: 'Accessibility Compliance',
    category: 'UX / A11y',
    description: 'Automated scan validating viewport configuration, element contrast, descriptive aria labels, and semantic document flow.',
    rulesCount: '25 Standard Rules',
  },
];

export default function FeaturesListPage() {
  return (
    <PublicLayout>
      <div className="max-w-[900px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit Engines
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Engineered for complete coverage.
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            VibeAudit runs static parsing, client-side simulations, and dynamic network interception. Our test coverage updates hourly as new frameworks and compliance rules emerge.
          </p>
        </div>

        {/* Modules List */}
        <div className="flex flex-col gap-6">
          {MODULES.map((mod, idx) => (
            <div
              key={idx}
              className="border border-[#1f2228] bg-[#0c0c0b] p-6 hover:border-[#ff6308]/40 transition-colors duration-300 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
            >
              <div>
                <div className="flex items-center gap-3 font-mono text-[9px] tracking-[1px] uppercase text-[#474747] mb-2">
                  <span>{mod.category}</span>
                </div>
                <h3 className="text-white text-base font-semibold font-sans mb-2">{mod.title}</h3>
                <p className="text-[#7d8187] text-sm leading-relaxed max-w-[550px]">{mod.description}</p>
              </div>
              <span className="shrink-0 font-mono text-[10px] tracking-[1px] border border-[#1f2228] bg-[#141619] text-[#7d8187] px-3 py-1.5 rounded-full">
                {mod.rulesCount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
