'use client';

import React, { useState } from 'react';
import { PublicNavbar, PublicFooter } from '@/components/domain';
import { TransferPaymentModal } from '@/components/domain/TransferPaymentModal';
import { EgyptHeroSection } from '@/features/landing/sections/EgyptHeroSection';
import {
  PipelineStripSection,
  HowItWorksZigZag,
  ScoreLabGlassSection,
  MatchingBentoSection,
  PricingSignalSection,
  FaqAndPreFooterSection,
} from '@/features/landing/sections/SignalSections';
import { LandingMotionChoreographer } from '@/features/landing/sections/LandingMotionChoreographer';
import { DEFAULT_PLANS } from '@/lib/constants';
import { PlatformStats } from '@/lib/stats';

export interface LandingClientProps {
  stats?: PlatformStats;
}

export default function LandingPage(_props: LandingClientProps = {}) {
  const [previewPlanSlug, setPreviewPlanSlug] = useState<string | null>(null);

  const selectedPlan = previewPlanSlug
    ? DEFAULT_PLANS.find((p) => p.slug === previewPlanSlug) || null
    : null;

  return (
    <div
      data-surface="signal"
      data-density="comfortable"
      className="min-h-screen flex flex-col bg-canvas text-fg-primary"
    >
      {/* 0. Sticky Glass Navbar */}
      <PublicNavbar />

      <LandingMotionChoreographer>
        <main className="flex-1 flex flex-col">
          {/* 1. Approved Egypt Map 3D Hero (44k GPU particles, scan merge, #F4B266 fly-in, 4 light beams -> 85) */}
          <EgyptHeroSection />

          {/* 2. 4-Stage Fixed Pipeline Node Strip */}
          <PipelineStripSection />

          {/* 3. How It Works — 3 Alternating Zig-Zag Rows (5/7) with Sweep Wash */}
          <HowItWorksZigZag />

          {/* 4. Interactive Score Lab (5/7 Wide Glass Highlight Card) */}
          <ScoreLabGlassSection />

          {/* 5. Matching & Fairness — Asymmetric Bento Grid (8/4 + 4/4/4) */}
          <MatchingBentoSection />

          {/* 6. Pricing & Credit Explainer (8/4 bar + 4 Tier Glass Cards) */}
          <PricingSignalSection onSelectPlan={(slug) => setPreviewPlanSlug(slug)} />

          {/* 7. Collapsed FAQ + Pre-Footer 5/7 CTA Split */}
          <FaqAndPreFooterSection />
        </main>
      </LandingMotionChoreographer>

      <PublicFooter />

      {/* Demo Payment Flow Preview Modal (no real payments!) */}
      {selectedPlan && (
        <TransferPaymentModal
          isOpen={Boolean(selectedPlan)}
          onClose={() => setPreviewPlanSlug(null)}
          plan={{
            id: selectedPlan.slug,
            slug: selectedPlan.slug,
            name: selectedPlan.name,
            priceEgp: selectedPlan.priceEgp,
            monthlyCredits: selectedPlan.monthlyCredits,
          }}
        />
      )}
    </div>
  );
}
