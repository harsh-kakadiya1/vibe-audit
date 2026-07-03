'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/audits': 'Audit Modules',
  '/audits/secure-audit': 'Secure Audit',
  '/audits/hallucination': 'AI Hallucination Detector',
  '/audits/dependency': 'Dependency Audit',
  '/audits/code-smells': 'Code Smell Detection',
  '/audits/geo': 'GEO (AI Search)',
  '/audits/accessibility': 'Accessibility AI',
  '/audits/mobile': 'Mobile Responsive Audit',
  '/audits/visual-regression': 'Visual Regression',
  '/audits/deployment': 'Deployment Audit',
  '/audits/seo-plus': 'SEO++',
  '/audits/conversion': 'Conversion Audit',
  '/audits/auth-crawl': 'Authenticated Crawling',
  '/audits/ux-audit': 'AI UX Audit',
  '/compare': 'Compare',
  '/prompts': 'Prompt Library',
  '/settings': 'Settings',
  '/admin': 'Admin Panel',
};

const BACK_LINKS: Record<string, string> = {
  '/audits/secure-audit': '/audits',
  '/audits/hallucination': '/audits',
  '/audits/dependency': '/audits',
  '/audits/code-smells': '/audits',
  '/audits/geo': '/audits',
  '/audits/accessibility': '/audits',
  '/audits/mobile': '/audits',
  '/audits/visual-regression': '/audits',
  '/audits/deployment': '/audits',
  '/audits/seo-plus': '/audits',
  '/audits/conversion': '/audits',
  '/audits/auth-crawl': '/audits',
  '/audits/ux-audit': '/audits',
  '/audits': '/dashboard',
  '/compare': '/dashboard',
  '/prompts': '/dashboard',
  '/settings': '/dashboard',
  '/admin': '/dashboard',
};

export default function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Match dynamic paths like /audits/[id]
  const cleanPath = pathname?.split('?')[0] || '';

  let title = PAGE_TITLES[cleanPath] || 'Dashboard';
  let backHref = BACK_LINKS[cleanPath] || null;

  // Handle dynamic /audits/[auditId] paths
  if (!PAGE_TITLES[cleanPath] && cleanPath.startsWith('/audits/')) {
    title = 'Audit Module';
    backHref = '/audits';
  }

  const showBack = !!backHref;

  const isSecureAudit = cleanPath === '/audits/secure-audit' || cleanPath === '/audits/security-plus';

  return (
    <div className={`${isSecureAudit ? 'relative' : 'sticky top-0'} z-20 flex items-center h-[57px] px-6 border-b border-gray-900/60 bg-[#050506]/95 backdrop-blur-md flex-shrink-0 gap-4`}>
      {/* Back button */}
      {showBack ? (
        <button
          onClick={() => router.push(backHref!)}
          className="flex items-center justify-center h-7 w-7 rounded-lg border border-gray-800/60 text-[#7d8187] hover:text-white hover:border-gray-700 transition-all duration-150 shrink-0 cursor-pointer"
          title="Go back"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      ) : (
        <div className="h-7 w-7 shrink-0" />
      )}

      {/* Separator */}
      <div className="h-4 w-px bg-gray-800/60 shrink-0" />

      {/* Page Title */}
      <h2 className="font-sans font-normal text-white text-sm tracking-tight" style={{ letterSpacing: '-0.01em' }}>
        {title}
      </h2>
    </div>
  );
}
