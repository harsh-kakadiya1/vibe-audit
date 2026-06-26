import React from 'react';
import { Issue, IssueCategory, IssueSeverity } from '../../types';
import { ShieldCheck, AlertTriangle, Code, Shield, Search, Zap, Lock, Eye, Cpu, HelpCircle, Sparkles, TrendingUp, Code2, Smartphone, Diff, Package, Rocket } from 'lucide-react';

interface IssueCardProps {
  issue: Issue;
  isSelected: boolean;
  onSelect: () => void;
}

export default function IssueCard({ issue, isSelected, onSelect }: IssueCardProps) {
  const getSeverityStyles = (severity: IssueSeverity) => {
    switch (severity) {
      case 'critical':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'high':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'low':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getCategoryIcon = (category: IssueCategory) => {
    switch (category) {
      case 'security':
        return <Shield className="h-4 w-4 text-rose-400" />;
      case 'seo':
        return <Search className="h-4 w-4 text-emerald-400" />;
      case 'geo':
        return <Cpu className="h-4 w-4 text-amber-400" />;
      case 'performance':
        return <Zap className="h-4 w-4 text-yellow-400" />;
      case 'gdpr':
        return <Lock className="h-4 w-4 text-cyan-400" />;
      case 'accessibility':
        return <Eye className="h-4 w-4 text-purple-400" />;
      case 'content':
        return <Sparkles className="h-4 w-4 text-[#ff6308]" />;
      case 'conversion':
        return <TrendingUp className="h-4 w-4 text-amber-400" />;
      case 'code-smells':
        return <Code2 className="h-4 w-4 text-lime-400" />;
      case 'mobile':
        return <Smartphone className="h-4 w-4 text-cyan-400" />;
      case 'visual-regression':
        return <Diff className="h-4 w-4 text-indigo-400" />;
      case 'dependency':
        return <Package className="h-4 w-4 text-yellow-400" />;
      case 'deployment':
        return <Rocket className="h-4 w-4 text-rose-300" />;
      case 'ux-audit':
        return <Eye className="h-4 w-4 text-pink-400" />;
      default:
        return <HelpCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-2xl border transition-all text-xs outline-none flex items-start justify-between gap-3 ${
        isSelected
          ? 'bg-[#0c0c0b] border-[#ff6308]/60 shadow-md shadow-[#ff6308]/5'
          : 'bg-transparent border-[#1f2228] hover:border-[#474747] hover:bg-white/[0.01]'
      } ${issue.is_gated ? 'opacity-70 hover:opacity-90' : ''}`}
    >
      <div className="flex gap-3 flex-1 min-w-0">
        <div className="mt-0.5 shrink-0">{getCategoryIcon(issue.category)}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wide uppercase border ${getSeverityStyles(issue.severity)}`}>
              {issue.severity}
            </span>
            <span className="text-gray-500 font-mono text-[9px] tracking-[1px] uppercase">
              {issue.category.toUpperCase()}
            </span>
            {issue.is_resolved && (
              <span className="flex items-center gap-0.5 text-emerald-400 text-[9px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <ShieldCheck className="h-3 w-3" /> Fixed
              </span>
            )}
            {issue.is_gated && (
              <span className="flex items-center gap-0.5 text-amber-400 text-[9px] font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                <Lock className="h-3 w-3" /> Locked
              </span>
            )}
          </div>
          <h4 className={`text-sm font-normal font-sans tracking-[-0.01em] truncate ${issue.is_resolved ? 'text-gray-500 line-through' : 'text-gray-200'} ${issue.is_gated ? 'blur-[5px] select-none' : ''}`}>
            {issue.title}
          </h4>
          <p className={`text-gray-400 truncate mt-1 text-xs font-sans ${issue.is_gated ? 'blur-[7px] select-none' : ''}`}>{issue.description}</p>
          {issue.affected_file && (
            <div className={`flex items-center gap-1 mt-2 text-[10px] text-gray-500 font-mono truncate ${issue.is_gated ? 'blur-[5px] select-none' : ''}`}>
              <Code className="h-3 w-3 shrink-0" />
              <span>{issue.affected_file}</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
