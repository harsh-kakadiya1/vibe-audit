'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function ApiInfoPage() {
  return (
    <PublicLayout>
      <div className="max-w-[900px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="flex flex-wrap gap-2.5 mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
                VibeAudit Developer SDK
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-3.5 py-1.5 text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="font-mono text-[9px] tracking-[1.4px] uppercase font-bold">
                Under Development
              </span>
            </div>
          </div>
          <h1 className="text-4xl sm:text-6xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Audit your stack via REST.
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            Integrate VibeAudit directly into your CI/CD pipelines, GitHub Actions, or deployment scripts.
            <br></br>
            <br></br>**NOTE: REST endpoints are currently under development. In a future update, you will be able to query scans and retrieve fix prompts dynamically.**
          </p>
        </div>

        {/* Endpoint Section */}
        <div className="flex flex-col gap-12">
          {/* Endpoint 1 */}
          <div className="border border-[#1f2228] p-6 bg-[#0f1113]/15">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="font-mono text-[10px] tracking-[1px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">POST</span>
              <code className="font-mono text-xs text-white">/api/v1/audit/start</code>
            </div>
            <p className="text-[#7d8187] text-sm mb-6 leading-relaxed">
              Triggers a security and Geo SEO crawl for the target URL. Use the headers parameter to pass regional authorization or user agent bypass keys.
            </p>

            <h4 className="font-mono text-[9px] text-[#474747] uppercase tracking-wider mb-2">Request Payload</h4>
            <pre className="font-mono text-xs text-gray-400 bg-black/60 p-4 border border-[#1f2228] overflow-x-auto mb-6">
              {`{
  "url": "https://chatgpt-writer.vercel.app",
  "scanModel": "thinkdeep"
}`}
            </pre>

            <h4 className="font-mono text-[9px] text-[#474747] uppercase tracking-wider mb-2">Response Payload</h4>
            <pre className="font-mono text-xs text-[#ff8a3c] bg-black/60 p-4 border border-[#1f2228] overflow-x-auto mb-6">
              {`{
  "scanId": "8bfa2e9a-76d1-4f81-a901-d8a4cf8a4128",
  "status": "queued",
  "estimatedTimeMs": 20000
}`}
            </pre>
          </div>

          {/* Endpoint 2 */}
          <div className="border border-[#1f2228] p-6 bg-[#0f1113]/15">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="font-mono text-[10px] tracking-[1px] font-bold px-2 py-0.5 rounded bg-[#ff6308]/10 border border-[#ff6308]/20 text-[#ff6308]">GET</span>
              <code className="font-mono text-xs text-white">/api/v1/audit/results/:scanId</code>
            </div>
            <p className="text-[#7d8187] text-sm mb-6 leading-relaxed">
              Retrieves the comprehensive audit scores, crawled path maps, and generated AI fix prompts for all detected vulnerabilities.
            </p>

            <h4 className="font-mono text-[9px] text-[#474747] uppercase tracking-wider mb-2">Response Snapshot</h4>
            <pre className="font-mono text-xs text-[#ff8a3c] bg-black/60 p-4 border border-[#1f2228] overflow-x-auto">
              {`{
  "scanId": "8bfa2e9a-76d1-4f81-a901-d8a4cf8a4128",
  "overallScore": 88,
  "securityScore": 92,
  "seoScore": 84,
  "geoScore": 100,
  "issuesCount": 3,
  "issues": [
    {
      "category": "security",
      "severity": "high",
      "title": "Exposed Supabase Admin Key",
      "affected_file": "next.config.js"
    }
  ]
}`}
            </pre>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
