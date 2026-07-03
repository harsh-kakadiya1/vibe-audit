import React, { useState } from 'react';
import { Issue, Scan } from '../../types';
import { Globe, AlertTriangle, ShieldAlert, Cpu, Eye, Lock, Zap, Search, HelpCircle, CheckCircle2, Sparkles, Copy, Check, TrendingUp } from 'lucide-react';

interface PageInsightsProps {
  issues: Issue[];
  scan: Scan;
}

interface PageData {
  url: string;
  path: string;
  score: number;
  issues: Issue[];
  severityCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

function isStaticAsset(urlStr: string): boolean {
  try {
    const pathname = urlStr.includes('://') ? new URL(urlStr).pathname.toLowerCase() : urlStr.toLowerCase();
    const assetExtensions = [
      '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.avif', '.bmp', '.tiff',
      '.css', '.js', '.map',
      '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.csv', '.rtf',
      '.mp3', '.wav', '.mp4', '.mov', '.avi', '.webm', '.ogg', '.mkv',
      '.zip', '.tar', '.gz', '.rar', '.7z',
      '.xml', '.json', '.woff', '.woff2', '.ttf', '.eot'
    ];
    return assetExtensions.some(ext => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

export default function PageInsights({ issues, scan }: PageInsightsProps) {
  const [selectedPageUrl, setSelectedPageUrl] = useState<string>('');
  const [copiedAllPage, setCopiedAllPage] = useState(false);

  // 1. Group issues by affected_url
  const pagesMap = new Map<string, Issue[]>();

  // Ensure root page is always present
  const rootUrl = scan.site_id ? `/` : 'Home Page';
  
  // Categorize issues
  for (const issue of issues) {
    const url = issue.affected_url || rootUrl;
    // Skip static assets from page list
    if (isStaticAsset(url)) continue;

    if (!pagesMap.has(url)) {
      pagesMap.set(url, []);
    }
    pagesMap.get(url)!.push(issue);
  }

  // If no pages were recorded, add the root page
  if (pagesMap.size === 0) {
    pagesMap.set(rootUrl, []);
  }

  // 2. Build details for each page
  const pagesList: PageData[] = [];
  pagesMap.forEach((pageIssues, url) => {
    let path = url;
    try {
      if (url.startsWith('http')) {
        const parsed = new URL(url);
        path = parsed.pathname + parsed.search;
      }
    } catch (_) {}

    // Calculate severity counts
    const severityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
    pageIssues.forEach((issue) => {
      const sev = issue.severity as keyof typeof severityCounts;
      if (severityCounts[sev] !== undefined) {
        severityCounts[sev]++;
      } else {
        severityCounts.low++;
      }
    });

    // Compute page score (starting at 100, deductions for each severity)
    const weights = { critical: 25, high: 10, medium: 5, low: 1 };
    const deductions = pageIssues.reduce((sum, issue) => {
      return sum + (weights[issue.severity as keyof typeof weights] ?? 0);
    }, 0);
    const score = Math.max(0, 100 - deductions);

    pagesList.push({
      url,
      path: path || '/',
      score,
      issues: pageIssues,
      severityCounts,
    });
  });

  // Sort pages by lowest score first
  pagesList.sort((a, b) => a.score - b.score);

  // Set default selected page
  const activeUrl = selectedPageUrl || pagesList[0]?.url;
  const activePage = pagesList.find((p) => p.url === activeUrl) || pagesList[0];

  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (val >= 70) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
  };

  const getScoreRingColor = (val: number) => {
    if (val >= 90) return 'stroke-emerald-400';
    if (val >= 70) return 'stroke-amber-400';
    return 'stroke-rose-400';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'security':
        return <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />;
      case 'seo':
        return <Search className="h-3.5 w-3.5 text-emerald-400" />;
      case 'geo':
        return <Cpu className="h-3.5 w-3.5 text-amber-400" />;
      case 'performance':
        return <Zap className="h-3.5 w-3.5 text-yellow-400" />;
      case 'gdpr':
        return <Lock className="h-3.5 w-3.5 text-cyan-400" />;
      case 'accessibility':
        return <Eye className="h-3.5 w-3.5 text-purple-400" />;
      case 'content':
        return <Sparkles className="h-3.5 w-3.5 text-[#ff6308]" />;
      case 'conversion':
        return <TrendingUp className="h-3.5 w-3.5 text-amber-400" />;
      default:
        return <HelpCircle className="h-3.5 w-3.5 text-gray-400" />;
    }
  };

  const generatePageInsights = (page: PageData) => {
    const insights: { type: 'alert' | 'info' | 'success'; text: string }[] = [];

    if (page.issues.length === 0) {
      insights.push({
        type: 'success',
        text: 'This page has a clean audit! Zero issues detected. Standard SEO, performance, and accessibility structures are fully optimized.',
      });
      return insights;
    }

    const categories = new Set(page.issues.map((i) => i.category));

    if (categories.has('security')) {
      const criticalSec = page.issues.some((i) => i.category === 'security' && i.severity === 'critical');
      insights.push({
        type: 'alert',
        text: criticalSec
          ? '⚠️ Critical Security Alert: Server credentials or API endpoints are exposed on this page. Immediate prompt-fix code intervention required.'
          : '🔒 Security: Incomplete cookie flags or missing security headers (CORS/CSP) are exposing elements to scripting attacks.',
      });
    }

    if (categories.has('geo')) {
      insights.push({
        type: 'info',
        text: '🤖 AI Visibility Gap: This page lacks structured JSON-LD data or is restricted in robots.txt. Generative AI tools (SearchGPT/Gemini) will struggle to parse or quote this page.',
      });
    }

    if (categories.has('gdpr')) {
      insights.push({
        type: 'alert',
        text: '⚖️ Privacy Risk: Trackers or analytics tags are firing before cookie consent banners load, violating standard GDPR compliance guidelines.',
      });
    }

    if (categories.has('seo')) {
      insights.push({
        type: 'info',
        text: '🔍 Search Engine optimization: Underperforming metadata titles, description length, or broken anchor links found on this page.',
      });
    }

    if (categories.has('performance')) {
      insights.push({
        type: 'info',
        text: '⚡ LCP Performance: Render-blocking resources or unoptimized images are increasing loading latency. Recommended NextJS Image optimization.',
      });
    }

    if (categories.has('accessibility')) {
      insights.push({
        type: 'info',
        text: '♿ WCAG Accessibility: Form controls are missing associated labels, or interactive anchor buttons lack aria-label overlays.',
      });
    }

    return insights;
  };

  const handleCopyPagePrompt = (page: PageData) => {
    if (page.issues.length === 0) return;
    
    const formattedIssues = page.issues
      .map((iss, index) => {
        let location = '';
        if (iss.affected_file) {
          location = `\nFile: ${iss.affected_file}${iss.affected_line ? ` (Line ${iss.affected_line})` : ''}`;
        }
        return `[Issue #${index + 1}: ${iss.title}]${location}\nDetails: ${iss.description}\nExpected Code Change: ${iss.fix_prompt}`;
      })
      .join('\n\n');

    const promptText = `I have the following code quality and security issues on page: ${page.url}\n\n${formattedIssues}\n\nPlease generate a clean, drop-in replacement or instructions to fix these issues. Ensure all secure coding, SEO, and GDPR rules are fully respected.`;
    
    navigator.clipboard.writeText(promptText);
    setCopiedAllPage(true);
    setTimeout(() => setCopiedAllPage(false), 2000);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 h-[calc(100vh-200px)] min-h-[550px] w-full overflow-hidden">
      {/* Left Column: Pages List */}
      <div className="lg:col-span-4 flex flex-col gap-3 h-full overflow-hidden animate-in fade-in duration-200">
        <h3 className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase px-1">
          Audited Pages ({pagesList.length})
        </h3>
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1">
          {pagesList.map((page) => {
            const isActive = page.url === activeUrl;
            return (
              <button
                key={page.url}
                onClick={() => setSelectedPageUrl(page.url)}
                className={`w-full text-left p-4 rounded-2xl border transition-all text-xs outline-none flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-[#0c0c0b] border-[#ff6308]/60 shadow-md shadow-[#ff6308]/5 bg-[#ff6308]/5'
                    : 'bg-transparent border-[#1f2228] hover:border-[#474747] hover:bg-white/[0.01]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                    <span className="font-mono text-[11px] text-[#7d8187] font-semibold truncate block">
                      {page.path}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] text-gray-500 font-sans">
                      {page.issues.length} {page.issues.length === 1 ? 'issue' : 'issues'} found
                    </span>
                  </div>
                </div>
 
                {/* Page Grade Badge */}
                <div className={`h-8 w-8 rounded-lg border flex flex-col items-center justify-center font-mono shrink-0 select-none ${getScoreColor(page.score)}`}>
                  <span className="text-[10px] font-extrabold">{page.score}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Page Detail & AI Insights */}
      {activePage && (
        <div className="lg:col-span-8 flex flex-col border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-6 shadow-lg h-full overflow-hidden animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1f2228] pb-5 shrink-0">
            <div className="min-w-0 flex-1">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">[ Page Audit Details ]</span>
              <h2 className="font-sans font-normal text-white text-luminous tracking-tight text-lg mt-1 truncate" style={{ letterSpacing: '-0.01em' }} title={activePage.url}>
                {activePage.path}
              </h2>
              <p className="text-[11px] text-[#7d8187] font-mono truncate mt-0.5">{activePage.url}</p>
            </div>
 
            {/* Score Ring */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="relative flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle cx="32" cy="32" r="26" className="stroke-gray-900" strokeWidth="3" fill="transparent" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className={`transition-all duration-1000 ease-out ${getScoreRingColor(activePage.score)}`}
                    strokeWidth="3"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 26}
                    strokeDashoffset={2 * Math.PI * 26 * (1 - activePage.score / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-sm font-extrabold text-white">{activePage.score}</span>
                </div>
              </div>
              <div className="flex flex-col font-sans">
                <span className="text-xs font-bold text-gray-300">Page Health</span>
                <span className="text-[10px] text-[#7d8187] font-mono">Score out of 100</span>
              </div>
            </div>
          </div>
 
          {/* Scrollable details wrapper */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-6 mt-4">
            {/* AI Insights & Recommendations Panel */}
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] tracking-[1.4px] text-[#7d8187] uppercase font-mono flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" /> Page Insights & Fix Advice
              </h4>
              <div className="flex flex-col gap-2.5">
                {generatePageInsights(activePage).map((insight, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-3 ${
                      insight.type === 'alert'
                        ? 'bg-rose-500/5 border-rose-500/10 text-rose-300'
                        : insight.type === 'success'
                        ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-300'
                        : 'bg-primary/5 border-primary/10 text-gray-300'
                    }`}
                  >
                    <div className="flex-1 font-sans">{insight.text}</div>
                  </div>
                ))}
              </div>
            </div>
 
            {/* Copy page merged prompt */}
            {activePage.issues.length > 0 && (
              <div className="bg-black/20 border border-[#1f2228] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0">
                <div className="flex-grow">
                  <h5 className="text-xs font-semibold text-white flex items-center gap-1.5 font-sans">
                    <Cpu className="h-3.5 w-3.5 text-primary" /> Merged AI Fix Prompt
                  </h5>
                  <p className="text-[11px] text-gray-400 mt-1 font-sans">
                    Copy a single merged prompt containing all fixes for the issues on this page.
                  </p>
                </div>
                <button
                  onClick={() => handleCopyPagePrompt(activePage)}
                  className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-white/90 text-black text-xs font-medium rounded-full transition active:scale-95 cursor-pointer shadow-md"
                >
                  {copiedAllPage ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Page Prompt
                    </>
                  )}
                </button>
              </div>
            )}
 
            {/* Detailed Issues list for this page */}
            <div className="flex flex-col gap-3">
              <h4 className="text-[10px] tracking-[1.4px] text-[#7d8187] uppercase font-mono">
                Issues on this page ({activePage.issues.length})
              </h4>
              <div className="flex flex-col gap-2 pr-1">
                {activePage.issues.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-gray-800 rounded-xl text-gray-500 text-xs">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 mx-auto mb-2" /> No issues affecting this page!
                  </div>
                ) : (
                  activePage.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="p-3 border border-[#1f2228] bg-black/20 rounded-2xl flex items-start gap-3"
                    >
                      <div className="mt-0.5 shrink-0">{getCategoryIcon(issue.category)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase font-mono border ${
                              issue.severity === 'critical'
                                ? 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                                : issue.severity === 'high'
                                ? 'text-orange-400 bg-orange-500/10 border-orange-500/20'
                                : issue.severity === 'medium'
                                ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                : 'text-blue-400 bg-blue-500/10 border-blue-500/20'
                            }`}
                          >
                            {issue.severity}
                          </span>
                          <span className="text-[9px] text-gray-500 font-mono font-bold uppercase">
                            {issue.category}
                          </span>
                          {issue.is_resolved && (
                            <span className="text-[8px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded-full">
                              Fixed
                            </span>
                          )}
                        </div>
                        <h5 className="text-xs font-normal font-sans text-gray-200">{issue.title}</h5>
                        <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed font-sans">{issue.description}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
