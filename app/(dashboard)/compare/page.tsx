'use client';

import React, { useState, useEffect } from 'react';
import {
  Swords, ShieldCheck, TrendingUp, Globe, AlertTriangle,
  ChevronRight, BarChart3, Zap, Search, RefreshCw, ArrowLeft,
  Lock, Sparkles, History
} from 'lucide-react';
import Link from 'next/link';

interface ScoreData {
  url: string;
  framework: string;
  pagesCrawled: number;
  scores: {
    security: number;
    seo: number;
    performance: number;
    gdpr: number;
    accessibility: number;
    overall: number;
  };
  issuesByCategory: {
    security: number;
    seo: number;
    performance: number;
    gdpr: number;
    accessibility: number;
  };
  criticalIssues: number;
  highIssues: number;
  topIssues: { title: string; category: string; severity: string }[];
}

interface BenchmarkResult {
  yours: ScoreData;
  competitor: ScoreData;
}

interface CompareHistoryItem {
  id: string;
  yourUrl: string;
  competitorUrl: string;
  timestamp: string;
  result: BenchmarkResult;
}

function ScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
      <div
        className={`h-2 rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function scoreColor(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-amber-500';
  return 'bg-red-500';
}

function scoreTextColor(score: number) {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-red-400';
}

function WinnerBadge({ winner }: { winner: boolean }) {
  if (!winner) return null;
  return (
    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 ml-1">
      Winner
    </span>
  );
}

export default function ComparePage() {
  const [yourUrl, setYourUrl] = useState('');
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<CompareHistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('vibe-audit-compare-history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load comparison history:', e);
    }
  }, []);

  // Save item to history helper
  const saveToHistory = (item: CompareHistoryItem) => {
    try {
      setHistory(prev => {
        // Prevent duplicate comparisons of same URLs, placing latest at the top
        const filtered = prev.filter(
          h => !(
            (h.yourUrl === item.yourUrl && h.competitorUrl === item.competitorUrl) ||
            (h.yourUrl === item.competitorUrl && h.competitorUrl === item.yourUrl)
          )
        );
        const updated = [item, ...filtered].slice(0, 10);
        localStorage.setItem('vibe-audit-compare-history', JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.error('Failed to save comparison history:', e);
    }
  };

  // Delete from history helper
  const deleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = history.filter(h => h.id !== id);
      setHistory(updated);
      localStorage.setItem('vibe-audit-compare-history', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete comparison history:', e);
    }
  };

  // Load history comparison into active state
  const loadFromHistory = (item: CompareHistoryItem) => {
    setYourUrl(item.yourUrl);
    setCompetitorUrl(item.competitorUrl);
    setResult(item.result);
    setError('');
  };

  const handleCompare = async () => {
    if (!yourUrl || !competitorUrl) return;
    setLoading(true);
    setError('');
    setResult(null);

    // Basic normalize URL helpers
    const prepareUrl = (url: string) => {
      let clean = url.trim();
      if (!/^https?:\/\//i.test(clean)) {
        clean = `https://${clean}`;
      }
      return clean;
    };

    const cleanYourUrl = prepareUrl(yourUrl);
    const cleanCompUrl = prepareUrl(competitorUrl);

    try {
      const res = await fetch('/api/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ yourUrl: cleanYourUrl, competitorUrl: cleanCompUrl }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
        saveToHistory({
          id: Date.now().toString(),
          yourUrl: cleanYourUrl,
          competitorUrl: cleanCompUrl,
          timestamp: new Date().toISOString(),
          result: data
        });
      }
    } catch {
      setError('Benchmark failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { key: 'security' as const, label: 'Security', icon: ShieldCheck, color: 'text-rose-400' },
    { key: 'seo' as const, label: 'SEO', icon: Search, color: 'text-blue-400' },
    { key: 'performance' as const, label: 'Performance', icon: Zap, color: 'text-amber-400' },
    { key: 'gdpr' as const, label: 'GDPR & Privacy', icon: Lock, color: 'text-emerald-400' },
    { key: 'accessibility' as const, label: 'Accessibility', icon: Sparkles, color: 'text-indigo-400' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex flex-col gap-1">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition mb-2 w-fit">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <Swords className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Competitor Benchmarking</h1>
            <p className="text-gray-400 text-sm">Compare your site's scores against any competitor side by side.</p>
          </div>
        </div>
      </div>

      {/* Input Panel */}
      <div className="glass-panel rounded-2xl p-6 border border-gray-800/80">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-primary" /> Your Website
            </label>
            <input
              type="text"
              value={yourUrl}
              onChange={e => setYourUrl(e.target.value)}
              placeholder="https://yoursite.com"
              className="bg-black/40 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-primary/60 transition"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
              <Swords className="h-3.5 w-3.5 text-violet-400" /> Competitor Website
            </label>
            <input
              type="text"
              value={competitorUrl}
              onChange={e => setCompetitorUrl(e.target.value)}
              placeholder="https://competitor.com"
              className="bg-black/40 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-violet-500/60 transition"
            />
          </div>
        </div>

        <button
          onClick={handleCompare}
          disabled={loading || !yourUrl || !competitorUrl}
          className="mt-5 w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-primary text-white font-bold text-sm px-8 py-3 rounded-xl transition hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> Scanning both sites…
            </>
          ) : (
            <>
              <BarChart3 className="h-4 w-4" /> Run Benchmark
            </>
          )}
        </button>

        {loading && (
          <p className="text-xs text-gray-500 mt-3">
            ⏱ Crawling and auditing both sites in parallel. This takes 30–90 seconds…
          </p>
        )}

        {error && (
          <p className="text-xs text-red-400 mt-3 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> {error}
          </p>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-300">

          {/* Overall Score Hero */}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { data: result.yours, label: 'Your Site', accent: 'border-primary/40 bg-primary/5', badgeColor: 'text-primary', ring: 'ring-primary/20' },
              { data: result.competitor, label: 'Competitor', accent: 'border-violet-500/40 bg-violet-500/5', badgeColor: 'text-violet-400', ring: 'ring-violet-500/20' },
            ].map(({ data, label, accent, badgeColor, ring }) => (
              <div key={label} className={`rounded-2xl border p-6 ${accent}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-widest ${badgeColor}`}>{label}</p>
                    <p className="text-sm text-gray-400 truncate max-w-[220px]">{data.url}</p>
                  </div>
                  <span className={`text-xs text-gray-500 bg-gray-900 border border-gray-800 rounded-lg px-2 py-1`}>
                    {data.framework}
                  </span>
                </div>

                <div className="flex items-end gap-3 mb-5">
                  <span className={`text-5xl font-black ${scoreTextColor(data.scores.overall)}`}>
                    {data.scores.overall}
                  </span>
                  <span className="text-gray-500 text-sm mb-2">/ 100 overall</span>
                  {result.yours.scores.overall > result.competitor.scores.overall && label === 'Your Site' && (
                    <WinnerBadge winner />
                  )}
                  {result.competitor.scores.overall > result.yours.scores.overall && label === 'Competitor' && (
                    <WinnerBadge winner />
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  {categories.map(({ key, label: catLabel, icon: Icon, color }) => (
                    <div key={key}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className={`flex items-center gap-1.5 ${color}`}>
                          <Icon className="h-3.5 w-3.5" /> {catLabel}
                        </span>
                        <span className={`font-bold ${scoreTextColor(data.scores[key])}`}>
                          {data.scores[key]}
                        </span>
                      </div>
                      <ScoreBar score={data.scores[key]} color={scoreColor(data.scores[key])} />
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-800/60 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-red-400 font-bold text-sm">{data.criticalIssues}</p>
                    <p className="text-[10px] text-gray-600">Critical</p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-bold text-sm">{data.highIssues}</p>
                    <p className="text-[10px] text-gray-600">High</p>
                  </div>
                  <div>
                    <p className="text-gray-300 font-bold text-sm">{data.pagesCrawled}</p>
                    <p className="text-[10px] text-gray-600">Pages</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Score Comparison Table */}
          <div className="glass-panel rounded-2xl border border-gray-800/80 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800/60">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-violet-400" /> Score Breakdown
              </h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-900">
                  <th className="text-left px-6 py-3 text-xs text-gray-500 font-semibold">Category</th>
                  <th className="text-center px-4 py-3 text-xs text-primary font-semibold">Your Site</th>
                  <th className="text-center px-4 py-3 text-xs text-violet-400 font-semibold">Competitor</th>
                  <th className="text-center px-4 py-3 text-xs text-gray-500 font-semibold">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900/60">
                {[
                  { label: 'Overall', yourScore: result.yours.scores.overall, compScore: result.competitor.scores.overall, icon: BarChart3 },
                  { label: 'Security', yourScore: result.yours.scores.security, compScore: result.competitor.scores.security, icon: ShieldCheck },
                  { label: 'SEO', yourScore: result.yours.scores.seo, compScore: result.competitor.scores.seo, icon: Search },
                  { label: 'Performance', yourScore: result.yours.scores.performance, compScore: result.competitor.scores.performance, icon: Zap },
                  { label: 'GDPR & Privacy', yourScore: result.yours.scores.gdpr, compScore: result.competitor.scores.gdpr, icon: Lock },
                  { label: 'Accessibility', yourScore: result.yours.scores.accessibility, compScore: result.competitor.scores.accessibility, icon: Sparkles },
                ].map(({ label, yourScore, compScore, icon: Icon }) => {
                  const diff = yourScore - compScore;
                  return (
                    <tr key={label} className="hover:bg-white/[0.01] transition">
                      <td className="px-6 py-3.5 text-gray-300 flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-gray-600" /> {label}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`font-bold ${scoreTextColor(yourScore)}`}>{yourScore}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`font-bold ${scoreTextColor(compScore)}`}>{compScore}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`font-bold text-sm ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-gray-500'}`}>
                          {diff > 0 ? '+' : ''}{diff}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Top Issues from Your Site */}
          {result.yours.topIssues.length > 0 && (
            <div className="glass-panel rounded-2xl border border-gray-800/80 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-800/60">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" /> Your Top Issues to Fix
                </h3>
              </div>
              <div className="divide-y divide-gray-900/60">
                {result.yours.topIssues.map((issue, i) => (
                  <div key={i} className="px-6 py-3.5 flex items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                      issue.severity === 'critical'
                        ? 'bg-red-500/10 text-red-400 border-red-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>{issue.severity}</span>
                    <span className="text-sm text-gray-300 flex-1">{issue.title}</span>
                    <span className="text-xs text-gray-600 capitalize">{issue.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-gray-600 text-center pb-4">
            Scans crawl up to 3 pages per site for speed. Run a full Secure Audit for deeper analysis.
          </p>
        </div>
      )}

      {/* Comparison History */}
      {history.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-gray-800/60 pt-8 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-300 flex items-center gap-2">
              <History className="h-4 w-4 text-gray-400" /> Comparison History
            </h2>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
              {history.length} Recent Runs
            </span>
          </div>

          <div className="grid gap-3">
            {history.map((item) => {
              const dateStr = new Date(item.timestamp).toLocaleDateString();
              const yourScore = Math.round(item.result.yours.scores.overall);
              const competitorScore = Math.round(item.result.competitor.scores.overall);
              
              // Helper to parse clean hostnames
              const getHost = (url: string) => {
                try {
                  return new URL(url).hostname;
                } catch {
                  return url;
                }
              };

              return (
                <div
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="group relative rounded-xl border border-gray-800/80 bg-[#0e0f12]/60 hover:bg-[#12141a]/95 hover:border-gray-700/80 transition-all duration-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer shadow-sm hover:shadow-md"
                >
                  <div className="flex-1 min-w-0 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                      <Swords className="h-4 w-4 text-violet-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white truncate max-w-[200px]" title={item.yourUrl}>
                          {getHost(item.yourUrl)}
                        </span>
                        <span className="text-[10px] text-gray-600 font-mono">vs</span>
                        <span className="text-xs font-bold text-gray-400 truncate max-w-[200px]" title={item.competitorUrl}>
                          {getHost(item.competitorUrl)}
                        </span>
                      </div>
                      <span className="text-[9px] text-gray-500 font-mono block mt-0.5">
                        Compared on {dateStr}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="flex items-center gap-4">
                      {/* Your Score */}
                      <div className="flex flex-col items-center min-w-[32px]">
                        <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">You</span>
                        <span className={`text-xs font-mono font-black ${scoreTextColor(yourScore)}`}>
                          {yourScore}
                        </span>
                      </div>
                      <span className="text-gray-800 text-xs font-mono">|</span>
                      {/* Competitor Score */}
                      <div className="flex flex-col items-center min-w-[32px]">
                        <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">Them</span>
                        <span className={`text-xs font-mono font-black ${scoreTextColor(competitorScore)}`}>
                          {competitorScore}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setYourUrl(item.yourUrl);
                          setCompetitorUrl(item.competitorUrl);
                          handleCompare();
                        }}
                        className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 transition cursor-pointer"
                        title="Re-run benchmark"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => deleteFromHistory(item.id, e)}
                        className="p-1.5 rounded-lg bg-gray-900 hover:bg-rose-950/40 text-gray-500 hover:text-rose-400 border border-gray-800 hover:border-rose-900/40 transition cursor-pointer"
                        title="Remove from history"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </button>
                      <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all duration-300" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
