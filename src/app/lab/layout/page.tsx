import React from 'react';
import type { Metadata } from 'next';
import { PublicNavbar, PublicFooter } from '@/components/domain';
import { EgyptHeroSection } from '@/features/landing/sections/EgyptHeroSection';
import {
  PipelineStripSection,
  HowItWorksZigZag,
  ScoreLabGlassSection,
  MatchingBentoSection,
  PricingSignalSection,
  FaqAndPreFooterSection,
} from '@/features/landing/sections/SignalSections';

export const metadata: Metadata = {
  title: 'Layout System — Lab',
  robots: { index: false, follow: false },
};

/** Static zero-animation preview of the full Relay-calibrated landing layout */
export default function LabLayoutPage() {
  return (
    <div
      data-surface="signal"
      data-density="comfortable"
      className="min-h-screen flex flex-col bg-canvas text-fg-primary"
    >
      <PublicNavbar />
      <main className="flex-1 flex flex-col">
        <EgyptHeroSection staticMode />
        <PipelineStripSection />
        <HowItWorksZigZag />
        <ScoreLabGlassSection staticMode />
        <MatchingBentoSection />
        <PricingSignalSection />
        <FaqAndPreFooterSection />
      </main>
      <PublicFooter />
    </div>
  );
}
