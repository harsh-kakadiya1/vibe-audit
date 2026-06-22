import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  iconOnly?: boolean;
}

export default function Logo({ className = '', size = 32, iconOnly = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Sleek SVG Logo Mark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transform transition hover:scale-105 active:scale-95 duration-200"
      >
        <defs>
          {/* Main neon gradient */}
          <linearGradient id="vibe-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" /> {/* Indigo-500 */}
            <stop offset="40%" stopColor="#A855F7" /> {/* Purple-500 */}
            <stop offset="100%" stopColor="#EC4899" /> {/* Pink-500 */}
          </linearGradient>
          {/* Outer glow filter */}
          <filter id="vibe-logo-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Outer Shield Hexagon */}
        <path
          d="M50 8 L88 27 L88 65 L50 92 L12 65 L12 27 Z"
          stroke="url(#vibe-logo-grad)"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="drop-shadow-[0_0_8px_rgba(168,85,247,0.35)]"
        />
        
        {/* Inner Dash Hexagon Ring */}
        <path
          d="M50 18 L78 32 L78 61 L50 81 L22 61 L22 32 Z"
          stroke="url(#vibe-logo-grad)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeOpacity="0.6"
          fill="url(#vibe-logo-grad)"
          fillOpacity="0.08"
        />

        {/* Central Vibe Bolt / Energy Spark */}
        <path
          d="M54 26 L32 54 H49 L46 74 L70 42 H51 Z"
          fill="url(#vibe-logo-grad)"
          filter="url(#vibe-logo-glow)"
        />
      </svg>

      {/* Styled Wordmark (Optional) */}
      {!iconOnly && (
        <span className="font-extrabold tracking-tight text-white flex items-center" style={{ fontSize: `${size * 0.58}px` }}>
          Vibe<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 ml-[1px]">Audit</span>
        </span>
      )}
    </div>
  );
}
