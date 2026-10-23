'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '../brand/Logo';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  const pathname = usePathname();
  const isDocs = pathname?.startsWith('/docs') || pathname?.startsWith('/learn');

  return (
    <div className="min-h-screen bg-[#0c0c0b] text-white flex flex-col relative font-sans font-normal antialiased">
      {/* Animated matrix grid background */}
      <div className="absolute inset-0 bg-grid grid-fade pointer-events-none z-0 opacity-40" />

      {/* ─── Navigation ─────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-[#1f2228] bg-[#0c0c0b]/90 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center">
              <Logo size={26} />
            </Link>
            {isDocs && (
              <>
                <span className="text-[#2a2c33] font-mono select-none">/</span>
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase border border-[#ff6308]/20 bg-[#ff6308]/5 px-2 py-0.5 rounded-none">
                  Docs
                </span>
              </>
            )}
          </div>

          {/* Center Navbar — Completely hidden when viewing documentation pages */}
          {!isDocs && (
            <nav className="hidden md:flex items-center gap-8">
              {[
                { name: 'Scan', href: '/#scan' },
                { name: 'How It Works', href: '/how-it-works' },
                { name: 'Features', href: '/#features' },
                { name: 'Pricing', href: '/#pricing' },
                { name: 'Docs', href: '/docs' },
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] hover:text-white transition-colors uppercase"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-3 sm:gap-5">
            {isDocs && (
              <Link
                href="/"
                className="font-mono text-[11px] tracking-[1.4px] text-[#7d8187] hover:text-white transition-colors uppercase hidden sm:block"
              >
                ← Back to Home
              </Link>
            )}
            <Link
              href="/login"
              className="font-mono text-[11px] tracking-[1.4px] text-[#7d8187] hover:text-white transition-colors uppercase hidden sm:block"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-full border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[12px] tracking-[-0.02em] px-4 py-1.5 transition-colors whitespace-nowrap"
            >
              Try Free ↗
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10">
        {children}
      </main>

      {/* ─── Footer ─────────────────────────────────── */}
      <footer className="border-t border-[#1f2228] relative overflow-hidden z-10 bg-[#0c0c0b]">
        {/* Amber horizon gradient */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 w-full h-[500px]"
          style={{
            background:
              'linear-gradient(to top, rgba(255,99,8,0.04) 0%, rgba(189,201,230,0.01) 55%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 pt-16 pb-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-10 pb-12 border-b border-[#1f2228]">
            {[
              { heading: 'VibeAudit', links: [{ label: 'About', href: '/about' }, { label: 'Blog', href: '/blog' }, { label: 'Careers', href: '/careers' }] },
              { heading: 'Product', links: [{ label: 'Scan', href: '/#scan' }, { label: 'API', href: '/api-info' }, { label: 'Audit Modules', href: '/features-list' }, { label: 'Models', href: '/models' }] },
              { heading: 'Resources', links: [{ label: 'How It Works', href: '/how-it-works' }, { label: 'Docs', href: '/docs' }, { label: 'Status', href: '/status' }, { label: 'Support', href: '/support' }] },
              { heading: 'Company', links: [{ label: 'News', href: '/news' }, { label: 'Shop', href: '/shop' }] },
              { heading: 'Legal', links: [{ label: 'Privacy', href: '/privacy' }, { label: 'Terms', href: '/terms' }] },
            ].map(({ heading, links }) => (
              <div key={heading} className="flex flex-col gap-3.5">
                <span className="font-mono text-[10px] tracking-[1.4px] text-white uppercase">{heading}</span>
                <div className="flex flex-col gap-2.5">
                  {links.map(({ label, href }) => (
                    <Link
                      key={label}
                      href={href}
                      className="font-sans text-[14px] tracking-[-0.01em] text-[#7d8187] hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[1.2px] text-[#474747] uppercase">
            <span>© 2026 VibeAudit. Keep vibe coding, securely.</span>
            <div className="flex gap-6">
              <Link href="https://x.com" className="hover:text-white transition-colors">X (Twitter)</Link>
              <Link href="https://github.com" className="hover:text-white transition-colors">GitHub</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
