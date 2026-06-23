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
      <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center opacity-60">
        <span className="text-sm font-medium text-gray-500 mb-4">{title}</span>
        <div className="relative flex items-center justify-center">
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-gray-800"
              strokeWidth="8"
              strokeDasharray="4 4"
              fill="transparent"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-xl font-bold tracking-tight text-gray-500">N/A</span>
            <span className="text-[9px] text-gray-600 block uppercase font-mono mt-0.5">Skipped</span>
          </div>
        </div>
        <span className="mt-4 px-3 py-1 rounded-full text-xs font-semibold border border-gray-800 bg-gray-900/40 text-gray-500">
          Not Scanned
        </span>
      </div>
    );
  }

  const displayScore = score !== undefined && score !== null ? Math.round(score) : null;

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center">
      <span className="text-sm font-medium text-gray-400 mb-4">{title}</span>

      {loading || displayScore === null ? (
        <div className="h-24 w-24 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-r-2 border-primary"></div>
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          {/* Radial Progress Gauge */}
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="48"
              className="stroke-gray-800"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r="48"
              className={`transition-all duration-1000 ease-out ${getScoreRingColor(displayScore)}`}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 48}
              strokeDashoffset={2 * Math.PI * 48 * (1 - displayScore / 100)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-3xl font-extrabold tracking-tight">{displayScore}</span>
            <span className="text-xs text-gray-500 block">/100</span>
          </div>
        </div>
      )}

      {!loading && displayScore !== null && (
        <span className={`mt-4 px-3 py-1 rounded-full text-xs font-semibold border ${getScoreColor(displayScore)}`}>
          {displayScore >= 90 ? 'Excellent' : displayScore >= 70 ? 'Fair' : 'Needs Work'}
        </span>
      )}
    </div>
  );
}
