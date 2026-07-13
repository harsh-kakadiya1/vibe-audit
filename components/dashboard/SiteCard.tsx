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

  const [imgError, setImgError] = React.useState(false);
  const [favSrc, setFavSrc] = React.useState('');

  let domain = '';
  try {
    const urlWithProto = site.url.startsWith('http') ? site.url : `https://${site.url}`;
    domain = new URL(urlWithProto).hostname;
  } catch (e) {
    domain = site.url;
  }

  React.useEffect(() => {
    if (domain) {
      setFavSrc(`https://www.google.com/s2/favicons?sz=64&domain=${domain}`);
    }
  }, [domain]);

  const handleImageError = () => {
    const ddgUrl = `https://icons.duckduckgo.com/ip3/${domain}.ico`;
    if (favSrc !== ddgUrl) {
      setFavSrc(ddgUrl);
    } else {
      setImgError(true);
    }
  };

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

  const score = lastScan && lastScan.status === 'complete' && lastScan.overall_score !== undefined && lastScan.overall_score !== null
    ? Math.round(lastScan.overall_score)
    : null;

  const glowColor = score !== null
    ? (score >= 90 ? 'from-emerald-500/10' : score >= 70 ? 'from-amber-500/10' : 'from-rose-500/10')
    : 'from-primary/5';

  return (
    <div className="group relative rounded-none p-6 border border-[#1f2228] bg-black/45 backdrop-blur-md transition-all duration-300 flex flex-col gap-5 overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-primary/5">
      {/* Dynamic Radial Glow */}
      <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] ${glowColor} via-transparent to-transparent pointer-events-none`} />

      {/* Top indicator line matching overall score */}
      {lastScan && lastScan.status === 'complete' && lastScan.overall_score !== undefined && lastScan.overall_score !== null && (
        <div className={`absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r opacity-80 group-hover:opacity-100 transition-opacity duration-300 relative z-10 ${
          lastScan.overall_score >= 90 ? 'from-emerald-500/10 via-emerald-400/80 to-emerald-500/10' :
          lastScan.overall_score >= 70 ? 'from-amber-500/10 via-amber-400/80 to-amber-500/10' :
          'from-rose-500/10 via-rose-500/80 to-rose-500/10'
        }`} />
      )}

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-none bg-gray-900/80 border border-gray-800 flex items-center justify-center shrink-0 group-hover:border-primary/40 group-hover:bg-primary/5 transition-all duration-300 overflow-hidden">
            {!imgError && domain && favSrc ? (
              <img
                src={favSrc}
                alt={`${domain} favicon`}
                className="h-5 w-5 object-contain group-hover:scale-110 transition-transform duration-300"
                onError={handleImageError}
              />
            ) : (
              <Globe className="h-5 w-5 text-primary group-hover:scale-110 transition-transform duration-300" />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white truncate group-hover:text-primary transition-colors duration-200" title={site.label || site.url}>
              {site.label || new URL(site.url).hostname}
            </h4>
            <span className="text-[10px] text-[#7d8187] font-mono block truncate mt-0.5">
              {site.url}
            </span>
          </div>
        </div>

        {/* Premium Overall Score Badge */}
        {lastScan && lastScan.status === 'complete' ? (
          <div className={`h-11 w-11 rounded-none border flex flex-col items-center justify-center font-mono shrink-0 select-none transition-all duration-300 ${getScoreColor(lastScan.overall_score)}`}>
            <span className="text-[7px] text-[#7d8187] font-extrabold uppercase tracking-widest">Grade</span>
            <span className="text-sm font-black mt-0.5 leading-none">{Math.round(lastScan.overall_score ?? 0)}</span>
          </div>
        ) : lastScan ? (
          <div className="px-2.5 py-1.5 rounded-none border border-gray-800 bg-gray-900/40 text-gray-400 text-[9px] font-bold font-mono uppercase tracking-wider shrink-0 select-none">
            {getStatusText(lastScan.status)}
          </div>
        ) : (
          <div className="px-2.5 py-1.5 rounded-none border border-gray-850 text-gray-500 text-[9px] font-bold font-mono uppercase tracking-wider shrink-0 select-none">
            No Audits
          </div>
        )}
      </div>

      {/* Category Scores breakdown */}
      {lastScan && lastScan.status === 'complete' && (
        <div className="relative z-10 grid grid-cols-6 gap-1 border border-[#1f2228] py-3.5 my-0.5 bg-black/35 backdrop-blur-md rounded-none px-2">
          {[
            { label: 'SEC', score: lastScan.security_score },
            { label: 'SEO', score: lastScan.seo_score },
            { label: 'GEO', score: lastScan.geo_score },
            { label: 'PERF', score: lastScan.performance_score },
            { label: 'GDPR', score: lastScan.gdpr_score },
            { label: 'A11Y', score: lastScan.accessibility_score },
          ].map(({ label, score }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="text-[8px] font-mono text-gray-500 font-bold tracking-tight uppercase">{label}</span>
              <span className={`text-[11px] font-mono font-extrabold ${score === undefined || score === null ? 'text-gray-500' :
                  score >= 90 ? 'text-emerald-400' :
                    score >= 70 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                {score !== undefined && score !== null ? Math.round(score) : '—'}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between text-xs mt-1">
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
      <div className="relative z-10 flex gap-2">
        <button
          onClick={() => onRescan(site.url, site.id)}
          disabled={isRescanning || lastScan?.status === 'running'}
          className="flex-1 bg-transparent hover:bg-[#1f2229]/40 text-gray-300 hover:text-white border border-[#474747] hover:border-white rounded-full px-4 py-2 text-[12px] font-sans transition-all duration-200 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRescanning ? 'animate-spin' : ''}`} /> Re-scan
        </button>

        {lastScan ? (
          <Link
            href={`/audits/secure-audit?scanId=${lastScan.id}`}
            className="flex-1 bg-white hover:bg-white/90 text-black rounded-full px-4 py-2 text-[12px] font-sans font-medium transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
          >
            View Results <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-300" />
          </Link>
        ) : (
          <div className="flex-1 text-center py-2 text-[11px] text-[#7d8187] font-mono border border-dashed border-[#1f2228] rounded-full flex items-center justify-center gap-1">
            <AlertCircle className="h-3.5 w-3.5" /> Awaiting Crawl
          </div>
        )}
      </div>
    </div>
  );
}
