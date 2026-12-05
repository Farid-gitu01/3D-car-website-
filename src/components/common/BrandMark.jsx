import React from 'react';

export function BrandMark({ className = '' }) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-[#1f242d] to-[#0a0c10] shadow-inner">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M5 9L16.2 28H20.4L31 9H25.8L18.3 22.8L10.4 9H5Z"
            fill="url(#velocity-grad)"
          />
          <path
            d="M14.5 9L18.2 15.6L21.9 9H14.5Z"
            fill="#ffffff"
            fillOpacity="0.88"
          />
          <defs>
            <linearGradient id="velocity-grad" x1="5" y1="9" x2="31" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ff4d1c" />
              <stop offset="1" stopColor="#e11d48" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#ff4d1c] shadow-[0_0_8px_#ff4d1c]" />
      </div>
      <div className="flex flex-col leading-none whitespace-nowrap">
        <span className="font-display text-lg font-bold tracking-[0.22em] text-white">
          VELOCITY
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#9aa3b2]">
          3D Automotive Studio
        </span>
      </div>
    </div>
  );
}
