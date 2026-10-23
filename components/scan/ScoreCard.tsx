'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ShieldCheck, Search, Globe, Zap, Lock, Eye, BarChart3, Info, ArrowRight, X } from 'lucide-react';
import { METRICS_DATA } from '../../lib/docs/metricsData';

interface ScoreCardProps {
  title: string;
  score: number | undefined;
  loading?: boolean;
  isSkipped?: boolean;
  isActive?: boolean;
  onClick?: () => void;
}

export default function ScoreCard({ title, score, loading, isSkipped, isActive, onClick }: ScoreCardProps) {
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  
  const infoButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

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

  const getMetricSlug = (titleStr: string): string => {
    const t = titleStr.toLowerCase();
    if (t.includes('security')) return 'security';
    if (t.includes('seo')) return 'seo';
    if (t.includes('geo')) return 'geo';
    if (t.includes('performance')) return 'performance';
    if (t.includes('gdpr')) return 'gdpr';
    if (t.includes('accessibility')) return 'accessibility';
    if (t.includes('overall') || t.includes('grade') || t.includes('health')) return 'overall';
    return 'security';
  };

  const Icon = getIcon(title);
  const slug = getMetricSlug(title);
  const metricInfo = METRICS_DATA[slug] || METRICS_DATA.security;
  const displayScore = score !== undefined && score !== null ? Math.round(score) : null;

  const updateCoordinates = () => {
    if (!infoButtonRef.current) return;
    const rect = infoButtonRef.current.getBoundingClientRect();
    const popoverWidth = 310;
    const popoverHeight = 260; // Estimated max height

    let top = rect.bottom + 8;
    let left = rect.right - popoverWidth + 10;

    // Check boundary constraints
    if (typeof window !== 'undefined') {
      if (left < 16) {
        left = Math.max(16, rect.left - 10);
      }
      if (left + popoverWidth > window.innerWidth - 16) {
        left = window.innerWidth - popoverWidth - 16;
      }
      if (top + popoverHeight > window.innerHeight - 16) {
        top = Math.max(16, rect.top - popoverHeight - 8);
      }
    }

    setCoords({ top, left });
  };

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    updateCoordinates();
    setIsInfoOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsInfoOpen(false);
    }, 200);
  };

  const handleInfoButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateCoordinates();
    setIsInfoOpen((prev) => !prev);
  };

  // Popover content rendered via portal to prevent clipping by overflow-x containers
  const renderPopover = () => {
    if (!mounted || !isInfoOpen || !coords) return null;

    return createPortal(
      <div
        style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
        onMouseEnter={() => {
          if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        }}
        onMouseLeave={handleMouseLeave}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-[9999] w-[310px] rounded-none border border-[#1f2228] bg-[#0c0c0b] p-4 shadow-2xl flex flex-col gap-3 select-none text-left font-sans"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#1f2228] pb-2.5">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-none border border-[#1f2228] bg-[#111316] flex items-center justify-center text-[#ff6308]">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-normal text-white tracking-tight">{metricInfo.title}</span>
              <span className="text-[9px] font-mono text-[#ff6308] uppercase tracking-wider">{metricInfo.weight}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsInfoOpen(false);
            }}
            className="h-5 w-5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer rounded-none"
            aria-label="Close"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        {/* Short Description */}
        <p className="text-[#7d8187] text-[11.5px] leading-relaxed">
          {metricInfo.shortDescription}
        </p>

        {/* Quick Points */}
        <div className="rounded-none bg-black/40 border border-[#1f2228] p-2.5 flex flex-col gap-1.5">
          <span className="text-[9px] font-mono uppercase tracking-wider text-[#474747] font-semibold">Key Checks:</span>
          {metricInfo.tooltipPoints.slice(0, 2).map((point, idx) => (
            <div key={idx} className="flex items-start gap-1.5 text-[10.5px] text-[#7d8187]">
              <span className="text-[#ff6308] text-xs leading-none shrink-0">•</span>
              <span className="leading-snug">{point}</span>
            </div>
          ))}
        </div>

        {/* Learn More Button */}
        <Link
          href={`/docs/metrics/${metricInfo.slug}`}
          onClick={(e) => {
            e.stopPropagation();
            setIsInfoOpen(false);
          }}
          className="w-full mt-1 py-1.5 px-3 rounded-full border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white font-sans text-[11px] flex items-center justify-center gap-1.5 transition-all group cursor-pointer text-center"
        >
          <span>Learn more & scoring criteria</span>
          <span className="text-[#ff6308] group-hover:translate-x-0.5 transition-transform">↗</span>
        </Link>
      </div>,
      document.body
    );
  };

  // Render a skipped / N/A card if explicitly skipped
  if (isSkipped) {
    return (
      <>
        <div 
          onClick={onClick}
          className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between min-w-[240px] w-[240px] h-[175px] shrink-0 shadow-lg shadow-black/40 select-none cursor-pointer ${
            isActive 
              ? 'border-[#ff6308]/60 bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/45 shadow-[0_0_20px_rgba(255,99,8,0.2)]'
              : 'border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/20 hover:border-[#ff6308]/50 hover:to-[#ff6308]/35'
          }`}
        >
          {/* Top Row matching dashboard KPI cards */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <Icon className="h-3.5 w-3.5 text-[#ff6308]/60" />
              </div>
              <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors truncate max-w-[130px]" style={{ letterSpacing: '-0.02em' }}>{title}</span>
            </div>

            {/* Info Trigger Button */}
            <button
              ref={infoButtonRef}
              type="button"
              aria-label={`About ${title}`}
              className="h-6 w-6 rounded-full bg-white/5 hover:bg-[#ff6308]/20 border border-white/10 hover:border-[#ff6308]/40 flex items-center justify-center text-gray-400 hover:text-[#ff6308] transition-all shrink-0 cursor-pointer"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onClick={handleInfoButtonClick}
            >
              <Info className="h-3 w-3" />
            </button>
          </div>

          {/* Center Progress */}
          <div className="relative flex items-center justify-center my-1">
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
        {renderPopover()}
      </>
    );
  }

  return (
    <>
      <div 
        onClick={onClick}
        className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between min-w-[240px] w-[240px] h-[175px] shrink-0 shadow-lg shadow-black/40 select-none cursor-pointer ${
          isActive 
            ? 'border-[#ff6308] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/45 shadow-[0_0_20px_rgba(255,99,8,0.2)]'
            : 'border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/25 hover:border-[#ff6308]/50 hover:to-[#ff6308]/35'
        }`}
      >
        {/* Top Row matching dashboard KPI cards */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
              <Icon className="h-3.5 w-3.5 text-[#ff6308]" />
            </div>
            <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors truncate max-w-[130px]" style={{ letterSpacing: '-0.02em' }}>{title}</span>
          </div>

          {/* Info Trigger Button */}
          <button
            ref={infoButtonRef}
            type="button"
            aria-label={`About ${title}`}
            className="h-6 w-6 rounded-full bg-white/5 hover:bg-[#ff6308]/20 border border-white/10 hover:border-[#ff6308]/40 flex items-center justify-center text-gray-400 hover:text-[#ff6308] transition-all shrink-0 cursor-pointer"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleInfoButtonClick}
          >
            <Info className="h-3 w-3" />
          </button>
        </div>

        {/* Center Progress - Large Cool Circle */}
        <div className="relative flex items-center justify-center my-0.5">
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
      {renderPopover()}
    </>
  );
}
