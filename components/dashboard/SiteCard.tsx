import React from 'react';
import Link from 'next/link';
import { Site, Scan } from '../../types';
import { Globe, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

interface SiteCardProps {
  site: Site & { scans?: Scan[] };
  onRescan: (url: string, siteId: string) => Promise<void>;
  isRescanning: boolean;
}

export default function SiteCard({ site, onRescan, isRescanning }: SiteCardProps) {
  // Find last complete or running scan
  const lastScan = site.scans && site.scans.length > 0 ? site.scans[0] : null;

  const getScoreColor = (val: number | undefined) => {
    if (val === undefined || val === null) return 'text-gray-500 border-gray-800 bg-gray-900/40';
    if (val >= 90) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (val >= 70) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'queued': return 'Queued';
      case 'running': return 'Scanning...';
      case 'complete': return 'Complete';
      case 'failed': return 'Scan Failed';
      default: return 'No scans yet';
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-gray-800/80 flex flex-col gap-6 relative overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center">
            <Globe className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white truncate max-w-[180px]" title={site.label || site.url}>
              {site.label || new URL(site.url).hostname}
            </h4>
            <span className="text-[10px] text-gray-500 font-mono block truncate max-w-[180px]">
              {site.url}
            </span>
          </div>
        </div>

        {/* Score Ring indicator */}
        <div className={`px-3 py-1.5 rounded-xl border font-mono font-bold text-xs ${getScoreColor(lastScan?.overall_score)}`}>
          {lastScan?.overall_score !== undefined && lastScan?.overall_score !== null
            ? `Score: ${Math.round(lastScan.overall_score)}`
            : lastScan
            ? getStatusText(lastScan.status)
            : 'No Audits'}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-850 pt-4 text-xs">
        <span className="text-gray-500 font-medium">
          {lastScan?.completed_at
            ? `Last scan: ${new Date(lastScan.completed_at).toLocaleDateString()}`
            : lastScan?.started_at
            ? 'Running scan now'
            : 'Never scanned'}
        </span>

        {lastScan && (
          <span className="text-gray-400 font-mono text-[10px]">
            {lastScan.pages_crawled} pages checked
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onRescan(site.url, site.id)}
          disabled={isRescanning || lastScan?.status === 'running'}
          className="flex-1 bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRescanning ? 'animate-spin' : ''}`} /> Re-scan
        </button>

        {lastScan ? (
          <Link
            href={`/scan/${lastScan.id}`}
            className="flex-1 bg-primary hover:bg-primary-hover text-white rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95"
          >
            View Results <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <div className="flex-1 text-center py-2.5 text-[10px] text-gray-500 font-mono border border-dashed border-gray-800 rounded-xl flex items-center justify-center gap-1">
            <AlertCircle className="h-3 w-3" /> Awaiting Crawl
          </div>
        )}
      </div>
    </div>
  );
}
