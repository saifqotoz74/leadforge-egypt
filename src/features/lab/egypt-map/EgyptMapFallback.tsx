'use client';

import React from 'react';
import { EGYPT_MAINLAND, EGYPT_SINAI, NILE_MAIN, EGYPT_CITIES } from './egyptData';

/**
 * Clean static SVG map of Egypt (NO concentric rings behind text!).
 * Used exclusively during initial SSR frame, when WebGL is unavailable,
 * or when prefers-reduced-motion: reduce is active.
 */
export function EgyptMapFallback() {
  const toSvg = ([lon, lat]: readonly [number, number]): string => {
    const x = ((lon - 24.4) / 13.0) * 600;
    const y = ((32.1 - lat) / 10.6) * 520;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const mainlandPts = EGYPT_MAINLAND.map(toSvg).join(' ');
  const sinaiPts = EGYPT_SINAI.map(toSvg).join(' ');
  const nilePts = NILE_MAIN.map(toSvg).join(' ');
  const [hx, hy] = toSvg([EGYPT_CITIES[0].lon, EGYPT_CITIES[0].lat]).split(',');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-canvas"
    >
      <svg
        viewBox="0 0 600 520"
        className="w-full max-w-2xl h-auto opacity-85 px-6"
        fill="none"
      >
        <polygon
          points={mainlandPts}
          fill="rgba(29,88,87,0.16)"
          stroke="rgba(98,192,190,0.42)"
          strokeWidth="1.4"
        />
        <polygon
          points={sinaiPts}
          fill="rgba(29,88,87,0.16)"
          stroke="rgba(98,192,190,0.42)"
          strokeWidth="1.4"
        />
        <polyline
          points={nilePts}
          stroke="rgba(203,245,244,0.65)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {EGYPT_CITIES.slice(1).map((c) => {
          const [cx, cy] = toSvg([c.lon, c.lat]).split(',');
          return <circle key={c.id} cx={cx} cy={cy} r="3" fill="#62C0BE" fillOpacity="0.7" />;
        })}
        <circle cx={hx} cy={hy} r="10" fill="#F4B266" fillOpacity="0.22" />
        <circle cx={hx} cy={hy} r="4.5" fill="#F4B266" />
      </svg>
    </div>
  );
}
