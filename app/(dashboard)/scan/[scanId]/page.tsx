'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import ScoreCard from '../../../../components/scan/ScoreCard';
import IssueList from '../../../../components/scan/IssueList';
import FixPromptBox from '../../../../components/scan/FixPromptBox';
import ScanProgress from '../../../../components/scan/ScanProgress';
import PageInsights from '../../../../components/scan/PageInsights';
import { Issue, Scan } from '../../../../types';
import { RefreshCw, ArrowLeft, ShieldCheck, Sparkles, Lock, Unlock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Logo from '../../../../components/brand/Logo';
import { useNotification } from '../../../../components/layout/NotificationContext';

interface ScanResultsPageProps {
  params: Promise<{ scanId: string }>;
}

export default function ScanResultsPage({ params }: ScanResultsPageProps) {
  const router = useRouter();
  const { scanId } = use(params);
  const { showAlert } = useNotification();

  const [loading, setLoading] = useState(true);
  const [scan, setScan] = useState<(Scan & { sites?: any }) | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [plan, setPlan] = useState<string>('free');
  const [credits, setCredits] = useState<number>(0);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isGated, setIsGated] = useState(false);
  const [totalIssuesCount, setTotalIssuesCount] = useState(0);

  const [isResolving, setIsResolving] = useState(false);
  const [viewMode, setViewMode] = useState<'standard' | 'pages'>('standard');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const handleScoreCardClick = (category: string) => {
    setCategoryFilter((prev) => (prev === category ? 'all' : category));
  };

  // Poll status while scan is running
  const [scanStatus, setScanStatus] = useState<string>('queued');
  const [pagesScrawled, setPagesScrawled] = useState(0);
  const [issuesFound, setIssuesFound] = useState(0);

  async function fetchResults() {
    try {
      const res = await fetch(`/api/scan/results/${scanId}`);
      if (!res.ok) {
        if (res.status === 403 || res.status === 404) {
          router.push('/dashboard');
        }
        return;
      }
      const data = await res.json();
      setScan(data.scan);
      setIssues(data.issues);
      setPlan(data.plan);
      setCredits(data.credits);
      setIsGated(data.isGated);
      setTotalIssuesCount(data.totalIssuesCount);
      setScanStatus(data.scan.status);

      // Select first issue by default if available
      if (data.issues && data.issues.length > 0 && !selectedIssue) {
        setSelectedIssue(data.issues[0]);
      }
    } catch (err) {
      console.error('Error fetching scan results:', err);
    } finally {
      setLoading(false);
    }
  }

  // Read query parameters for view mode
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'pages' || params.get('tab') === 'pages') {
        setViewMode('pages');
      }
    }
  }, []);

  // Effect to load final results or poll if queued/running
  useEffect(() => {
    let intervalId: any;

    const pollStatus = async () => {
      try {
        const res = await fetch(`/api/scan/status/${scanId}`);
        if (!res.ok) return;
        const data = await res.json();
        
        setScanStatus(data.status);
        setPagesScrawled(data.pagesScrawled);
        setIssuesFound(data.issuesFound);

        if (data.status === 'complete' || data.status === 'failed') {
          clearInterval(intervalId);
          fetchResults();
        }
      } catch (err) {
        console.error('Error polling status:', err);
      }
    };

    // Initial check
    fetchResults().then(() => {
      if (scanStatus === 'queued' || scanStatus === 'running') {
        intervalId = setInterval(pollStatus, 3000);
      }
    });

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [scanId, scanStatus]);

  const handleMarkResolved = async (issueId: string) => {
    setIsResolving(true);
    try {
      const res = await fetch(`/api/scan/issues/${issueId}/resolve`, {
        method: 'PATCH',
      });
      if (res.ok) {
        const updatedIssue = await res.json();
        // Update local issues state
        setIssues((prev) =>
          prev.map((i) => (i.id === issueId ? { ...i, is_resolved: true } : i))
        );
        // Update selected issue
        if (selectedIssue?.id === issueId) {
          setSelectedIssue({ ...selectedIssue, is_resolved: true });
        }
      }
    } catch (err) {
      console.error('Error resolving issue:', err);
    } finally {
      setIsResolving(false);
    }
  };

  const handleUnlockPageAnalysis = async () => {
    setIsUnlocking(true);
    try {
      const res = await fetch(`/api/scan/${scanId}/unlock-page-analysis`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCredits(data.creditsRemaining);
        setScan(prev => prev ? { ...prev, page_analysis_unlocked: true } : null);
        showAlert({
          title: "Analysis Unlocked",
          message: "Page-by-page analysis has been successfully unlocked using 1 token.",
          type: "success",
          ctaText: "Acknowledge"
        });
      } else {
        showAlert({
          title: "Unlock Failed",
          message: data.error || "An error occurred while unlocking.",
          type: "error",
          ctaText: "Dismiss"
        });
      }
    } catch (err) {
      console.error('Error unlocking page analysis:', err);
      showAlert({
        title: "Unlock Error",
        message: "Failed to connect to the server.",
        type: "error",
        ctaText: "Try Again"
      });
    } finally {
      setIsUnlocking(false);
    }
  };

  const isScanning = scanStatus === 'queued' || scanStatus === 'running';

  if (loading && !isScanning) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <Logo size={48} iconOnly className="animate-pulse" />
        <p className="text-xs text-gray-500 font-medium tracking-wide">Retrieving scan data...</p>
      </div>
    );
  }

  if (isScanning) {
    return (
      <div className="flex-1 flex items-center justify-center py-12">
        <ScanProgress
          status={scanStatus}
          url={scan?.sites?.url || 'Site'}
          pagesScrawled={pagesScrawled}
          issuesFound={issuesFound}
        />
      </div>
    );
  }

  if (scanStatus === 'failed') {
    return (
      <div className="max-w-md mx-auto text-center py-20 flex flex-col items-center">
        <h2 className="text-xl font-bold text-rose-400">Scan Failed</h2>
        <p className="text-sm text-gray-500 mt-2">We encountered a browser error or timeout trying to crawl this URL. Please verify the URL is public and loadable.</p>
        <Link href="/dashboard" className="mt-6 bg-primary text-white px-4 py-2 rounded-xl text-xs font-semibold">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-7xl mx-auto">
      {/* Header with back navigation */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="h-9 w-9 border border-[#474747] hover:border-white rounded-full flex items-center justify-center bg-transparent text-gray-400 hover:text-white transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl truncate max-w-[300px]" style={{ letterSpacing: '-0.02em' }}>
                {viewMode === 'pages' ? 'Page Insights' : 'Audit Report'}: {scan?.sites?.label}
              </h1>
              {scan?.scan_model && (
                <span className={`text-[9px] font-mono tracking-wider px-2 py-0.5 rounded-full border ${
                  scan.scan_model === 'thinkdeep'
                    ? 'bg-[#ff6308]/10 text-[#ff6308] border-[#ff6308]/20'
                    : 'bg-gray-800 text-[#7d8187] border-gray-700'
                }`}>
                  {scan.scan_model === 'thinkdeep' ? '🧠 ThinkDeep 1.0' : '⚡ ThinkFast 1.0'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#7d8187] font-mono mt-0.5 truncate max-w-[300px]">
              {scan?.sites?.url}
            </p>
          </div>
        </div>

        {isGated && (
          <Link
            href="/settings"
            className="flex items-center gap-1.5 px-4 py-1.5 bg-transparent border border-yellow-500/30 hover:border-yellow-400 text-yellow-400 rounded-full text-xs font-medium transition duration-200"
          >
            <Sparkles className="h-3.5 w-3.5" /> Upgrade to Pro
          </Link>
        )}
      </div>

      {/* Row of Score Gauges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <ScoreCard 
          title="Security Score" 
          score={scan?.security_score} 
          isActive={categoryFilter === 'security'} 
          onClick={() => handleScoreCardClick('security')} 
        />
        <ScoreCard 
          title="SEO Score" 
          score={scan?.seo_score} 
          isActive={categoryFilter === 'seo'} 
          onClick={() => handleScoreCardClick('seo')} 
        />
        <ScoreCard 
          title="GEO Score" 
          score={scan?.geo_score} 
          isActive={categoryFilter === 'geo'} 
          onClick={() => handleScoreCardClick('geo')} 
        />
        <ScoreCard 
          title="Performance Score" 
          score={scan?.performance_score} 
          isActive={categoryFilter === 'performance'} 
          onClick={() => handleScoreCardClick('performance')} 
        />
        <ScoreCard 
          title="GDPR Score" 
          score={scan?.gdpr_score} 
          isActive={categoryFilter === 'gdpr'} 
          onClick={() => handleScoreCardClick('gdpr')} 
        />
        <ScoreCard 
          title="Accessibility Score" 
          score={scan?.accessibility_score} 
          isActive={categoryFilter === 'accessibility'} 
          onClick={() => handleScoreCardClick('accessibility')} 
        />
        <ScoreCard 
          title="Overall Grade" 
          score={scan?.overall_score} 
          isActive={categoryFilter === 'all'} 
          onClick={() => setCategoryFilter('all')} 
        />
      </div>

      {/* View Mode Tab Switcher */}
      <div className="flex border-b border-[#1f2228] gap-6">
        <button
          onClick={() => setViewMode('standard')}
          className={`pb-3 text-xs font-mono tracking-[1.5px] uppercase relative transition cursor-pointer ${
            viewMode === 'standard' ? 'text-white font-bold' : 'text-[#7d8187] hover:text-white'
          }`}
        >
          Audit Report
          {viewMode === 'standard' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full animate-in fade-in duration-200" />
          )}
        </button>
        <button
          onClick={() => setViewMode('pages')}
          className={`pb-3 text-xs font-mono tracking-[1.5px] uppercase relative transition flex items-center gap-1.5 cursor-pointer ${
            viewMode === 'pages' ? 'text-white font-bold' : 'text-[#7d8187] hover:text-white'
          }`}
        >
          Page Insights
          <span className="px-1.5 py-0.2 rounded-full text-[8px] font-bold uppercase tracking-tight bg-amber-500/15 border border-amber-500/25 text-amber-400 animate-pulse">
            Page-by-Page
          </span>
          {viewMode === 'pages' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full animate-in fade-in duration-200" />
          )}
        </button>
      </div>

      {/* Main Content Area based on View Mode */}
      {viewMode === 'standard' ? (
        <div className="grid lg:grid-cols-12 gap-8 flex-1 min-h-[500px]">
          {/* Left Column: Filterable Issue Cards */}
          <div className="lg:col-span-5 flex flex-col">
            <IssueList
              issues={issues}
              selectedIssueId={selectedIssue?.id || null}
              onSelectIssue={(issue) => setSelectedIssue(issue)}
              plan={plan}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
            />
          </div>

          {/* Right Column: AI Prompt box & Description details */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 lg:h-[calc(100vh-120px)] min-h-[500px]">
            <FixPromptBox
              issue={selectedIssue}
              onMarkResolved={handleMarkResolved}
              isResolving={isResolving}
              plan={plan}
            />
          </div>
        </div>
      ) : (
        (plan === 'pro' || plan === 'team' || scan?.page_analysis_unlocked) ? (
          <PageInsights 
            issues={issues} 
            scan={scan!} 
            onMarkResolved={handleMarkResolved}
            isResolving={isResolving}
            plan={plan}
          />
        ) : (
          <div className="max-w-2xl mx-auto w-full border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-8 flex flex-col items-center text-center gap-6 my-8 animate-in fade-in duration-300">
            <div className="h-16 w-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Lock className="h-8 w-8 animate-pulse" />
            </div>
            
            <div className="flex flex-col gap-2">
              <h2 className="font-sans font-normal text-white text-luminous tracking-tight text-2xl" style={{ letterSpacing: '-0.02em' }}>Unlock Page-by-Page Diagnostics</h2>
              <p className="text-sm text-gray-400 max-w-md mx-auto font-sans">
                Access deep page-specific grades, granular security analyses, and page-wide merged AI prompts to fix all issues in one go.
              </p>
            </div>
 
            <div className="grid sm:grid-cols-3 gap-4 w-full max-w-lg mt-2">
              {[
                { title: 'Page Health Grades', desc: 'Separate scores and ratings for each subpage.' },
                { title: 'AI Fix Recommendations', desc: 'Targeted tips custom-tailored to each page context.' },
                { title: 'Merged Prompts', desc: 'Copy a single code-fix prompt for the whole page.' },
              ].map((feat, idx) => (
                <div key={idx} className="bg-transparent border border-[#1f2228] p-4 rounded-2xl flex flex-col gap-1.5 text-left">
                  <h4 className="text-xs font-bold text-white">{feat.title}</h4>
                  <p className="text-[10px] text-gray-500 leading-normal">{feat.desc}</p>
                </div>
              ))}
            </div>
 
            <div className="flex flex-col items-center gap-3 w-full max-w-sm mt-4 border-t border-[#1f2228] pt-6">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                <span>Your Token Balance:</span>
                <span className="font-mono text-[11px] text-white bg-black border border-[#1f2228] rounded px-2.5 py-0.5">{credits} {credits === 1 ? 'Token' : 'Tokens'}</span>
              </div>
 
              {credits >= 1 ? (
                <button
                  onClick={handleUnlockPageAnalysis}
                  disabled={isUnlocking}
                  className="w-full bg-[#ff6308] hover:bg-[#ff6308]/90 text-white py-3 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isUnlocking ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Unlock className="h-4 w-4" /> Unlock for 1 Token
                    </>
                  )}
                </button>
              ) : (
                <div className="w-full flex flex-col gap-3">
                  <div className="text-xs text-rose-400 bg-rose-500/5 border border-rose-500/10 rounded-xl p-3">
                    You don't have enough tokens to unlock this analysis.
                  </div>
                  <Link
                    href="/settings"
                    className="w-full bg-white hover:bg-white/90 text-black py-3 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer shadow-md"
                  >
                    Get More Tokens in Settings
                  </Link>
                </div>
              )}
 
              <Link
                href="/settings"
                className="text-[11px] text-primary hover:text-white font-medium mt-1 flex items-center gap-0.5 transition"
              >
                Or upgrade to Pro Plan for unlimited access <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
}
