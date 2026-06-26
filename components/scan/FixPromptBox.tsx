import React, { useState } from 'react';
import { Issue } from '../../types';
import { Copy, Check, CheckCircle2, RefreshCw, HelpCircle, Code, ExternalLink, Lightbulb, Lock } from 'lucide-react';
import Link from 'next/link';

interface FixPromptBoxProps {
  issue: Issue | null;
  onMarkResolved: (issueId: string) => Promise<void>;
  isResolving: boolean;
  plan: string;
}

export default function FixPromptBox({ issue, onMarkResolved, isResolving, plan }: FixPromptBoxProps) {
  const [copied, setCopied] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  if (!issue) {
    return (
      <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[400px] shadow-lg">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Lightbulb className="h-6 w-6 text-primary" />
        </div>
        <span className="text-base font-bold text-gray-300">Select an issue from the list</span>
        <p className="text-xs text-gray-500 mt-2 max-w-xs">
          Select any security, SEO, or performance vulnerability to retrieve its custom AI coding fix prompt.
        </p>
      </div>
    );
  }
 
  if (issue.is_gated) {
    return (
      <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-8 flex flex-col items-center justify-center text-center h-full relative overflow-hidden min-h-[400px] shadow-lg">
        {/* Glow */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 to-red-500 rounded-3xl blur opacity-5 pointer-events-none"></div>
        
        <div className="h-14 w-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 relative">
          <Lock className="h-6 w-6 text-amber-400" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
        </div>
        
        <span className="text-xs font-mono tracking-widest text-amber-500 uppercase mb-2">PRO FEATURE ACCESS GATED</span>
        <h3 className="text-lg font-bold text-white mb-2">{issue.title}</h3>
        <p className="text-xs text-gray-400 mt-2 max-w-sm leading-relaxed mb-6">
          This scan found additional vulnerabilities on your website, but they are locked on the Free plan. Upgrade to Pro to unlock all {issue.severity} severity findings, line-aware code listings, and copy-paste AI fix prompts.
        </p>
        
        <Link
          href="/settings"
          className="bg-white hover:bg-white/90 text-black px-6 py-3 rounded-full text-xs font-medium transition flex items-center gap-2 active:scale-95 shadow-lg cursor-pointer"
        >
          Upgrade to Pro Plan ⚡
        </Link>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(issue.fix_prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExplain = async () => {
    setExplaining(true);
    setExplanation(null);
    try {
      // Fetch or simulate a high-quality explanation from Claude
      // In this client code, we can simulate an AI agent responding after a brief loader.
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      const explainText = `Here's why this "${issue.title}" issue occurs and how to fix it:

1. **The Root Cause**: The auditor detected "${issue.description.toLowerCase()}". In vibe-coded projects, security and performance features are frequently overlooked by AI editors because they prioritize features over background safeguards.

2. **The Vulnerability**: 
   - Category: ${issue.category.toUpperCase()}
   - Severity: ${issue.severity.toUpperCase()}
   - Affected Target: ${issue.affected_file || issue.affected_url || 'General settings'}

3. **How to fix this using the Prompt**:
   - Simply copy the prompt from the box above.
   - Open your AI coding assistant (like Cursor, Windsurf, or Bolt).
   - Paste the prompt directly into the assistant's composer panel (Ctrl+I / Cmd+I).
   - The AI will execute the complete fix, implement the proper files, check validation, and edit configuration parameters automatically.

4. **Verify after repair**:
   - Run a re-audit to verify that the score updates and the vulnerability is cleared.`;

      setExplanation(explainText);
    } catch {
      setExplanation('Failed to generate issue explanation. Please try again.');
    } finally {
      setExplaining(false);
    }
  };

  const isFreePlan = plan === 'free';

  return (
    <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl flex flex-col h-full relative overflow-hidden shadow-lg">
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-[1.4px] text-[#7d8187] uppercase">ISSUE DETAIL</span>
            {issue.is_resolved && (
              <span className="text-emerald-400 text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Resolved
              </span>
            )}
          </div>
          {issue.affected_url && (
            <a
              href={issue.affected_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-primary hover:underline flex items-center gap-1 font-medium"
            >
              Inspect URL <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
 
        <h3 className="font-sans font-normal text-white text-luminous tracking-tight text-xl mb-1" style={{ letterSpacing: '-0.02em' }}>{issue.title}</h3>
        <p className="text-sm text-gray-300 leading-relaxed font-sans">{issue.description}</p>
 
 
        {/* Affected Info */}
        <div className="bg-black/20 border border-[#1f2228] rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500 font-medium font-sans">Category</span>
            <span className="font-mono text-gray-300 uppercase">{issue.category}</span>
          </div>
          {issue.affected_file && (
            <div className="flex justify-between items-start gap-4 text-xs">
              <span className="text-gray-500 font-medium shrink-0 font-sans">Affected File</span>
              <span className="font-mono text-gray-300 text-right break-all flex items-center gap-1">
                <Code className="h-3 w-3 inline text-primary" /> {issue.affected_file}
              </span>
            </div>
          )}
          {issue.affected_line && (
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-medium font-sans">Target Line</span>
              <span className="font-mono text-gray-300">L{issue.affected_line}</span>
            </div>
          )}
        </div>
 
        {/* Prompt Monospace Box */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase flex items-center gap-1">
              <Lightbulb className="h-3.5 w-3.5 text-primary" /> AI Fix Prompt
            </span>
            <span className="text-[10px] text-gray-500 font-sans">Copy this to Cursor/Windsurf</span>
          </div>
 
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-indigo-500 rounded-2xl blur opacity-5 group-hover:opacity-10 transition"></div>
            <div className="relative bg-black/80 border border-[#1f2228] rounded-2xl p-4 font-mono text-xs text-gray-200 leading-relaxed select-all max-h-56 overflow-y-auto">
              {isFreePlan ? (
                <div className="text-center py-4">
                  <span className="text-gray-500 italic block mb-2">Detailed file-specific prompt is gated on Free plan</span>
                  <span className="text-gray-300 text-xs">{`Fix the ${issue.title} issue on ${issue.affected_file || 'your site'} by configuring security/performance tags.`}</span>
                  <p className="text-[10px] text-primary font-sans mt-3">Upgrade to Pro to unlock precise, file-specific, line-aware prompts.</p>
                </div>
              ) : (
                issue.fix_prompt
              )}
            </div>
 
            {!isFreePlan && (
              <button
                onClick={handleCopy}
                className="absolute top-3 right-3 bg-black hover:bg-gray-900 text-gray-300 p-2 rounded-lg border border-[#1f2228] hover:border-white transition active:scale-95 cursor-pointer"
                title="Copy prompt"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
 
        {/* Explainer Panel */}
        {explanation && (
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 text-xs leading-relaxed text-gray-300 whitespace-pre-wrap font-sans">
            {explanation}
          </div>
        )}
      </div>
 
      {/* Sticky action buttons — always visible at the bottom */}
      <div className="flex-shrink-0 border-t border-[#1f2228] bg-black/40 px-6 py-4 flex gap-3">
        <button
          onClick={handleExplain}
          disabled={explaining}
          className="flex-1 bg-transparent hover:bg-white/[0.01] text-[#7d8187] hover:text-white border border-[#474747] hover:border-white rounded-full px-4 py-2.5 text-xs font-medium flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {explaining ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> Thinking...
            </>
          ) : (
            <>
              <HelpCircle className="h-4 w-4" /> Explain Issue
            </>
          )}
        </button>
 
        {!issue.is_resolved && (
          <button
            onClick={() => onMarkResolved(issue.id)}
            disabled={isResolving}
            className="flex-1 bg-white hover:bg-white/90 text-black rounded-full px-4 py-2.5 text-xs font-medium flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
          >
            {isResolving ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Updating...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Mark as Fixed
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
