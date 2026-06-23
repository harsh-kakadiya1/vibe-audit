'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import ScoreCard from '../../../../components/scan/ScoreCard';
import IssueList from '../../../../components/scan/IssueList';
import FixPromptBox from '../../../../components/scan/FixPromptBox';
import ScanProgress from '../../../../components/scan/ScanProgress';
import { Issue, Scan } from '../../../../types';
import { RefreshCw, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import Logo from '../../../../components/brand/Logo';

interface ScanResultsPageProps {
  params: Promise<{ scanId: string }>;
}

export default function ScanResultsPage({ params }: ScanResultsPageProps) {
  const router = useRouter();
  const { scanId } = use(params);

  const [loading, setLoading] = useState(true);
  const [scan, setScan] = useState<(Scan & { sites?: any }) | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [plan, setPlan] = useState<string>('free');
  const [isGated, setIsGated] = useState(false);
  const [totalIssuesCount, setTotalIssuesCount] = useState(0);

  const [isResolving, setIsResolving] = useState(false);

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
            className="h-9 w-9 border border-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-900 text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white truncate max-w-[300px]">
                Audit Report: {scan?.sites?.label}
              </h1>
              {scan?.scan_model && (
                <span className={`text-[9px] font-mono tracking-wider px-2 py-0.5 rounded-full border ${
                  scan.scan_model === 'thinkdeep'
                    ? 'bg-[#2563eb]/10 text-[#2563eb] border-[#2563eb]/20'
                    : 'bg-gray-800 text-gray-400 border-gray-700'
                }`}>
                  {scan.scan_model === 'thinkdeep' ? '🧠 ThinkDeep 1.0' : '⚡ ThinkFast 1.0'}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 font-mono mt-0.5 truncate max-w-[300px]">
              {scan?.sites?.url}
            </p>
          </div>
        </div>

        {isGated && (
          <Link
            href="/settings"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl text-xs font-bold hover:bg-yellow-500/20 transition"
          >
            <Sparkles className="h-3.5 w-3.5" /> Upgrade to Pro
          </Link>
        )}
      </div>

      {/* Row of Score Gauges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <ScoreCard title="Security Score" score={scan?.security_score} />
        <ScoreCard title="SEO Score" score={scan?.seo_score} isSkipped={scan?.scan_model === 'thinkfast'} />
        <ScoreCard title="GEO Score" score={scan?.geo_score} isSkipped={scan?.scan_model === 'thinkfast'} />
        <ScoreCard title="Performance Score" score={scan?.performance_score} />
        <ScoreCard title="GDPR Score" score={scan?.gdpr_score} />
        <ScoreCard title="Accessibility Score" score={scan?.accessibility_score} />
        <ScoreCard title="Overall Grade" score={scan?.overall_score} />
      </div>

      {/* Main Issue / Prompt Grid */}
      <div className="grid lg:grid-cols-12 gap-8 flex-1 min-h-[500px]">
        {/* Left Column: Filterable Issue Cards */}
        <div className="lg:col-span-5 flex flex-col">
          <IssueList
            issues={issues}
            selectedIssueId={selectedIssue?.id || null}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            plan={plan}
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
    </div>
  );
}
