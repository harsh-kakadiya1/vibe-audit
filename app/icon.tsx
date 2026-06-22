import { ImageResponse } from 'next/og';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

// Dynamic Favicon Generation using the VibeAudit shield and bolt logo
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
        }}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M50 8 L88 27 L88 65 L50 92 L12 65 L12 27 Z"
            stroke="url(#fav-grad)"
            strokeWidth="8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M50 18 L78 32 L78 61 L50 81 L22 61 L22 32 Z"
            fill="url(#fav-grad)"
            fillOpacity="0.1"
          />
          <path
            d="M54 26 L32 54 H49 L46 74 L70 42 H51 Z"
            fill="url(#fav-grad)"
          />
          <defs>
            <linearGradient id="fav-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" /> {/* Indigo-500 */}
              <stop offset="50%" stopColor="#A855F7" /> {/* Purple-500 */}
              <stop offset="100%" stopColor="#EC4899" /> {/* Pink-500 */}
            </linearGradient>
          </defs>
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
