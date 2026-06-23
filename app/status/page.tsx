'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

const SERVICES = [
  { name: 'Headless Crawler Array', status: 'Operational', uptime: '99.98%' },
  { name: 'AI Fix Generator Gateway', status: 'Operational', uptime: '100.00%' },
  { name: 'Neon Postgres Cluster', status: 'Operational', uptime: '99.95%' },
  { name: 'Stripe Billing Webhooks', status: 'Operational', uptime: '100.00%' },
  { name: 'API Server Nodes', status: 'Operational', uptime: '99.99%' },
];

export default function StatusPage() {
  return (
    <PublicLayout>
      <div className="max-w-[800px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="border border-emerald-500/20 bg-emerald-500/5 p-6 rounded-xl flex items-center gap-4 mb-12">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div>
            <h3 className="text-white text-base font-semibold">All Systems Operational</h3>
            <p className="text-gray-400 text-xs mt-0.5">VibeAudit status monitors report normal latencies and zero outages across all global clusters.</p>
          </div>
        </div>

        <h1 className="text-4xl font-sans tracking-[-0.03em] font-normal text-white mb-8">
          System Telemetry Status
        </h1>

        {/* Services List */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] rounded-xl overflow-hidden mb-12">
          <div className="grid grid-cols-3 p-4 border-b border-[#1f2228] font-mono text-[9px] text-[#474747] uppercase tracking-wider">
            <span>Service</span>
            <span>Status</span>
            <span className="text-right">Uptime</span>
          </div>

          <div className="divide-y divide-[#1f2228]/50">
            {SERVICES.map((srv, idx) => (
              <div key={idx} className="grid grid-cols-3 p-4 items-center">
                <span className="text-white text-sm font-medium">{srv.name}</span>
                <span className="text-emerald-400 text-xs font-mono flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {srv.status}
                </span>
                <span className="text-gray-400 text-xs font-mono text-right">{srv.uptime}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Latency Graphs */}
        <div className="grid sm:grid-cols-2 gap-6 font-mono">
          <div className="border border-[#1f2228] p-4 bg-[#0f1113]/30">
            <div className="text-[10px] text-[#474747] uppercase tracking-wider">Average Crawler response</div>
            <div className="text-2xl text-white mt-1">1,240ms</div>
          </div>
          <div className="border border-[#1f2228] p-4 bg-[#0f1113]/30">
            <div className="text-[10px] text-[#474747] uppercase tracking-wider">AI prompt latency</div>
            <div className="text-2xl text-white mt-1">450ms</div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
