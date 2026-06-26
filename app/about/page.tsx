'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-[800px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
          <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
            System Origin / Heuristics
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-sans tracking-[-0.03em] font-normal leading-tight text-white mb-8">
          Securing the era of <span className="text-[#ff6308]">vibe-coded</span> applications.
        </h1>

        {/* Subtitle / Intro */}
        <p className="text-lg sm:text-xl text-[#7d8187] leading-relaxed tracking-[-0.01em] mb-12">
          VibeAudit was built for the next paradigm of software engineering. As AI agents, code generation models, and high-velocity boilerplate builders generate software at scale, critical security, performance, and compliance vulnerabilities are left behind. We provide continuous agentic security &amp; Geo SEO compliance scanning.
        </p>

        {/* Philosophy Block */}
        <div className="border-t border-b border-[#1f2228] py-10 my-12 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-10">
            <span className="font-mono text-[10px] tracking-[1.5px] text-[#474747] uppercase sm:w-[150px] shrink-0">[ Mission 01 ]</span>
            <div>
              <h3 className="text-white text-base font-semibold mb-2">Automate Threat Diagnostics</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed">
                Scan public endpoints in real-time. Protect database credentials, server routing headers, and developer config files from accidental exposure before threat agents exploit them.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-10 border-t border-[#1f2228]/50 pt-8">
            <span className="font-mono text-[10px] tracking-[1.5px] text-[#474747] uppercase sm:w-[150px] shrink-0">[ Mission 02 ]</span>
            <div>
              <h3 className="text-white text-base font-semibold mb-2">Geo-Compliance &amp; SEO</h3>
              <p className="text-[#7d8187] text-sm leading-relaxed">
                Ensure compliance with regulatory firewalls, index-crawlers, and region-locked database checks. VibeAudit ensures your app is discoverable and compliant in every major global territory.
              </p>
            </div>
          </div>
        </div>

        {/* System telemetry stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 font-mono mt-12">
          <div className="border border-[#1f2228] p-4 bg-[#0f1113]/30 hover:border-[#ff6308]/30 transition-colors duration-300">
            <div className="text-[10px] text-[#474747] uppercase tracking-wider">Scans Ran Today</div>
            <div className="text-2xl text-white mt-1">14,892</div>
          </div>
          <div className="border border-[#1f2228] p-4 bg-[#0f1113]/30 hover:border-[#ff6308]/30 transition-colors duration-300">
            <div className="text-[10px] text-[#474747] uppercase tracking-wider">Average Latency</div>
            <div className="text-2xl text-white mt-1">1.8s</div>
          </div>
          <div className="border border-[#1f2228] p-4 bg-[#0f1113]/30 col-span-2 sm:col-span-1 hover:border-[#ff6308]/30 transition-colors duration-300">
            <div className="text-[10px] text-[#474747] uppercase tracking-wider">Detected Vulnerabilities</div>
            <div className="text-2xl text-[#ff6308] mt-1">3.4M+</div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
