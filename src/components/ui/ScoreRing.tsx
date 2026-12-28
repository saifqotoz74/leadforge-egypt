'use client';

import React from 'react';
import { useLocale } from 'next-intl';
import { fmtNumber } from '@/lib/format';

export interface ScoreRingSegment {
  id: string;
  label: string;
  value: number;
  tone?: 'brand' | 'brand-light' | 'brand-deep' | 'hot' | 'muted';
}

export interface ScoreRingProps {
  score: number;
  maxScore?: number;
  segments: ScoreRingSegment[];
  activeSegmentId?: string | null;
  size?: number;
  strokeWidth?: number;
  caption?: string;
  tierLabel?: string;
  isHot?: boolean;
  onSegmentHover?: (id: string | null) => void;
  className?: string;
}

const TONE_STROKES: Record<NonNullable<ScoreRingSegment['tone']>, string> = {
  brand: 'var(--brand)',
  'brand-light': 'var(--score-seg-light)',
  'brand-deep': 'var(--teal-500)',
  hot: 'var(--accent-hot)',
  muted: 'var(--text-muted)',
};

export function ScoreRing({
  score,
  maxScore = 100,
  segments,
  activeSegmentId = null,
  size = 240,
  strokeWidth = 14,
  caption,
  tierLabel,
  isHot = false,
  onSegmentHover,
  className = '',
}: ScoreRingProps) {
  const locale = useLocale();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = 4;

  const safeMax = Math.max(1, maxScore);
  let cursor = 0;

  const rendered = segments
    .filter((s) => s.value > 0)
    .map((seg, idx) => {
      const fraction = Math.min(1, seg.value / safeMax);
      const rawLen = fraction * circumference;
      const visibleLen = Math.max(0, rawLen - gapPx);
      const dashOffset = -cursor;
      cursor += rawLen;

      const isActive = activeSegmentId === seg.id;
      const isDimmed = activeSegmentId !== null && !isActive;

      const defaultTones: Array<NonNullable<ScoreRingSegment['tone']>> = [
        isHot ? 'hot' : 'brand',
        'brand',
        'brand-deep',
        'brand-light',
      ];
      const tone = seg.tone || defaultTones[idx % defaultTones.length];

      return (
        <circle
          key={seg.id}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={TONE_STROKES[tone]}
          strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${visibleLen} ${circumference}`}
          strokeDashoffset={dashOffset}
          opacity={isDimmed ? 0.35 : 1}
          style={{
            /* design-allow: svg-ring-transition */
            transition: 'stroke-dasharray 380ms cubic-bezier(0.16,1,0.3,1), stroke-dashoffset 380ms cubic-bezier(0.16,1,0.3,1), stroke-width 180ms ease, opacity 180ms ease',
            cursor: onSegmentHover ? 'pointer' : 'default',
          }}
          onMouseEnter={() => onSegmentHover?.(seg.id)}
          onMouseLeave={() => onSegmentHover?.(null)}
        />
      );
    });

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }} /* design-allow: svg-ring-size */
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`${fmtNumber(score, locale)} / ${fmtNumber(maxScore, locale)}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-default)"
          strokeWidth={strokeWidth}
        />
        {rendered}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        {tierLabel && size >= 150 && (
          <span
            className={`mb-1.5 inline-flex items-center rounded-sm px-2.5 py-0.5 text-caption font-medium ${
              isHot ? 'bg-hot-soft text-hot border border-hot-border' : 'bg-brand-soft text-fg-brand border border-line'
            }`}
          >
            {tierLabel}
          </span>
        )}
        <div className="flex items-baseline justify-center gap-0.5 ltr-iso">
          <span
            className="font-light tabular-nums text-fg-primary leading-none"
            style={{ fontSize: `${Math.max(18, Math.round(size * 0.25))}px` }} /* design-allow: proportional-ring-score */
          >
            {fmtNumber(score, locale)}
          </span>
          <span
            className="tabular-nums text-fg-muted"
            style={{ fontSize: `${Math.max(10, Math.round(size * 0.085))}px` }} /* design-allow: proportional-ring-max */
          >
            /{fmtNumber(maxScore, locale)}
          </span>
        </div>
        {caption && size >= 150 && (
          <span className="mt-1.5 text-caption text-fg-secondary">
            {caption}
          </span>
        )}
      </div>
    </div>
  );
}
