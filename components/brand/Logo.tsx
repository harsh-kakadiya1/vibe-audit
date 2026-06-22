import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  iconOnly?: boolean;
}

export default function Logo({ className = '', size = 32, iconOnly = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Sleek, sharp, minimal geometric white mark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transform transition duration-200"
      >
        {/* Luminous, clean, skeletal white mark representing a check/scanner vibe */}
        <path
          d="M20 50 L42 72 L80 25"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="80"
          cy="25"
          r="4"
          fill="#ffffff"
        />
      </svg>

      {/* Styled Wordmark */}
      {!iconOnly && (
        <span 
          className="font-normal text-white tracking-[-0.025em] text-luminous" 
          style={{ fontSize: `${size * 0.58}px`, fontFamily: 'var(--font-universalsans)' }}
        >
          VibeAudit
        </span>
      )}
    </div>
  );
}
