'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function ModelsPage() {
  return (
    <PublicLayout>
      <div className="max-w-[1000px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit Core Engines
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Audit Models &amp; Engines
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            Compare the diagnostic intelligence models available for auditing your deployments. Select the right speed, scope, and depth for your integration.
          </p>
        </div>

        {/* Models Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* ThinkFast 1.0 */}
          <div className="border border-[#1f2228] bg-[#0c0c0b] p-8 flex flex-col justify-between hover:border-[#ff6308]/40 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-[10px] tracking-[1.5px] text-[#7d8187] uppercase">⚡ ThinkFast 1.0</span>
                <span className="font-mono text-[9px] text-[#ff6308] border border-[#ff6308]/30 bg-[#ff6308]/10 px-2.5 py-0.5 rounded-full">ACTIVE</span>
              </div>
              <h3 className="text-white text-xl font-sans font-semibold mb-4">Fast Scans</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed mb-6">
                Optimized for rapid testing during commit hooks and local dev loops. Bypasses heavyweight international route diagnostic networks to deliver rapid results.
              </p>
              
              <ul className="border-t border-[#1f2228] pt-6 flex flex-col gap-3 text-xs text-[#7d8187] font-mono">
                <li className="flex justify-between"><span>Audit Duration:</span> <span className="text-white">~5 seconds</span></li>
                <li className="flex justify-between"><span>Page Limit:</span> <span className="text-white">5 pages max</span></li>
                <li className="flex justify-between"><span>GEO Diagnostics:</span> <span className="text-red-500/70">Excluded</span></li>
                <li className="flex justify-between"><span>Prompting Style:</span> <span className="text-white">Short &amp; Direct</span></li>
              </ul>
            </div>
          </div>

          {/* ThinkDeep 1.0 */}
          <div className="border border-[#ff6308]/30 bg-gradient-to-br from-[#ff6308]/5 to-[#0c0c0b] p-8 flex flex-col justify-between hover:border-[#ff6308]/60 hover:shadow-lg hover:shadow-[#ff6308]/10 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-[10px] tracking-[1.5px] text-[#7d8187] uppercase">🧠 ThinkDeep 1.0</span>
                <span className="font-mono text-[9px] text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">RECOMMENDED</span>
              </div>
              <h3 className="text-white text-xl font-sans font-semibold mb-4">Deep Auditing</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed mb-6">
                Full compliance and credential threat scans. Traverses route layouts, checks cross-origin resource permissions, and audits SEO across multiple international nodes.
              </p>

              <ul className="border-t border-[#1f2228] pt-6 flex flex-col gap-3 text-xs text-[#7d8187] font-mono">
                <li className="flex justify-between"><span>Audit Duration:</span> <span className="text-white">~20 seconds</span></li>
                <li className="flex justify-between"><span>Page Limit:</span> <span className="text-white">20 pages max</span></li>
                <li className="flex justify-between"><span>GEO Diagnostics:</span> <span className="text-emerald-400">Included</span></li>
                <li className="flex justify-between"><span>Prompting Style:</span> <span className="text-white">Detailed Guidelines</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Under Development section */}
        <div className="border border-amber-500/20 bg-amber-500/5 p-8 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[1.5px] text-amber-500 uppercase font-bold">
              Under Development
            </span>
          </div>

          <h3 className="text-white text-lg font-sans font-semibold mb-2">ThinkAgent 2.0 (Alpha)</h3>
          <p className="text-[#7d8187] text-sm leading-relaxed max-w-[700px] mb-6">
            Our next-generation model currently under research. ThinkAgent 2.0 goes beyond simple code auditing by executing autonomous threat simulations—acting as a mock hostile actor trying to bypass API rate-limiting rules and credentials headers.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 font-mono text-[10px] text-[#7d8187] uppercase">
            <div className="border border-[#1f2228] p-3 bg-black/40">
              <div>Target Duration</div>
              <div className="text-white text-sm mt-1">~45 seconds</div>
            </div>
            <div className="border border-[#1f2228] p-3 bg-black/40">
              <div>Exploit Simulations</div>
              <div className="text-white text-sm mt-1">Autonomous PENTEST</div>
            </div>
            <div className="border border-[#1f2228] p-3 bg-black/40">
              <div>Release Status</div>
              <div className="text-amber-500 text-sm mt-1">DEVELOPMENT</div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
