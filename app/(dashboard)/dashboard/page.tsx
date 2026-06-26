'use client';

import React, { useEffect, useState } from 'react';
import UrlInput from '../../../components/dashboard/UrlInput';
import AuthScanInput, { AuthScanOptions } from '../../../components/dashboard/AuthScanInput';
import SiteCard from '../../../components/dashboard/SiteCard';
import { Site, Scan } from '../../../types';
import { ShieldCheck, Plus, RefreshCw, Layers, BarChart3, ArrowRight, Swords, History, Cpu, BookOpen, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useNotification } from '../../../components/layout/NotificationContext';

export default function DashboardPage() {
  const router = useRouter();
  const { showAlert } = useNotification();

  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<(Site & { scans?: Scan[] })[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [rescanLoadingId, setRescanLoadingId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<'auditor' | 'insights' | null>(null);
  const [selectedModel, setSelectedModel] = useState<'thinkfast' | 'thinkdeep'>('thinkfast');
  const [showAllSites, setShowAllSites] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  async function loadSites() {
    try {
      const res = await fetch('/api/sites');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      
      const sitesData = await res.json();

      if (Array.isArray(sitesData)) {
        const formattedSites = sitesData.map((site: any) => {
          const sortedScans = (site.scans || []).sort(
            (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          return { ...site, scans: sortedScans };
        });

        // Sort sites by their latest scan timestamp so the most recently scanned site is first
        const sortedSites = formattedSites.sort((a: any, b: any) => {
          const aTime = a.scans && a.scans[0] ? new Date(a.scans[0].created_at).getTime() : 0;
          const bTime = b.scans && b.scans[0] ? new Date(b.scans[0].created_at).getTime() : 0;
          return bTime - aTime;
        });

        setSites(sortedSites);
      } else {
        setSites([]);
      }
    } catch (err) {
      console.error('Error fetching sites:', err);
      setSites([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSites();
  }, []);

  const handleStartScan = async (url: string, auth?: AuthScanOptions) => {

    setAuditLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          scanModel: selectedModel,
          // Auth credentials — in-memory only, not stored server-side
          loginUrl: auth?.loginUrl || null,
          loginEmail: auth?.loginEmail || null,
          loginPassword: auth?.loginPassword || null,
        }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        showAlert({
          title: "Scan Limit / Error",
          message: data.error,
          type: "warning",
          ctaText: "Dismiss"
        });
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Error Starting Scan",
        message: "Failed to initialize scan.",
        type: "error",
        ctaText: "Try Again"
      });
    } finally {
      setAuditLoading(false);
    }
  };

  const handleRescan = async (url: string, siteId: string) => {
    setRescanLoadingId(siteId);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, siteId, scanModel: selectedModel }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        showAlert({
          title: "Scan Limit / Error",
          message: data.error,
          type: "warning",
          ctaText: "Dismiss"
        });
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Error Starting Scan",
        message: "Failed to initialize re-scan.",
        type: "error",
        ctaText: "Try Again"
      });
    } finally {
      setRescanLoadingId(null);
    }
  };

  const handleStartPageInsightsScan = async (url: string) => {
    setInsightsLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, scanModel: selectedModel }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}?view=pages`);
      } else if (data.error) {
        showAlert({
          title: "Scan Limit / Error",
          message: data.error,
          type: "warning",
          ctaText: "Dismiss"
        });
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Error Starting Scan",
        message: "Failed to initialize page insights scan.",
        type: "error",
        ctaText: "Try Again"
      });
    } finally {
      setInsightsLoading(false);
    }
  };

  const displayedSites = showAllSites ? sites : sites.slice(0, 6);

  const allScans = sites.flatMap(site => 
    (site.scans || []).map(scan => ({
      ...scan,
      siteLabel: site.label,
      siteUrl: site.url
    }))
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const displayedHistory = showAllHistory ? allScans : allScans.slice(0, 5);

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto px-4 md:px-0">

      {/* Hero Welcome & Quick Stats */}
      <div className="relative rounded-none overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-2">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Production Readiness Platform</span>
          </div>
          <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl md:text-2xl mt-1.5" style={{ letterSpacing: '-0.02em' }}>
            Audit. Fix. Ship Production-Ready.
          </h1>
          <p className="text-gray-400 text-xs mt-1 max-w-xl font-sans">
            Security, SEO, Performance, Accessibility, UX, Conversion — plus authenticated dashboard crawling to audit every route your users actually see.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="flex items-center gap-6 w-full md:w-auto mt-2 md:mt-0 border-t md:border-t-0 md:border-l border-[#1f2228] pt-4 md:pt-0 md:pl-8 shrink-0">
          <div className="flex gap-8">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Monitored</span>
              <span className="font-sans text-xl font-normal text-white text-luminous mt-0.5" style={{ letterSpacing: '-0.02em' }}>{sites.length} Sites</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Total Audits</span>
              <span className="font-sans text-xl font-normal text-white text-luminous mt-0.5" style={{ letterSpacing: '-0.02em' }}>{allScans.length} Run</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Section */}
      <div>
        <h2 className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] uppercase mb-4">Available Tools</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* Tool 1: Secure Auditor */}
          <button
            onClick={() => setActiveTool(activeTool === 'auditor' ? null : 'auditor')}
            className={`group relative text-left rounded-none p-6 border transition-all duration-300 cursor-pointer overflow-hidden ${
              activeTool === 'auditor'
                ? 'border-primary/70 bg-gradient-to-br from-black via-[#06080e] to-black shadow-lg shadow-primary/10'
                : 'border-gray-800 bg-[#0e0f12]/60 hover:border-primary/50 hover:bg-gradient-to-br hover:from-black hover:via-[#06080e]/40 hover:to-black hover:shadow-xl'
            }`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-start gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                activeTool === 'auditor' ? 'bg-primary/20 text-primary scale-105' : 'bg-gray-900 text-gray-400 group-hover:text-primary group-hover:bg-primary/10'
              }`}>
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-primary transition-colors">Secure Auditor</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Active</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">Crawl any URL for security holes, SEO gaps, and performance issues. Get AI-powered fix prompts.</p>
                <div className="flex gap-2 mt-3">
                  {['Security', 'SEO', 'Performance'].map(tag => (
                    <span key={tag} className="text-[9px] font-mono text-gray-400 bg-gray-900/60 border border-gray-800/80 rounded px-1.5 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </button>

          {/* Tool 2: Competitor Benchmarking */}
          <Link
            href="/compare"
            className="group relative text-left rounded-none p-6 border border-gray-800 bg-[#0e0f12]/60 hover:border-[#ff6308]/50 hover:bg-gradient-to-br hover:from-black hover:via-[#0b060e]/40 hover:to-black hover:shadow-xl hover:shadow-[#ff6308]/5 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#ff6308]/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-900 text-gray-400 group-hover:text-[#ff6308] group-hover:bg-[#ff6308]/10 group-hover:scale-105 transition-all duration-300">
                <Swords className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-[#ff6308] transition-colors">Competitor Benchmarking</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#ff6308]/15 text-[#ff6308] border border-[#ff6308]/20">New</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">Compare your site's security, SEO, and performance scores against any competitor side by side.</p>
                <div className="flex gap-2 mt-3">
                  {['Compare', 'Insights', 'Benchmarks'].map(tag => (
                    <span key={tag} className="text-[9px] font-mono text-gray-400 bg-gray-900/60 border border-gray-800/80 rounded px-1.5 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-700 group-hover:text-[#ff6308] group-hover:translate-x-0.5 transition-all duration-300 mt-1 flex-shrink-0" />
            </div>
          </Link>



          {/* Tool 3: Page-by-Page Insights */}
          <button
            onClick={() => setActiveTool(activeTool === 'insights' ? null : 'insights')}
            className={`group relative text-left rounded-none p-6 border transition-all duration-300 cursor-pointer overflow-hidden ${
              activeTool === 'insights'
                ? 'border-amber-500/70 bg-gradient-to-br from-black via-[#0f0b06] to-black shadow-lg shadow-amber-500/10'
                : 'border-gray-800 bg-[#0e0f12]/60 hover:border-amber-500/50 hover:bg-gradient-to-br hover:from-black hover:via-[#0f0b06]/40 hover:to-black hover:shadow-xl'
            }`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-start gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                activeTool === 'insights' ? 'bg-amber-500/20 text-amber-400 scale-105' : 'bg-gray-900 text-gray-400 group-hover:text-amber-400 group-hover:bg-amber-500/10'
              }`}>
                <Cpu className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Page Insights</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">New</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">Inspect page-specific diagnostic breakdowns. Get targeted AI advice and page-wide merged prompts.</p>
                <div className="flex gap-2 mt-3">
                  {['Pages', 'AI Advice', 'Fixes'].map(tag => (
                    <span key={tag} className="text-[9px] font-mono text-gray-400 bg-gray-900/60 border border-gray-800/80 rounded px-1.5 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </button>

          {/* Tool 4: Prompt Library */}
          <Link
            href="/prompts"
            className="group relative text-left rounded-none p-6 border border-gray-800 bg-[#0e0f12]/60 hover:border-emerald-500/50 hover:bg-gradient-to-br hover:from-black hover:via-[#060f09]/40 hover:to-black hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/8 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-900 text-gray-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 group-hover:scale-105 transition-all duration-300">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Prompt Library</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">14 Prompts</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">Production-fix prompts for Security, SEO, Performance, A11y &amp; Conversion. Copy into any AI tool.</p>
                <div className="flex gap-2 mt-3">
                  {['Security', 'SEO', 'Performance', 'A11y'].map(tag => (
                    <span key={tag} className="text-[9px] font-mono text-gray-400 bg-gray-900/60 border border-gray-800/80 rounded px-1.5 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-700 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all duration-300 mt-1 flex-shrink-0" />
            </div>
          </Link>

        </div>
      </div>

      {/* Secure Auditor Panel — expands inline when active */}
      {activeTool === 'auditor' && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <div>
              <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl" style={{ letterSpacing: '-0.02em' }}>Secure Auditor</h1>
              <p className="text-gray-400 text-xs">Audit any site for security, SEO, performance &mdash; plus dashboard &amp; protected routes with authenticated crawling.</p>
            </div>
          </div>

          {/* URL Input Area */}
          <div className="relative rounded-none overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col gap-5">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative z-10 flex flex-col gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">New Scan Target</span>
                </div>
                <h3 className="font-sans font-normal text-white text-luminous tracking-tight text-lg mb-1" style={{ letterSpacing: '-0.02em' }}>
                  Audit New Codebase
                </h3>
                <p className="text-gray-400 text-xs font-sans">
                  Analyze any deployment URL or API endpoint for security compliance, SEO metadata, and Lighthouse speed metrics.
                </p>
              </div>
              
              <AuthScanInput onSubmit={handleStartScan} loading={auditLoading} />
              
              {/* Model Selector */}
              <div className="flex flex-wrap items-center gap-4 mt-2 border-t border-gray-800/40 pt-4">
                <span className="text-[11px] font-mono tracking-wider text-gray-500 uppercase">Audit Model:</span>
                <div className="flex items-center gap-1.5 bg-black border border-gray-800 p-0.5 rounded-full">
                  <button
                    type="button"
                    onClick={() => setSelectedModel('thinkfast')}
                    className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                      selectedModel === 'thinkfast'
                        ? 'bg-gray-800 text-white border border-gray-700'
                        : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  >
                    ⚡ ThinkFast
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedModel('thinkdeep')}
                    className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                      selectedModel === 'thinkdeep'
                        ? 'bg-gray-800 text-white border border-gray-700'
                        : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  >
                    🧠 ThinkDeep
                  </button>
                </div>
                <span className="text-[10px] text-gray-500 italic">
                  {selectedModel === 'thinkfast'
                    ? '⚡ Faster scan (skips geo checks)'
                    : '🧠 Deeper AI crawl & comprehensive checks'}
                </span>
              </div>

              {selectedModel === 'thinkfast' && (
                <div className="text-[11px] text-amber-400 bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 flex items-start gap-2.5">
                  <span className="text-sm mt-0.5">⚠️</span>
                  <span>
                    <strong>Notice</strong>: The ThinkFast model only audits the main home page. To scan and diagnostics all subpages in your codebase, please select the <strong>ThinkDeep</strong> model.
                  </span>
                </div>
              )}
            </div>
              {/* Sites Listing */}
          <div className="flex flex-col gap-4">
            <h2 className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] uppercase flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#7d8187]" /> Monitored Codebases
            </h2>
 
            {loading ? (
              <div className="flex justify-center items-center py-16">
                <RefreshCw className="h-7 w-7 text-primary animate-spin" />
              </div>
            ) : sites.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-gray-800 rounded-none bg-card/10 flex flex-col items-center justify-center">
                <span className="text-sm font-semibold text-gray-400">No websites monitored yet</span>
                <p className="text-xs text-gray-500 mt-1 max-w-xs">Submit a URL in the box above to generate your first audit report.</p>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {displayedSites.map((site) => (
                    <SiteCard
                      key={site.id}
                      site={site}
                      onRescan={handleRescan}
                      isRescanning={rescanLoadingId === site.id}
                    />
                  ))}
                </div>
                {sites.length > 6 && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={() => setShowAllSites(!showAllSites)}
                      className="px-5 py-2 border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[12px] tracking-[-0.02em] rounded-full transition-colors duration-200 cursor-pointer uppercase font-mono"
                    >
                      {showAllSites ? 'Show Less' : `View All Monitored Codebases (${sites.length})`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>          </div>
        </div>
      )}

      {/* Page Insights Panel — expands inline when active */}
      {activeTool === 'insights' && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <Cpu className="h-6 w-6 text-amber-500" />
            <div>
              <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl" style={{ letterSpacing: '-0.02em' }}>Page-by-Page Insights</h1>
              <p className="text-gray-400 text-xs">Run granular diagnostics and generate targeted AI code-fix advice for every subpage.</p>
            </div>
          </div>

          <div className="relative rounded-none overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col gap-5">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative z-10 flex flex-col gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Page-by-Page Diagnostic</span>
                </div>
                <h3 className="font-sans font-normal text-white text-luminous tracking-tight text-lg mb-1" style={{ letterSpacing: '-0.02em' }}>
                  Analyze New Subpages
                </h3>
                <p className="text-gray-400 text-xs font-sans">
                  Enter a target website URL below to manually crawl and diagnose granular pages. Access to subpage reports costs 1 token on the Free plan.
                </p>
              </div>
              
              <UrlInput onSubmit={handleStartPageInsightsScan} loading={insightsLoading} />

              {/* Model Selector */}
              <div className="flex flex-wrap items-center gap-4 mt-2 border-t border-gray-800/40 pt-4">
                <span className="text-[11px] font-mono tracking-wider text-gray-500 uppercase">Audit Model:</span>
                <div className="flex items-center gap-1.5 bg-black border border-gray-800 p-0.5 rounded-full">
                  <button
                    type="button"
                    onClick={() => setSelectedModel('thinkfast')}
                    className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                      selectedModel === 'thinkfast'
                        ? 'bg-gray-800 text-white border border-gray-700'
                        : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  >
                    ⚡ ThinkFast
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedModel('thinkdeep')}
                    className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                      selectedModel === 'thinkdeep'
                        ? 'bg-gray-800 text-white border border-gray-700'
                        : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  >
                    🧠 ThinkDeep
                  </button>
                </div>
                <span className="text-[10px] text-gray-500 italic">
                  {selectedModel === 'thinkfast'
                    ? '⚡ Faster scan (skips geo checks)'
                    : '🧠 Deeper AI crawl & comprehensive checks'}
                </span>
              </div>

              {selectedModel === 'thinkfast' && (
                <div className="text-[11px] text-amber-400 bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 flex items-start gap-2.5">
                  <span className="text-sm mt-0.5">⚠️</span>
                  <span>
                    <strong>Notice</strong>: The ThinkFast model only audits the main home page. To scan and diagnostics all subpages in your codebase, please select the <strong>ThinkDeep</strong> model.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Default state: show existing monitored sites if no tool selected */}
      {!activeTool && (
        <div className="flex flex-col gap-4">
          <h2 className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] uppercase flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#7d8187]" /> Monitored Codebases
          </h2>
 
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <RefreshCw className="h-7 w-7 text-primary animate-spin" />
            </div>
          ) : sites.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-gray-800 rounded-none bg-card/10 flex flex-col items-center justify-center">
              <span className="text-sm font-semibold text-gray-400">No websites monitored yet</span>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">Select the Secure Auditor tool above to run your first audit.</p>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedSites.map((site) => (
                  <SiteCard
                    key={site.id}
                    site={site}
                    onRescan={handleRescan}
                    isRescanning={rescanLoadingId === site.id}
                  />
                ))}
              </div>
              {sites.length > 6 && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={() => setShowAllSites(!showAllSites)}
                    className="px-5 py-2 border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[12px] tracking-[-0.02em] rounded-full transition-colors duration-200 cursor-pointer uppercase font-mono"
                  >
                    {showAllSites ? 'Show Less' : `View All Monitored Codebases (${sites.length})`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
 
      {/* Audit History Section */}
      {sites.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-[#1f2228] pt-8 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-[11px] tracking-[1.6px] text-[#7d8187] uppercase flex items-center gap-2">
              <History className="h-4 w-4 text-[#7d8187]" /> Complete Audit History
            </h2>
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">
              {allScans.length} Total Audits Run
            </span>
          </div>
 
          <div className="rounded-none border border-[#1f2228] bg-black/45 backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1f2228] bg-black/40 text-[#7d8187] font-mono text-[10px] tracking-[1.5px] uppercase">
                    <th className="p-4">Target Website</th>
                    <th className="p-4">Model</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Pages</th>
                    <th className="p-4">Grade</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900/50">
                  {displayedHistory.map((scan) => {
                    const dateStr = new Date(scan.created_at).toLocaleString();
                    const score = scan.overall_score !== null && scan.overall_score !== undefined ? Math.round(scan.overall_score) : null;
                    return (
                      <tr key={scan.id} className="hover:bg-white/[0.01] border-b border-[#1f2228] last:border-b-0 transition-colors duration-200">
                        <td className="p-4">
                          <div className="font-semibold text-white">{scan.siteLabel || (scan.siteUrl ? new URL(scan.siteUrl).hostname : 'unknown')}</div>
                          <div className="text-[10px] text-[#7d8187] font-mono mt-0.5">{scan.siteUrl}</div>
                        </td>
                        <td className="p-4 font-mono text-[10px]">
                          {scan.scan_model === 'thinkdeep' ? (
                            <span className="text-[#ff6308] font-bold">🧠 ThinkDeep</span>
                          ) : (
                            <span className="text-[#7d8187]">⚡ ThinkFast</span>
                          )}
                        </td>
                        <td className="p-4 text-gray-400">{dateStr}</td>
                        <td className="p-4 text-gray-400 font-mono">{scan.pages_crawled}</td>
                        <td className="p-4">
                          {scan.status === 'complete' && score !== null ? (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                              score >= 90 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              score >= 70 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}>
                              {score}/100
                            </span>
                          ) : (
                            <span className="text-gray-500 italic uppercase text-[9px] font-mono">{scan.status}</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          {scan.status === 'complete' ? (
                            <Link
                              href={`/scan/${scan.id}`}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-white/90 text-black font-sans font-medium text-[11px] transition duration-200 cursor-pointer shadow-md"
                            >
                              View Report <ArrowRight className="h-3 w-3" />
                            </Link>
                          ) : (
                            <span className="text-gray-600 font-mono text-[10px]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          {allScans.length > 5 && (
            <div className="flex justify-center mt-2">
              <button
                onClick={() => setShowAllHistory(!showAllHistory)}
                className="px-5 py-2.5 border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[12px] tracking-[-0.02em] rounded-full transition-colors duration-200 cursor-pointer uppercase font-mono"
              >
                {showAllHistory ? 'Show Less Audits' : `View All Scan History (${allScans.length})`}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
