'use client';

import React from 'react';

export interface LandingSectionHeaderProps {
  label: string;
  title: string;
  description: string;
  isHot?: boolean;
}

export function LandingSectionHeader({
  label,
  title,
  description,
  isHot = false,
}: LandingSectionHeaderProps) {
  return (
    <div data-motion="header" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-end mb-14">
      {/* Start: Pill Label + H2 (max 2 lines) */}
      <div className="lg:col-span-7 flex flex-col items-start gap-4">
        <span className="glass-pill inline-flex items-center gap-2 rounded-sm px-3 py-1 type-small font-normal text-fg-secondary">
          <span
            className={`h-1.5 w-1.5 rounded-full shrink-0 ${isHot ? 'bg-hot' : 'bg-brand'}`}
            aria-hidden="true"
          />
          <span>{label}</span>
        </span>
        <h2 className="type-h2 text-fg-primary max-w-2xl">
          {title}
        </h2>
      </div>

      {/* End: Single concise sentence (max 560px) */}
      <div className="lg:col-span-5 lg:justify-self-end w-full max-w-xl">
        <p className="type-body text-fg-secondary text-start lg:text-end">
          {description}
        </p>
      </div>
    </div>
  );
}
