'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-[750px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
          <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
            Legal / Compliance
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-8">
          Terms of Service
        </h1>
        <p className="text-mono text-[10px] text-[#474747] uppercase tracking-wider mb-8">Last Updated: June 23, 2026</p>

        <div className="prose prose-invert text-sm text-[#7d8187] leading-relaxed flex flex-col gap-8">
          <section>
            <h3 className="text-white text-base font-semibold mb-2">1. Permitted Audits</h3>
            <p>
              You agree to only initiate scans and compliance audits on domains and web applications that you own or have explicit authorization to inspect. Unauthorized vulnerability scraping is strictly prohibited.
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">2. Usage Limits &amp; Subscription Plans</h3>
            <p>
              Free accounts are limited to top-level site diagnostics and 3 issues per category. Pro and Team subscribers receive increased limits based on active plans. Abuse of scanning credits, API keys, or automation systems will lead to account suspension.
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">3. Accuracy of AI Recommendations</h3>
            <p>
              VibeAudit utilizes generative AI heuristics to propose code fixes and fix prompts. All AI-generated repairs must be reviewed by qualified developers before production integration. VibeAudit does not guarantee compliance or security post-remediation.
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">4. Disclaimers</h3>
            <p>
              The scanning services and security audits are provided on an &quot;as-is&quot; and &quot;as-available&quot; basis without warranties of any kind.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
