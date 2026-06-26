import React from 'react';

interface ScoreCardProps {
  title: string;
  score: number | undefined;
  loading?: boolean;
  isSkipped?: boolean;
}

export default function ScoreCard({ title, score, loading, isSkipped }: ScoreCardProps) {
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

  if (isSkipped) {
    return (
      <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center opacity-60 shadow-lg">
        <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase mb-4">{title}</span>
        <div className="relative flex items-center justify-center">
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-gray-900"
              strokeWidth="6"
              strokeDasharray="4 4"
              fill="transparent"
            />
          </svg>
          <div className="absolute text-center">
            <span className="font-sans text-xl font-normal text-white text-luminous tracking-tight">N/A</span>
            <span className="text-[9px] text-[#7d8187] block uppercase font-mono mt-0.5">Skipped</span>
          </div>
        </div>
        <span className="mt-4 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border border-[#1f2228] bg-black/20 text-[#7d8187]">
          Not Scanned
        </span>
      </div>
    );
  }

  const displayScore = score !== undefined && score !== null ? Math.round(score) : null;

  return (
    <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-lg">
      <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase mb-4">{title}</span>

      {loading || displayScore === null ? (
        <div className="h-24 w-24 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-r-2 border-[#ff6308]"></div>
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          {/* Radial Progress Gauge */}
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-gray-900"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r="48"
              className={`transition-all duration-1000 ease-out ${getScoreRingColor(displayScore)}`}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 48}
              strokeDashoffset={2 * Math.PI * 48 * (1 - displayScore / 100)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <span className="font-sans text-3xl font-normal text-white text-luminous tracking-tight">{displayScore}</span>
            <span className="text-[10px] text-gray-500 block font-mono mt-0.5">/100</span>
          </div>
        </div>
      )}

      {!loading && displayScore !== null && (
        <span className={`mt-4 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getScoreColor(displayScore)}`}>
          {displayScore >= 90 ? 'Excellent' : displayScore >= 70 ? 'Fair' : 'Needs Work'}
        </span>
      )}
    </div>
  );
}
