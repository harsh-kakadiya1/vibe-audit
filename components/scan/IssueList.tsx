import React, { useState } from 'react';
import { Issue, IssueCategory, IssueSeverity } from '../../types';
import IssueCard from './IssueCard';
import { Filter } from 'lucide-react';

interface IssueListProps {
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (issue: Issue) => void;
}

export default function IssueList({ issues, selectedIssueId, onSelectIssue }: IssueListProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('open');

  const filteredIssues = issues.filter((issue) => {
    if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (statusFilter === 'open' && issue.is_resolved) return false;
    if (statusFilter === 'resolved' && !issue.is_resolved) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Filters Header */}
      <div className="bg-card/30 border border-gray-800 rounded-2xl p-4 mb-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" /> Filters
          </span>
          <span className="text-[10px] font-mono bg-gray-900 px-2 py-0.5 rounded text-gray-400 border border-gray-800">
            {filteredIssues.length} found
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Category */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-gray-500 font-medium">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-background border border-gray-800 rounded-lg text-xs p-1.5 text-gray-300 outline-none focus:border-primary"
            >
              <option value="all">All</option>
              <option value="security">Security</option>
              <option value="seo">SEO</option>
              <option value="performance">Performance</option>
            </select>
          </div>

          {/* Severity */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-gray-500 font-medium">Severity</label>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-background border border-gray-800 rounded-lg text-xs p-1.5 text-gray-300 outline-none focus:border-primary"
            >
              <option value="all">All</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-gray-500 font-medium">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-background border border-gray-800 rounded-lg text-xs p-1.5 text-gray-300 outline-none focus:border-primary"
            >
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="resolved">Fixed</option>
            </select>
          </div>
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
