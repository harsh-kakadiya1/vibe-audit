import React, { useState, useEffect } from 'react';
import { Issue, Scan } from '../../types';
import { Globe, ChevronDown, ChevronRight, CheckCircle2, Sparkles, ShieldAlert, Search, Cpu, Zap, Lock, Eye, HelpCircle, TrendingUp } from 'lucide-react';
import FixPromptBox from './FixPromptBox';

interface PageInsightsProps {
  issues: Issue[];
  scan: Scan;
  onMarkResolved: (issueId: string) => Promise<void>;
  isResolving: boolean;
  plan: string;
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

export default function PageInsights({ issues, scan, onMarkResolved, isResolving, plan }: PageInsightsProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [expandedPages, setExpandedPages] = useState<Record<string, boolean>>({});
  const [copiedPageUrl, setCopiedPageUrl] = useState<string | null>(null);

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

  // Set default selection and expansion
  useEffect(() => {
    if (pagesList.length > 0) {
      if (Object.keys(expandedPages).length === 0) {
        setExpandedPages({ [pagesList[0].url]: true });
      }
      if (!selectedIssueId) {
        const firstPageIssues = pagesList[0].issues;
        if (firstPageIssues && firstPageIssues.length > 0) {
          setSelectedIssueId(firstPageIssues[0].id);
        }
      }
    }
  }, [issues]);

  const selectedIssue = issues.find(i => i.id === selectedIssueId) || null;

  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (val >= 70) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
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
    setCopiedPageUrl(page.url);
    setTimeout(() => setCopiedPageUrl(null), 2000);
  };

  const togglePageExpand = (url: string) => {
    setExpandedPages(prev => ({
      ...prev,
      [url]: !prev[url]
    }));
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 h-[calc(100vh-200px)] min-h-[550px] w-full overflow-hidden">
      {/* Left Column: Expandable Pages Accordion */}
      <div className="lg:col-span-5 flex flex-col gap-3 h-full overflow-hidden animate-in fade-in duration-200">
        <h3 className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase px-1">
          Audited Pages ({pagesList.length})
        </h3>
        <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto pr-2 pb-4 scrollbar-thin scrollbar-thumb-gray-800">
          {pagesList.map((page) => {
            const isExpanded = !!expandedPages[page.url];
            return (
              <div 
                key={page.url} 
                className="flex flex-col rounded-2xl border border-[#1f2228] bg-black/10 overflow-hidden"
              >
                {/* Page Accordion Header */}
                <button
                  onClick={() => togglePageExpand(page.url)}
                  className={`w-full text-left p-4 transition-all text-xs outline-none flex items-center justify-between gap-3 bg-[#050506]/80 hover:bg-[#0c0c0b]`}
                >
                  <div className="min-w-0 flex-1 flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-gray-500 shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-500 shrink-0" />
                    )}
                    <Globe className="h-3.5 w-3.5 text-gray-600 shrink-0" />
                    <span className="font-mono text-[11px] text-gray-300 font-semibold truncate block">
                      {page.path}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-gray-500 font-sans">
                      {page.issues.length} {page.issues.length === 1 ? 'issue' : 'issues'}
                    </span>
                    {/* Page Grade Badge */}
                    <div className={`h-7 w-7 rounded-lg border flex items-center justify-center font-mono text-[10px] font-extrabold select-none ${getScoreColor(page.score)}`}>
                      {page.score}
                    </div>
                  </div>
                </button>

                {/* Page Accordion Expanded Issues List */}
                {isExpanded && (
                  <div className="p-3 bg-black/35 border-t border-gray-900 flex flex-col gap-2 animate-in slide-in-from-top-1 duration-150">
                    {page.issues.length > 0 ? (
                      <>
                        {/* Copy merged prompt button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyPagePrompt(page);
                          }}
                          className="w-full mb-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-800 hover:border-white/50 bg-[#080809] hover:bg-black text-[10px] text-gray-400 hover:text-white font-mono uppercase tracking-wider transition duration-150 cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 text-amber-500 animate-pulse" />
                          {copiedPageUrl === page.url ? 'Copied Page Prompt!' : 'Copy Page Merged Prompt'}
                        </button>

                        {/* List of issue nodes */}
                        <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-800">
                          {page.issues.map((issue) => {
                            const isSelected = issue.id === selectedIssueId;
                            return (
                              <button
                                key={issue.id}
                                onClick={() => setSelectedIssueId(issue.id)}
                                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 outline-none ${
                                  isSelected
                                    ? 'bg-[#0c0c0b] border-[#ff6308]/60 shadow-md bg-[#ff6308]/5'
                                    : 'bg-[#030304] border-[#131417] hover:border-gray-800'
                                }`}
                              >
                                <div className="mt-0.5 shrink-0">
                                  {getCategoryIcon(issue.category)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[7.5px] font-extrabold uppercase font-mono border ${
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
                                    {issue.is_resolved && (
                                      <span className="text-[7.5px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 border border-emerald-500/20 rounded">
                                        Fixed
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-[11.5px] font-sans font-medium text-gray-200 truncate leading-snug">
                                    {issue.title}
                                  </h4>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="py-2.5 px-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[10.5px] text-emerald-400 font-sans flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Page is clean! 0 security or performance issues detected.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: FixPromptBox for Selected Issue */}
      <div className="lg:col-span-7 h-full overflow-hidden">
        <FixPromptBox 
          issue={selectedIssue} 
          onMarkResolved={onMarkResolved} 
          isResolving={isResolving} 
          plan={plan} 
        />
      </div>
    </div>
  );
}
