'use client';

import React from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="text-mono text-[10px] text-[#474747] uppercase tracking-wider mb-8">Last Updated: June 23, 2026</p>

        <div className="prose prose-invert text-sm text-[#7d8187] leading-relaxed flex flex-col gap-8">
          <section>
            <h3 className="text-white text-base font-semibold mb-2">1. Information We Collect</h3>
            <p>
              VibeAudit collects site URLs submitted for security auditing, generated compliance reports, and basic profile indicators (such as email addresses registered via Supabase Authentication).
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">2. Scan Audits &amp; Data Retention</h3>
            <p>
              Scanned route manifests, compliance status responses, and exposed credential details are securely retained in our Neon PostgreSQL cluster to facilitate continuous tracking in your dashboard. We do not persist raw page HTML content after a scan completes.
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">3. Third Party Integrations</h3>
            <p>
              Authentication tokens and profile storage are processed using Supabase. Stripe is utilized for processing upgrade plans (Pro/Team) and payment webhooks. We do not store or process raw credit card numbers.
            </p>
          </section>

          <section>
            <h3 className="text-white text-base font-semibold mb-2">4. Your Data Controls</h3>
            <p>
              Users may request deletion of all their scanned sites, compliance histories, and profiles at any time through the support form or account settings dashboard.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
