'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../lib/supabase/client';
import UrlInput from '../../../components/dashboard/UrlInput';
import SiteCard from '../../../components/dashboard/SiteCard';
import { Site, Scan } from '../../../types';
import { ShieldCheck, Plus, RefreshCw, Layers, BarChart3, ArrowRight, Swords, History, Cpu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useNotification } from '../../../components/layout/NotificationContext';

export default function DashboardPage() {
  const supabase = createClient();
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
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const res = await fetch('/api/sites');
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
    setLoading(false);
  }

  useEffect(() => {
    loadSites();
  }, []);

  const handleStartScan = async (url: string) => {
    setAuditLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, scanModel: selectedModel }),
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
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto">

      {/* Tools Section */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Available Tools</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* Tool 1: Secure Auditor */}
          <button
            onClick={() => setActiveTool(activeTool === 'auditor' ? null : 'auditor')}
            className={`group relative text-left rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
              activeTool === 'auditor'
                ? 'border-primary/60 bg-primary/8 shadow-lg shadow-primary/10'
                : 'border-gray-800 bg-black/20 hover:border-gray-700 hover:bg-white/[0.03]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                activeTool === 'auditor' ? 'bg-primary/20 text-primary' : 'bg-gray-900 text-gray-400 group-hover:text-primary group-hover:bg-primary/10'
              }`}>
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Secure Auditor</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Active</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Crawl any URL for security holes, SEO gaps, and performance issues. Get AI-powered fix prompts.</p>
                <div className="flex gap-3 mt-3">
                  {['Security', 'SEO', 'Performance'].map(tag => (
                    <span key={tag} className="text-[10px] text-gray-500 bg-gray-900 border border-gray-800 rounded-md px-2 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </button>

          {/* Tool 2: Competitor Benchmarking */}
          <Link
            href="/compare"
            className="group relative text-left rounded-2xl p-5 border border-gray-800 bg-black/20 hover:border-violet-700/50 hover:bg-violet-500/[0.04] transition-all duration-200"
          >
            <div className="flex items-start gap-4">
              <div className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gray-900 text-gray-400 group-hover:text-violet-400 group-hover:bg-violet-500/10 transition-colors">
                <Swords className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Competitor Benchmarking</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/20">New</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Compare your site's security, SEO, and performance scores against any competitor side by side.</p>
                <div className="flex gap-3 mt-3">
                  {['Compare', 'Insights', 'Benchmarks'].map(tag => (
                    <span key={tag} className="text-[10px] text-gray-500 bg-gray-900 border border-gray-800 rounded-md px-2 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-700 group-hover:text-violet-400 transition-colors mt-1 flex-shrink-0" />
            </div>
          </Link>

          {/* Tool 3: Page-by-Page Insights */}
          <button
            onClick={() => setActiveTool(activeTool === 'insights' ? null : 'insights')}
            className={`group relative text-left rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
              activeTool === 'insights'
                ? 'border-amber-500/60 bg-amber-500/8 shadow-lg shadow-amber-500/10'
                : 'border-gray-800 bg-black/20 hover:border-gray-700 hover:bg-white/[0.03]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                activeTool === 'insights' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-900 text-gray-400 group-hover:text-amber-400 group-hover:bg-amber-500/10'
              }`}>
                <Cpu className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Page Insights</h3>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">New</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Inspect page-specific diagnostic breakdowns. Get targeted AI advice and page-wide merged prompts.</p>
                <div className="flex gap-3 mt-3">
                  {['Pages', 'AI Advice', 'Fixes'].map(tag => (
                    <span key={tag} className="text-[10px] text-gray-500 bg-gray-900 border border-gray-800 rounded-md px-2 py-0.5">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </button>

        </div>
      </div>

      {/* Secure Auditor Panel — expands inline when active */}
      {activeTool === 'auditor' && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">Secure Auditor</h1>
              <p className="text-gray-400 text-xs">Audit any project endpoint for exposed credentials, SEO gaps, or latency.</p>
            </div>
          </div>

          {/* URL Input Area */}
          <div className="glass-panel rounded-2xl p-5 border border-gray-800/80 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" /> Audit New Target
            </h3>
            <UrlInput onSubmit={handleStartScan} loading={auditLoading} />
            
            {/* Model Selector */}
            <div className="flex flex-wrap items-center gap-4 mt-2">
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
            <h2 className="text-sm font-bold text-gray-300 flex items-center gap-2">
              <Layers className="h-4 w-4 text-gray-400" /> Monitored Codebases
            </h2>

            {loading ? (
              <div className="flex justify-center items-center py-16">
                <RefreshCw className="h-7 w-7 text-primary animate-spin" />
              </div>
            ) : sites.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-gray-800 rounded-2xl bg-card/10 flex flex-col items-center justify-center">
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
                      className="px-5 py-2 border border-gray-800 hover:border-gray-700 bg-black/40 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer"
                    >
                      {showAllSites ? 'Show Less' : `View All Monitored Codebases (${sites.length})`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Page Insights Panel — expands inline when active */}
      {activeTool === 'insights' && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <Cpu className="h-6 w-6 text-amber-500" />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">Page-by-Page Insights</h1>
              <p className="text-gray-400 text-xs">Run granular diagnostics and generate targeted AI code-fix advice for every subpage.</p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 border border-gray-800/80 flex flex-col gap-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-1 flex items-center gap-2">
                <Plus className="h-4 w-4 text-amber-500" /> Analyze New Target URL
              </h3>
              <p className="text-xs text-gray-500">Enter a website URL below to run page diagnostics manually. Access to the detailed subpage reports costs 1 token on the Free plan.</p>
            </div>
            
            <UrlInput onSubmit={handleStartPageInsightsScan} loading={insightsLoading} />

            {/* Model Selector */}
            <div className="flex flex-wrap items-center gap-4 mt-1 border-t border-gray-950 pt-4">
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
      )}

      {/* Default state: show existing monitored sites if no tool selected */}
      {!activeTool && (
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold text-gray-300 flex items-center gap-2">
            <Layers className="h-4 w-4 text-gray-400" /> Monitored Codebases
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <RefreshCw className="h-7 w-7 text-primary animate-spin" />
            </div>
          ) : sites.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-gray-800 rounded-2xl bg-card/10 flex flex-col items-center justify-center">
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
                    className="px-5 py-2 border border-gray-800 hover:border-gray-700 bg-black/40 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer"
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
        <div className="flex flex-col gap-4 border-t border-gray-800/60 pt-8 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-300 flex items-center gap-2">
              <History className="h-4 w-4 text-gray-400" /> Complete Audit History
            </h2>
            <span className="text-[10px] font-mono text-gray-500 uppercase">
              {allScans.length} Total Audits Run
            </span>
          </div>

          <div className="glass-card rounded-2xl border border-gray-800/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-800/60 bg-black/20 text-gray-400 font-mono text-[9px] uppercase tracking-wider">
                    <th className="p-4">Target Website</th>
                    <th className="p-4">Model</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Pages</th>
                    <th className="p-4">Grade</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850">
                  {displayedHistory.map((scan) => {
                    const dateStr = new Date(scan.created_at).toLocaleString();
                    const score = scan.overall_score !== null && scan.overall_score !== undefined ? Math.round(scan.overall_score) : null;
                    return (
                      <tr key={scan.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="p-4">
                          <div className="font-semibold text-white">{scan.siteLabel || (scan.siteUrl ? new URL(scan.siteUrl).hostname : 'unknown')}</div>
                          <div className="text-[10px] text-gray-500 font-mono mt-0.5">{scan.siteUrl}</div>
                        </td>
                        <td className="p-4 font-mono text-[10px]">
                          {scan.scan_model === 'thinkdeep' ? (
                            <span className="text-[#2563eb]">🧠 ThinkDeep</span>
                          ) : (
                            <span className="text-gray-400">⚡ ThinkFast</span>
                          )}
                        </td>
                        <td className="p-4 text-gray-400">{dateStr}</td>
                        <td className="p-4 text-gray-400 font-mono">{scan.pages_crawled}</td>
                        <td className="p-4">
                          {scan.status === 'complete' && score !== null ? (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                              score >= 90 ? 'bg-emerald-500/10 text-emerald-400' :
                              score >= 70 ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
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
                              className="inline-flex items-center gap-1 text-primary hover:text-white font-semibold transition"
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
                className="px-5 py-2 border border-gray-800 hover:border-gray-700 bg-black/40 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer"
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
