import React from 'react';
import { ShieldCheck, Search, Globe, Zap, Lock, Eye, BarChart3 } from 'lucide-react';

interface ScoreCardProps {
  title: string;
  score: number | undefined;
  loading?: boolean;
  isSkipped?: boolean;
}

export default function ScoreCard({ title, score, loading, isSkipped }: ScoreCardProps) {
  const getScoreRingColor = (val: number) => {
    if (val >= 90) return 'stroke-emerald-500';
    if (val >= 70) return 'stroke-amber-500';
    return 'stroke-rose-500';
  };

  const getIcon = (titleStr: string) => {
    const t = titleStr.toLowerCase();
    if (t.includes('security')) return ShieldCheck;
    if (t.includes('seo')) return Search;
    if (t.includes('geo')) return Globe;
    if (t.includes('performance')) return Zap;
    if (t.includes('gdpr')) return Lock;
    if (t.includes('accessibility')) return Eye;
    return BarChart3;
  };

  const Icon = getIcon(title);
  const displayScore = score !== undefined && score !== null ? Math.round(score) : null;

  // Sleek dashboard KPI gradient styling with a warm orange glow on the bottom-right side
  const gradientBg = 'from-[#0c0c0e] via-black to-[#ff6308]/12';

  if (isSkipped) {
    return (
      <div className={`group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br ${gradientBg} hover:border-[#ff6308]/30 transition-all duration-300 flex flex-col justify-between min-w-[240px] w-[240px] h-[160px] shrink-0 shadow-lg shadow-black/40 select-none`}>
        {/* Top Row */}
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-[#16161a] border border-[#222227] flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-[#ff6308]/50" />
          </div>
          <span className="font-sans font-semibold text-[13px] text-gray-400 group-hover:text-white transition-colors truncate max-w-[150px]" style={{ letterSpacing: '-0.02em' }}>{title}</span>
        </div>

        {/* Center Progress */}
        <div className="relative flex items-center justify-center my-1.5">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="38"
              className="stroke-white/[0.02]"
              strokeWidth="4"
              strokeDasharray="3 3"
              fill="transparent"
            />
          </svg>
          <div className="absolute text-center">
            <span className="font-sans text-base font-bold text-gray-500">N/A</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br ${gradientBg} hover:border-[#ff6308]/30 transition-all duration-300 flex flex-col justify-between min-w-[240px] w-[240px] h-[160px] shrink-0 shadow-lg shadow-black/40 select-none`}>
      {/* Top Row */}
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-full bg-[#16161a] border border-[#222227] flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4 text-[#ff6308]" />
        </div>
        <span className="font-sans font-semibold text-[13px] text-gray-300 group-hover:text-white transition-colors truncate max-w-[150px]" style={{ letterSpacing: '-0.02em' }}>{title}</span>
      </div>

      {/* Center Progress - Large Cool Circle */}
      <div className="relative flex items-center justify-center my-1">
        {loading || displayScore === null ? (
          <div className="h-24 w-24 flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-r-2 border-[#ff6308]"></div>
          </div>
        ) : (
          <div className="relative flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
              {/* Faint guideline track */}
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-white/[0.03]"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="38"
                className={`transition-all duration-1000 ease-out ${getScoreRingColor(displayScore)}`}
                strokeWidth="4.5"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 38}
                strokeDashoffset={2 * Math.PI * 38 * (1 - displayScore / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center flex flex-col justify-center items-center">
              <span className="font-sans text-2xl font-extrabold text-white tracking-tight leading-none">{displayScore}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
