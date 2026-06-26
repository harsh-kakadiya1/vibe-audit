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
    <div className="w-full bg-[#0c0c0b] border border-[#1f2228] rounded-full h-2 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function scoreColor(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-amber-500';
  return 'bg-rose-500';
}

function scoreTextColor(score: number) {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-amber-400';
  return 'text-rose-400';
}

function WinnerBadge({ winner }: { winner: boolean }) {
  if (!winner) return null;
  return (
    <span className="font-mono text-[9px] uppercase tracking-[1.2px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ml-2">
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
    { key: 'security' as const, label: 'Security', icon: ShieldCheck, color: 'text-rose-450' },
    { key: 'seo' as const, label: 'SEO', icon: Search, color: 'text-blue-450' },
    { key: 'performance' as const, label: 'Performance', icon: Zap, color: 'text-amber-450' },
    { key: 'gdpr' as const, label: 'GDPR & Privacy', icon: Lock, color: 'text-emerald-450' },
    { key: 'accessibility' as const, label: 'Accessibility', icon: Sparkles, color: 'text-indigo-450' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-5xl mx-auto px-4 md:px-0">

      {/* Header */}
      <div className="flex flex-col gap-1">
        <Link href="/dashboard" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[1.4px] text-[#7d8187] hover:text-white uppercase transition mb-4 w-fit">
          <ArrowLeft className="h-3 w-3" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Swords className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-pulse" />
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">VibeAudit Benchmarks</span>
            </div>
            <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl md:text-2xl mt-1" style={{ letterSpacing: '-0.02em' }}>
              Competitor Benchmarking
            </h1>
            <p className="text-gray-400 text-xs font-sans mt-0.5">
              Compare your site's security, SEO, and performance scores against any competitor side by side.
            </p>
          </div>
        </div>
      </div>

      {/* Input Panel */}
      <div className="relative rounded-3xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 grid sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-primary" /> Your Website
            </label>
            <input
              type="text"
              value={yourUrl}
              onChange={e => setYourUrl(e.target.value)}
              placeholder="https://yoursite.com"
              className="bg-[#0c0c0b] border border-[#1f2228] rounded-[24px] px-5 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] transition-all"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase flex items-center gap-1.5">
              <Swords className="h-3.5 w-3.5 text-violet-400" /> Competitor Website
            </label>
            <input
              type="text"
              value={competitorUrl}
              onChange={e => setCompetitorUrl(e.target.value)}
              placeholder="https://competitor.com"
              className="bg-[#0c0c0b] border border-[#1f2228] rounded-[24px] px-5 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-[#71717a] focus:ring-1 focus:ring-[#71717a] transition-all"
            />
          </div>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
          <button
            onClick={handleCompare}
            disabled={loading || !yourUrl || !competitorUrl}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-black font-normal text-sm px-8 py-3 rounded-full transition-all hover:bg-white/90 active:scale-95 disabled:bg-white/20 disabled:text-white/40 disabled:cursor-not-allowed cursor-pointer"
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
            <p className="text-[11px] text-gray-500 font-mono uppercase tracking-wider animate-pulse">
              ⏱ Crawling and auditing both codebases in parallel (30-90s)...
            </p>
          )}
        </div>

        {error && (
          <p className="text-xs text-rose-450 mt-1 flex items-center gap-1.5 font-mono">
            <AlertTriangle className="h-3.5 w-3.5" /> {error}
          </p>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-300">

          {/* Overall Score Hero */}
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { data: result.yours, label: 'Your Site' },
              { data: result.competitor, label: 'Competitor' },
            ].map(({ data, label }) => (
              <div key={label} className="relative rounded-3xl border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 overflow-hidden">
                <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] ${label === 'Your Site' ? 'from-primary/5' : 'from-violet-500/5'} via-transparent to-transparent pointer-events-none`} />
                
                <div className="relative z-10 flex items-center justify-between mb-4">
                  <div>
                    <p className={`font-mono text-[10px] tracking-[1.4px] uppercase ${label === 'Your Site' ? 'text-primary' : 'text-violet-400'}`}>{label}</p>
                    <p className="text-xs text-[#7d8187] truncate max-w-[220px] font-sans mt-0.5">{data.url}</p>
                  </div>
                  <span className="font-mono text-[10px] tracking-[1.2px] uppercase text-[#7d8187] bg-[#0c0c0b] border border-[#1f2228] rounded-full px-2.5 py-0.5">
                    {data.framework}
                  </span>
                </div>

                <div className="relative z-10 flex items-end gap-3 mb-5">
                  <span className={`font-sans font-normal text-5xl tracking-tight text-white`}>
                    {data.scores.overall}
                  </span>
                  <span className="text-gray-500 text-xs mb-1 font-mono uppercase tracking-wider">/ 100 overall</span>
                  {result.yours.scores.overall > result.competitor.scores.overall && label === 'Your Site' && (
                    <WinnerBadge winner />
                  )}
                  {result.competitor.scores.overall > result.yours.scores.overall && label === 'Competitor' && (
                    <WinnerBadge winner />
                  )}
                </div>

                <div className="relative z-10 flex flex-col gap-3">
                  {categories.map(({ key, label: catLabel, icon: Icon, color }) => (
                    <div key={key}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="flex items-center gap-1.5 text-gray-300 font-sans">
                          <Icon className="h-3.5 w-3.5 text-gray-500" /> {catLabel}
                        </span>
                        <span className={`font-mono font-bold ${scoreTextColor(data.scores[key])}`}>
                          {data.scores[key]}
                        </span>
                      </div>
                      <ScoreBar score={data.scores[key]} color={scoreColor(data.scores[key])} />
                    </div>
                  ))}
                </div>

                <div className="relative z-10 mt-4 pt-4 border-t border-[#1f2228] grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-rose-400 font-sans text-sm font-normal">{data.criticalIssues}</p>
                    <p className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Critical</p>
                  </div>
                  <div>
                    <p className="text-amber-400 font-sans text-sm font-normal">{data.highIssues}</p>
                    <p className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">High</p>
                  </div>
                  <div>
                    <p className="text-gray-300 font-sans text-sm font-normal">{data.pagesCrawled}</p>
                    <p className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Pages</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Score Comparison Table */}
          <div className="glass-panel rounded-3xl border border-[#1f2228] bg-black/45 backdrop-blur-md overflow-hidden p-6 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-sans font-normal text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-violet-400" /> Score Breakdown
              </h3>
              <p className="text-xs text-[#7d8187] font-sans mt-0.5">Category-by-category performance difference.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#1f2228]">
                    <th className="pb-3 text-left font-mono text-[10px] text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="pb-3 text-center font-mono text-[10px] text-primary uppercase tracking-wider">Your Site</th>
                    <th className="pb-3 text-center font-mono text-[10px] text-violet-400 uppercase tracking-wider">Competitor</th>
                    <th className="pb-3 text-center font-mono text-[10px] text-gray-500 uppercase tracking-wider">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f2228]/45">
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
                      <tr key={label} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-4 text-gray-300 font-sans flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5 text-gray-500" /> {label}
                        </td>
                        <td className="py-4 text-center">
                          <span className={`font-mono font-bold ${scoreTextColor(yourScore)}`}>{yourScore}</span>
                        </td>
                        <td className="py-4 text-center">
                          <span className={`font-mono font-bold ${scoreTextColor(compScore)}`}>{compScore}</span>
                        </td>
                        <td className="py-4 text-center">
                          <span className={`font-mono font-bold text-xs ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-rose-400' : 'text-gray-500'}`}>
                            {diff > 0 ? '+' : ''}{diff}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Issues from Your Site */}
          {result.yours.topIssues.length > 0 && (
            <div className="glass-panel rounded-3xl border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-sans font-normal text-white flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" /> Your Top Issues to Fix
                </h3>
                <p className="text-xs text-[#7d8187] font-sans mt-0.5">Critical and high severity items impacting your score.</p>
              </div>
              <div className="divide-y divide-[#1f2228]/40 border border-[#1f2228] bg-black/20 rounded-2xl overflow-hidden">
                {result.yours.topIssues.map((issue, i) => (
                  <div key={i} className="px-5 py-4 flex items-center gap-4 hover:bg-white/[0.01] transition-colors">
                    <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      issue.severity === 'critical'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>{issue.severity}</span>
                    <span className="text-xs text-gray-300 flex-1 font-sans">{issue.title}</span>
                    <span className="font-mono text-[10px] tracking-wider text-gray-500 uppercase">{issue.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] font-mono tracking-wider uppercase text-gray-600 text-center pb-4">
            Scans crawl up to 3 pages per codebase. Run a full Secure Audit for deeper analysis.
          </p>
        </div>
      )}

      {/* Comparison History */}
      {history.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-[#1f2228] pt-8 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-sans font-normal text-gray-350 flex items-center gap-2">
              <History className="h-4 w-4 text-gray-500" /> Comparison History
            </h2>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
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
                  className="group relative rounded-2xl border border-[#1f2228] bg-[#0e0f12]/60 hover:bg-[#12141a]/95 hover:border-gray-700/80 transition-all duration-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex-1 min-w-0 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                      <Swords className="h-4.5 w-4.5 text-violet-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white truncate max-w-[200px]" title={item.yourUrl}>
                          {getHost(item.yourUrl)}
                        </span>
                        <span className="text-[9px] text-gray-600 font-mono uppercase tracking-wider">vs</span>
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
                      <div className="flex flex-col items-center min-w-[36px]">
                        <span className="text-[8px] font-mono text-gray-550 uppercase tracking-wider">You</span>
                        <span className={`text-xs font-mono font-black ${scoreTextColor(yourScore)}`}>
                          {yourScore}
                        </span>
                      </div>
                      <span className="text-gray-800 text-xs font-mono">|</span>
                      {/* Competitor Score */}
                      <div className="flex flex-col items-center min-w-[36px]">
                        <span className="text-[8px] font-mono text-gray-550 uppercase tracking-wider">Them</span>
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
                        className="p-2 rounded-full border border-[#1f2228] bg-transparent text-gray-500 hover:text-white hover:border-[#474747] transition cursor-pointer"
                        title="Re-run benchmark"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => deleteFromHistory(item.id, e)}
                        className="p-2 rounded-full border border-[#1f2228] bg-transparent text-gray-500 hover:text-rose-400 hover:border-rose-900/40 transition cursor-pointer"
                        title="Remove from history"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </button>
                      <ChevronRight className="h-4 w-4 text-gray-550 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all duration-300" />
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
