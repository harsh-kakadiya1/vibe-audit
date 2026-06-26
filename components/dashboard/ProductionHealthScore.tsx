'use client';

import React from 'react';
import { ShieldCheck, Search, Zap, Accessibility, Users, TrendingUp, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface CategoryScore {
  name: string;
  key: string;
  score: number;
  icon: React.ElementType;
  color: string;
  glowColor: string;
}

interface ProductionHealthScoreProps {
  scores?: {
    security?: number;
    seo?: number;
    performance?: number;
    accessibility?: number;
    conversion?: number;
    deployment?: number;
  };
  issueCount?: number;
  compact?: boolean;
}

function getGrade(score: number): { letter: string; color: string } {
  if (score >= 90) return { letter: 'A', color: 'text-emerald-400' };
  if (score >= 80) return { letter: 'B', color: 'text-emerald-500' };
  if (score >= 70) return { letter: 'C', color: 'text-amber-400' };
  if (score >= 60) return { letter: 'D', color: 'text-amber-500' };
  return { letter: 'F', color: 'text-rose-400' };
}

function ScoreRing({ score, size = 80 }: { score: number; size?: number }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const grade = getGrade(score);
  
  const strokeColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#f43f5e';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1f2228"
          strokeWidth={6}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={6}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`font-sans font-normal text-white leading-none`} style={{ fontSize: size * 0.28 }}>
          {score}
        </span>
      </div>
    </div>
  );
}

function CategoryBar({ category }: { category: CategoryScore }) {
  const Icon = category.icon;
  const scoreColor = category.score >= 80 ? 'bg-emerald-500' : category.score >= 60 ? 'bg-amber-500' : 'bg-rose-500';
  const textColor = category.score >= 80 ? 'text-emerald-400' : category.score >= 60 ? 'text-amber-400' : 'text-rose-400';

  return (
    <div className="flex items-center gap-3">
      <div className={`shrink-0 h-7 w-7 rounded-lg flex items-center justify-center`} style={{ background: `${category.glowColor}15`, border: `1px solid ${category.glowColor}30` }}>
        <Icon className="h-3.5 w-3.5" style={{ color: category.glowColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wider">{category.name}</span>
          <span className={`font-mono text-[11px] font-bold ${textColor}`}>{category.score}</span>
        </div>
        <div className="h-1.5 bg-[#1f2228] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${scoreColor}`}
            style={{ width: `${category.score}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProductionHealthScore({
  scores = {},
  issueCount = 0,
  compact = false,
}: ProductionHealthScoreProps) {
  const categories: CategoryScore[] = [
    { name: 'Security', key: 'security', score: scores.security ?? 0, icon: ShieldCheck, color: 'text-rose-400', glowColor: '#f43f5e' },
    { name: 'SEO & GEO', key: 'seo', score: scores.seo ?? 0, icon: Search, color: 'text-[#ff6308]', glowColor: '#ff6308' },
    { name: 'Performance', key: 'performance', score: scores.performance ?? 0, icon: Zap, color: 'text-amber-400', glowColor: '#f59e0b' },
    { name: 'Accessibility', key: 'accessibility', score: scores.accessibility ?? 0, icon: Accessibility, color: 'text-emerald-400', glowColor: '#10b981' },
    { name: 'Conversion', key: 'conversion', score: scores.conversion ?? 0, icon: Users, color: 'text-violet-400', glowColor: '#8b5cf6' },
    { name: 'Deployment', key: 'deployment', score: scores.deployment ?? 0, icon: TrendingUp, color: 'text-sky-400', glowColor: '#38bdf8' },
  ];

  const definedScores = Object.values(scores).filter(v => v !== undefined);
  const overallScore = definedScores.length > 0
    ? Math.round(definedScores.reduce((a, b) => a + (b ?? 0), 0) / definedScores.length)
    : 0;

  const { letter: grade, color: gradeColor } = getGrade(overallScore);

  const readinessLabel = overallScore >= 80 ? 'Production Ready' : overallScore >= 60 ? 'Needs Work' : 'Not Production Ready';
  const readinessIcon = overallScore >= 80 ? CheckCircle2 : overallScore >= 60 ? AlertTriangle : XCircle;
  const ReadinessIcon = readinessIcon;
  const readinessColor = overallScore >= 80 ? 'text-emerald-400' : overallScore >= 60 ? 'text-amber-400' : 'text-rose-400';
  const readinessBorder = overallScore >= 80 ? 'border-emerald-500/20 bg-emerald-500/5' : overallScore >= 60 ? 'border-amber-500/20 bg-amber-500/5' : 'border-rose-500/20 bg-rose-500/5';

  if (compact) {
    return (
      <div className="flex items-center gap-4 border border-[#1f2228] bg-[#0c0c0b] p-4 rounded-xl">
        <ScoreRing score={overallScore} size={56} />
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`font-mono text-[10px] uppercase tracking-wider ${gradeColor}`}>Grade {grade}</span>
            <span className="text-[#474747] text-[10px]">·</span>
            <span className={`font-mono text-[10px] uppercase tracking-wider ${readinessColor}`}>{readinessLabel}</span>
          </div>
          <div className="text-white font-sans text-sm">Production Health Score</div>
          <div className="font-mono text-[10px] text-[#474747] mt-0.5">{issueCount} issues · {definedScores.length} categories</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Overall score hero */}
      <div className={`border ${readinessBorder} p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-5`}>
        <div className="flex items-center gap-5">
          <ScoreRing score={overallScore} size={88} />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ReadinessIcon className={`h-4 w-4 ${readinessColor}`} />
              <span className={`font-mono text-[10px] uppercase tracking-wider font-bold ${readinessColor}`}>
                {readinessLabel}
              </span>
            </div>
            <div className="font-sans text-white text-xl tracking-[-0.02em]">
              Grade <span className={`font-bold ${gradeColor}`}>{grade}</span>
            </div>
            <div className="font-mono text-[10px] text-[#474747] mt-1">
              Production Readiness Score
            </div>
          </div>
        </div>

        <div className="sm:ml-auto text-right">
          <div className={`font-sans text-5xl font-light ${overallScore >= 80 ? 'text-emerald-400' : overallScore >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
            {overallScore}
          </div>
          <div className="font-mono text-[9px] text-[#474747] uppercase tracking-wider">/ 100</div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="flex flex-col gap-3.5">
        {categories.map(cat => (
          <CategoryBar key={cat.key} category={cat} />
        ))}
      </div>

      {/* Fix priority hint */}
      {overallScore < 100 && (
        <div className="border border-[#1f2228] bg-[#0c0c0b] p-4 rounded-xl">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#474747] mb-2">Fix Priority</div>
          {categories
            .filter(c => c.score < 80)
            .sort((a, b) => a.score - b.score)
            .slice(0, 3)
            .map((cat, i) => {
              const gain = Math.round((80 - cat.score) * 0.4);
              return (
                <div key={cat.key} className="flex items-center gap-2 mb-2 last:mb-0">
                  <span className="font-mono text-[10px] text-[#474747]">{i + 1}.</span>
                  <span className="font-mono text-[10px] text-white">{cat.name}</span>
                  <span className="font-mono text-[10px] text-[#474747]">→</span>
                  <span className="font-mono text-[10px] text-[#ff6308]">+{gain} pts expected</span>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
