'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import UrlInput from '../components/dashboard/UrlInput';
import { Shield, Sparkles, AlertTriangle, Zap, Check, Lock, ArrowRight, ShieldAlert, Cpu } from 'lucide-react';
import Logo from '../components/brand/Logo';

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStartScan = async (url: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.scanId) {
        // Redirect directly to scan result page
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize audit scan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[150px] animate-pulse"></div>
      <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[130px]"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[120px]"></div>

      {/* Landing Navbar */}
      <header className="border-b border-gray-900 bg-black/10 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo size={32} />

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-300 hover:text-white text-xs font-semibold px-4 py-2 transition">
              Sign In
            </Link>
            <Link
              href="/signup"
              className="bg-primary hover:bg-primary-hover text-white rounded-xl px-4 py-2 text-xs font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition active:scale-95"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center gap-8 z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-primary mb-2 animate-bounce">
          <Sparkles className="h-3.5 w-3.5" /> Security auditing for vibe coders
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white max-w-4xl leading-tight sm:leading-none">
          Your vibe-coded site probably has <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-orange-400 to-yellow-400">4 security holes.</span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg max-w-2xl leading-relaxed">
          Cursor and Bolt make features fast, but skip database authentication, rate limiting, and security headers. Run a scan in 60 seconds and retrieve instant copy-paste fix prompts.
        </p>

        {/* Live URL Audit Box */}
        <div className="w-full mt-4">
          <UrlInput onSubmit={handleStartScan} loading={loading} buttonText="Scan My Site Free" />
        </div>

        {/* Live Counter & Recent Audit Logs */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 mt-4 text-xs text-gray-500 font-mono">
          <span>● 1,482 sites audited today</span>
          <span className="hidden sm:inline">|</span>
          <span className="text-gray-400 flex items-center gap-1.5 bg-gray-900/50 px-3 py-1 rounded-full border border-gray-800">
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400" /> Recent scan: <span className="text-gray-300">chatgpt-writer.vercel.app</span> — Score 48 (Critical Vulnerabilities Found)
          </span>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t border-gray-900 py-24 bg-black/25 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white tracking-tight">Full Security & Quality Suite</h2>
            <p className="text-gray-400 text-sm mt-2">VibeAudit checks for critical details skipped by AI writing tools.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card rounded-2xl p-6 border border-gray-800/80 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Shield className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white">Security Vulnerabilities</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Checks for exposed API keys (OpenAI, AWS, Stripe), unauthenticated endpoint API routes, CORS overrides, rate limiting, and missing cookie secure flags.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-gray-800/80 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Cpu className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white">SEO & Indexing Compliance</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Audits pages for unique title tags, descriptive meta tag lengths, alt-text images, sitemaps, robots.txt exclusions, canonical URLs, and broken link responses.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-gray-800/80 flex flex-col gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Zap className="h-5 w-5" />
              </div>
              <h4 className="font-bold text-white">LCP & Web Vitals Speed</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Flags unoptimized render-blocking scripts, uncompressed image assets, large unminified JS libraries, and determines LCP metrics using live Playwright test page loads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Copy-paste demonstration */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 z-10 flex flex-col lg:flex-row items-center gap-12">
        <div className="flex-1 flex flex-col gap-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
            Stop reading source files. Just copy-paste the fix prompt.
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            For every issue detected, VibeAudit generates a precise fix prompt that specifies the file path, the lines affected, and the exact code modification needed. Paste it directly in Cursor's chat composer. The AI handles the rewrite perfectly.
          </p>

          <div className="flex flex-col gap-3 text-xs text-gray-300">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>File-path specific and framework-aware</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Corrected variables and configurations included</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Validated to prevent compile regressions</span>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full bg-black/60 border border-gray-800 rounded-3xl p-6 font-mono text-xs relative overflow-hidden max-w-lg shadow-2xl">
          <div className="absolute top-2 right-2 px-2 py-1 bg-primary/10 border border-primary/20 text-primary text-[10px] rounded uppercase font-bold tracking-wider">
            Fix Prompt
          </div>
          <span className="text-gray-500 font-bold block mb-3 font-mono">{`> TARGET: app/api/auth/route.ts`}</span>
          <span className="text-gray-300 block mb-4 leading-relaxed">
            {"Fix the unauthenticated endpoint issue in app/api/auth/route.ts. Currently, the GET handler returns user profile databases without verification. Import the createClient server helper and fetch the user session first. If no session is found, return a 401 response: return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })."}
          </span>
          <div className="border-t border-gray-800 pt-4 flex justify-between items-center text-[10px] text-gray-500">
            <span>Copy Prompt</span>
            <span className="text-primary">Ready to Paste into Cursor (Ctrl+I)</span>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="border-t border-gray-900 py-24 bg-black/20 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Flexible, developer-friendly pricing</h2>
            <p className="text-gray-400 text-sm mt-2">Get started free. Upgrade anytime to secure all deployments.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free */}
            <div className="glass-card rounded-2xl p-8 border border-gray-800 flex flex-col gap-6 relative">
              <div>
                <h4 className="font-bold text-white text-lg">Free Plan</h4>
                <p className="text-gray-500 text-xs mt-1">For testing individual pages</p>
                <div className="mt-4">
                  <span className="text-3xl font-extrabold text-white">$0</span>
                </div>
              </div>

              <ul className="text-xs text-gray-400 flex flex-col gap-3">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 1 scan per day</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Top 3 issues per category</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Crawls up to 5 pages</li>
                <li className="flex items-center gap-2 text-gray-650"><Lock className="h-3.5 w-3.5 mr-0.5 inline" /> Generic fix prompts only</li>
              </ul>

              <Link
                href="/signup"
                className="w-full bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-850 rounded-xl py-3 text-center text-xs font-semibold transition mt-auto"
              >
                Sign Up Free
              </Link>
            </div>

            {/* Pro */}
            <div className="glass-panel rounded-2xl p-8 border border-primary/40 flex flex-col gap-6 relative shadow-lg shadow-primary/5">
              <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-primary text-white text-[9px] font-black uppercase px-3 py-1 rounded-full tracking-wider">
                Popular
              </div>
              <div>
                <h4 className="font-bold text-white text-lg">Pro Plan</h4>
                <p className="text-gray-400 text-xs mt-1">For active vibe coders</p>
                <div className="mt-4">
                  <span className="text-3xl font-extrabold text-white">$19</span>
                  <span className="text-gray-500 text-xs font-normal"> / month</span>
                </div>
              </div>

              <ul className="text-xs text-gray-300 flex flex-col gap-3">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Unlimited scans</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> View all issues (no gating)</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Crawl up to 20 pages</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Line-aware fix prompts</li>
              </ul>

              <Link
                href="/signup"
                className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-3 text-center text-xs font-semibold shadow-lg shadow-primary/20 transition mt-auto"
              >
                Upgrade Now
              </Link>
            </div>

            {/* Team */}
            <div className="glass-card rounded-2xl p-8 border border-gray-800 flex flex-col gap-6 relative">
              <div>
                <h4 className="font-bold text-white text-lg">Team Plan</h4>
                <p className="text-gray-500 text-xs mt-1">For startups and agencies</p>
                <div className="mt-4">
                  <span className="text-3xl font-extrabold text-white">$49</span>
                  <span className="text-gray-500 text-xs font-normal"> / month</span>
                </div>
              </div>

              <ul className="text-xs text-gray-400 flex flex-col gap-3">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Unlimited scans</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Crawl up to 50 pages</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Custom AI tool configurations</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> Team member seats</li>
              </ul>

              <Link
                href="/signup"
                className="w-full bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-850 rounded-xl py-3 text-center text-xs font-semibold transition mt-auto"
              >
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-900 py-8 bg-black/40 text-center text-xs text-gray-500 mt-auto z-10">
        <p>© 2026 VibeAudit. All rights reserved. Keep vibe coding, securely.</p>
      </footer>
    </div>
  );
}
