'use client';

import React from 'react';

/**
 * Lightweight zero-JS SVG fallback for the Signal Hero Orb.
 * Rendered immediately on SSR/first paint, on devices without WebGL,
 * and when prefers-reduced-motion: reduce is enabled.
 */
export function SignalHeroFallback({ isRtl = true }: { isRtl?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Ambient teal glow */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 ${
          isRtl ? 'lg:start-12' : 'lg:end-12'
        } start-1/2 -translate-x-1/2 lg:translate-x-0 w-[560px] h-[560px] rounded-full opacity-95`}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(98,192,190,0.28) 0%, rgba(29,88,87,0.18) 42%, rgba(6,19,18,0) 70%)',
        }}
      />

      {/* Crisp geometric orbital SVG */}
      <svg
        viewBox="0 0 600 600"
        className={`absolute top-1/2 -translate-y-1/2 ${
          isRtl ? 'lg:start-8' : 'lg:end-8'
        } start-1/2 -translate-x-1/2 lg:translate-x-0 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] lg:w-[540px] lg:h-[540px] opacity-95`}
        fill="none"
      >
        <circle cx="300" cy="300" r="190" stroke="#62C0BE" strokeWidth="1.8" strokeOpacity="0.52" strokeDasharray="3 8" />
        <circle cx="300" cy="300" r="148" stroke="#CBF5F4" strokeWidth="2.0" strokeOpacity="0.58" strokeDasharray="2 6" />
        <circle cx="300" cy="300" r="108" stroke="#3F9E9C" strokeWidth="1.8" strokeOpacity="0.65" />
        <ellipse
          cx="300"
          cy="300"
          rx="238"
          ry="68"
          stroke="#62C0BE"
          strokeWidth="1.6"
          strokeOpacity="0.55"
          transform="rotate(-14 300 300)"
        />
        <path
          d="M 155 215 A 170 170 0 0 1 395 160"
          stroke="#F4B266"
          strokeWidth="2.6"
          strokeOpacity="0.82"
          strokeLinecap="round"
        />
        <circle cx="300" cy="300" r="46" fill="rgba(98,192,190,0.18)" stroke="#62C0BE" strokeWidth="1.5" strokeOpacity="0.48" />
      </svg>
    </div>
  );
}
