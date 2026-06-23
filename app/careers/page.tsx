'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function CareersPage() {
  return (
    <PublicLayout>
      <div className="max-w-[850px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              Join VibeAudit
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Build the shield for AI code.
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            VibeAudit is scaling. We are looking for engineers, security researchers, and systems designers interested in building next-generation compliance telemetry tools.
          </p>
        </div>

        {/* Empty State / No Openings */}
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-8 text-center flex flex-col items-center justify-center gap-4">
          <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="font-mono text-[10px] tracking-[1.4px] text-amber-500 uppercase">
            System Status: Fully Staffed
          </span>
          <h3 className="text-white text-base font-sans font-medium mt-2">
            No active openings right now
          </h3>
          <p className="text-[#7d8187] text-sm leading-relaxed max-w-[450px]">
            We are not actively hiring for any open roles at the moment. However, if you are an exceptional systems builder or compliance engineer, we are always eager to meet.
          </p>
          <a
            href="mailto:careers@vibeaudit.com"
            className="mt-4 border border-[#474747] hover:border-white bg-transparent text-white font-mono text-[10px] tracking-[1.2px] uppercase px-5 py-2.5 transition-colors cursor-pointer"
          >
            Submit General Application ↗
          </a>
        </div>
      </div>
    </PublicLayout>
  );
}
