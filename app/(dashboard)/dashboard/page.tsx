'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../lib/supabase/client';
import UrlInput from '../../../components/dashboard/UrlInput';
import SiteCard from '../../../components/dashboard/SiteCard';
import { Site, Scan } from '../../../types';
import { ShieldCheck, Plus, RefreshCw, Layers, BarChart3, ArrowRight, Swords } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<(Site & { scans?: Scan[] })[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [rescanLoadingId, setRescanLoadingId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<'auditor' | null>(null);
  const [selectedModel, setSelectedModel] = useState<'thinkfast' | 'thinkdeep'>('thinkfast');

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
      setSites(formattedSites);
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
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize scan.');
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
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize re-scan.');
    } finally {
      setRescanLoadingId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto">

      {/* Tools Section */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Available Tools</h2>
        <div className="grid sm:grid-cols-2 gap-4">

          {/* Tool 1: Secure Auditor */}
          <button
            onClick={() => setActiveTool(activeTool === 'auditor' ? null : 'auditor')}
            className={`group relative text-left rounded-2xl p-5 border transition-all duration-200 ${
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
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sites.map((site) => (
                  <SiteCard
                    key={site.id}
                    site={site}
                    onRescan={handleRescan}
                    isRescanning={rescanLoadingId === site.id}
                  />
                ))}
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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sites.map((site) => (
                <SiteCard
                  key={site.id}
                  site={site}
                  onRescan={handleRescan}
                  isRescanning={rescanLoadingId === site.id}
                />
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
