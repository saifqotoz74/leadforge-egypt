import React from 'react';
import type { Metadata } from 'next';
import { LabHeroExperience } from '@/features/lab/egypt-map/LabHeroExperience';

export const metadata: Metadata = {
  title: 'خريطة الفرص — Lab Hero',
  robots: { index: false, follow: false },
};

export default function LabHeroPage() {
  return <LabHeroExperience />;
}
