import React, { useState } from 'react';
import { Issue } from '../../types';
import IssueCard from './IssueCard';
import { Filter, Sparkles, Check, Lock } from 'lucide-react';
import { useNotification } from '../layout/NotificationContext';

interface IssueListProps {
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (issue: Issue) => void;
  plan?: string;
  categoryFilter?: string;
  setCategoryFilter?: (category: string) => void;
}

export default function IssueList({
  issues,
  selectedIssueId,
  onSelectIssue,
  plan = 'free',
  categoryFilter: propCategoryFilter,
  setCategoryFilter: propSetCategoryFilter
}: IssueListProps) {
  const { showAlert } = useNotification();
  const [localCategoryFilter, setLocalCategoryFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('open');
  const [copiedCombined, setCopiedCombined] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const categoryFilter = propCategoryFilter !== undefined ? propCategoryFilter : localCategoryFilter;
  const setCategoryFilter = propSetCategoryFilter !== undefined ? propSetCategoryFilter : setLocalCategoryFilter;

  const filteredIssues = issues.filter((issue) => {
    if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (statusFilter === 'open' && issue.is_resolved) return false;
    if (statusFilter === 'resolved' && !issue.is_resolved) return false;
    return true;
  });

  const openIssuesTotal = issues.filter(i => !i.is_resolved);
  const openIssuesFiltered = filteredIssues.filter(i => !i.is_resolved);

  const handleCopyPrompts = (targetIssues: Issue[], isAll: boolean) => {
    if (targetIssues.length === 0) return;

    const categoryName = isAll ? 'ALL CATEGORIES' : (categoryFilter === 'all' ? 'ALL FILTERED' : categoryFilter.toUpperCase());
    let combined = `I am auditing my vibe-coded website. Please resolve the following ${categoryName} issues across my codebase:\n\n`;
    
    targetIssues.forEach((issue, index) => {
      const fileInfo = issue.affected_file ? ` in file: ${issue.affected_file}` : '';
      const lineInfo = issue.affected_line ? ` around line ${issue.affected_line}` : '';
      
      combined += `${index + 1}. [${issue.category.toUpperCase()}] ${issue.title}${fileInfo}${lineInfo}\n`;
      combined += `Issue Description: ${issue.description}\n`;
      if (plan === 'free') {
        combined += `Fix Instructions: Fix the ${issue.title} issue on ${issue.affected_file || 'your site'} by configuring security/performance tags.\n\n`;
      } else {
        combined += `Fix Instructions: ${issue.fix_prompt}\n\n`;
      }
    });
    
    combined += `Please apply these edits directly to the relevant files. Verify there are no compile regression errors or broken tags.`;
    
    navigator.clipboard.writeText(combined);
    if (isAll) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } else {
      setCopiedCombined(true);
      setTimeout(() => setCopiedCombined(false), 2000);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Filters Header */}
      <div className="bg-black/45 backdrop-blur-md border border-[#1f2228] rounded-3xl p-4 mb-4 flex flex-col gap-3 shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono tracking-[1.4px] text-[#7d8187] uppercase flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" /> Filters
          </span>
          <span className="text-[10px] font-mono bg-black px-2 py-0.5 rounded text-[#7d8187] border border-[#1f2228]">
            {filteredIssues.length} found
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Category */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-mono tracking-[1px] text-gray-500 uppercase font-semibold">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#0c0c0b] border border-[#1f2228] rounded-full text-xs p-1.5 px-3 text-gray-300 outline-none focus:border-white transition-all cursor-pointer font-sans"
            >
              <option value="all" className="bg-[#0c0c0b] text-white">All</option>
              <option value="security" className="bg-[#0c0c0b] text-white">Security</option>
              <option value="seo" className="bg-[#0c0c0b] text-white">SEO</option>
              <option value="geo" className="bg-[#0c0c0b] text-white">GEO</option>
              <option value="performance" className="bg-[#0c0c0b] text-white">Performance</option>
              <option value="gdpr" className="bg-[#0c0c0b] text-white">GDPR</option>
              <option value="accessibility" className="bg-[#0c0c0b] text-white">Accessibility</option>
              <option value="content" className="bg-[#0c0c0b] text-white">Content Hallucinations</option>
              <option value="conversion" className="bg-[#0c0c0b] text-white">Conversion</option>
              <option value="code-smells" className="bg-[#0c0c0b] text-white">Code Smells</option>
              <option value="mobile" className="bg-[#0c0c0b] text-white">Mobile</option>
              <option value="visual-regression" className="bg-[#0c0c0b] text-white">Visual Regression</option>
              <option value="dependency" className="bg-[#0c0c0b] text-white">Dependency</option>
              <option value="deployment" className="bg-[#0c0c0b] text-white">Deployment</option>
              <option value="ux-audit" className="bg-[#0c0c0b] text-white">UX Audit</option>
            </select>
          </div>

          {/* Severity */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-mono tracking-[1px] text-gray-500 uppercase font-semibold">Severity</label>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-[#0c0c0b] border border-[#1f2228] rounded-full text-xs p-1.5 px-3 text-gray-300 outline-none focus:border-white transition-all cursor-pointer font-sans"
            >
              <option value="all" className="bg-[#0c0c0b] text-white">All</option>
              <option value="critical" className="bg-[#0c0c0b] text-white">Critical</option>
              <option value="high" className="bg-[#0c0c0b] text-white">High</option>
              <option value="medium" className="bg-[#0c0c0b] text-white">Medium</option>
              <option value="low" className="bg-[#0c0c0b] text-white">Low</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-mono tracking-[1px] text-gray-500 uppercase font-semibold">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#0c0c0b] border border-[#1f2228] rounded-full text-xs p-1.5 px-3 text-gray-300 outline-none focus:border-white transition-all cursor-pointer font-sans"
            >
              <option value="all" className="bg-[#0c0c0b] text-white">All</option>
              <option value="open" className="bg-[#0c0c0b] text-white">Open</option>
              <option value="resolved" className="bg-[#0c0c0b] text-white">Fixed</option>
            </select>
          </div>
        </div>

        {/* Combined Prompt Action Buttons */}
        <div className="flex flex-col gap-2 mt-2">
          {/* Specific Category Button (only visible if we are filtering by a specific category) */}
          {categoryFilter !== 'all' && openIssuesFiltered.length > 0 && (
            <button
              onClick={() => {
                if (plan === 'free') {
                  showAlert({
                    title: "Feature Locked",
                    message: "Merged Multi-Issue Prompting is a Pro feature. Please upgrade to unlock.",
                    type: "warning",
                    ctaText: "Upgrade Plan"
                  });
                  return;
                }
                handleCopyPrompts(openIssuesFiltered, false);
              }}
              className={`w-full text-xs font-medium py-2.5 px-4 flex items-center justify-center gap-1.5 transition rounded-full cursor-pointer active:scale-95 ${
                plan === 'free'
                  ? 'bg-transparent hover:bg-gray-900/50 text-gray-400 border border-[#474747] hover:border-white'
                  : 'bg-white hover:bg-white/90 text-black shadow-md'
              }`}
            >
              {plan === 'free' ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-500" /> Copy merged {categoryFilter.toUpperCase()} prompt (Locked)
                </>
              ) : copiedCombined ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied {categoryFilter.toUpperCase()} prompt!
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-primary" /> Copy merged {categoryFilter.toUpperCase()} prompt ({openIssuesFiltered.length})
                </>
              )}
            </button>
          )}

          {/* All Categories Button */}
          {openIssuesTotal.length > 0 && (
            <button
              onClick={() => {
                if (plan === 'free') {
                  showAlert({
                    title: "Feature Locked",
                    message: "Merged Multi-Issue Prompting is a Pro feature. Please upgrade to unlock.",
                    type: "warning",
                    ctaText: "Upgrade Plan"
                  });
                  return;
                }
                handleCopyPrompts(openIssuesTotal, true);
              }}
              className={`w-full text-xs font-medium py-2.5 px-4 flex items-center justify-center gap-1.5 transition rounded-full cursor-pointer active:scale-95 ${
                plan === 'free'
                  ? 'bg-transparent hover:bg-gray-900/50 text-gray-400 border border-[#474747] hover:border-white'
                  : 'bg-white hover:bg-white/90 text-black shadow-md'
              }`}
            >
              {plan === 'free' ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-500" /> Copy merged ALL categories prompt (Locked)
                </>
              ) : copiedAll ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied all open issues prompt!
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Copy merged ALL categories prompt ({openIssuesTotal.length})
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Issues list container */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2 min-h-[300px]">
        {filteredIssues.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-gray-800 rounded-2xl bg-card/10 h-60">
            <span className="text-sm font-semibold text-gray-500">No issues match filters</span>
            <p className="text-xs text-gray-600 mt-1 max-w-[200px]">Try clearing filters or check another category.</p>
          </div>
        ) : (
          filteredIssues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              isSelected={issue.id === selectedIssueId}
              onSelect={() => onSelectIssue(issue)}
            />
          ))
        )}
      </div>
    </div>
  );
}
