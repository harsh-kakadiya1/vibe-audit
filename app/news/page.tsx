'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

const NEWS_ITEMS = [
  {
    version: 'v1.0.8',
    title: 'Model Selector Integration (ThinkFast & ThinkDeep)',
    date: 'June 23, 2026',
    description: 'Introducing granular control over scan velocity. Bypassed heavyweight geo scraping operations in ThinkFast to return core compliance status in under 5 seconds.',
  },
  {
    version: 'v1.0.4',
    title: 'Neon Postgres Adapter Upgrade',
    date: 'June 19, 2026',
    description: 'Fully decoupled static supabase checks and integrated Neon DB pools for lightning fast query speeds and immediate scan queue response.',
  },
  {
    version: 'v1.0.0',
    title: 'VibeAudit Public Beta Launch',
    date: 'June 10, 2026',
    description: 'Released the core engine of VibeAudit. Complete client-side leak analysis, security scoring matrices, and automated AI code repair instructions.',
  },
];

export default function NewsPage() {
  return (
    <PublicLayout>
      <div className="max-w-[800px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit News & Updates
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            System Updates & Advisories
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            Stay up to date with the latest scanner updates, crawler rule releases, and platform enhancements.
          </p>
        </div>

        {/* Timeline */}
        <div className="flex flex-col gap-12 border-l border-[#1f2228] pl-6 ml-4">
          {NEWS_ITEMS.map((item, idx) => (
            <div key={idx} className="relative">
              {/* Dot */}
              <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#2563eb] border-4 border-[#0c0c0b]" />

              <div className="flex items-center gap-3 font-mono text-[9px] tracking-[1px] uppercase text-[#474747] mb-2">
                <span className="text-white bg-[#141619] border border-[#1f2228] px-2 py-0.5 rounded font-bold">{item.version}</span>
                <span>•</span>
                <span>{item.date}</span>
              </div>
              <h3 className="text-white text-base font-semibold font-sans mb-3">{item.title}</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed max-w-[600px]">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
