'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { LandingSectionHeader } from './LandingSectionHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LockedField } from '@/components/ui/LockedField';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import {
  calculateDemoScore,
  DEMO_PRESETS,
  DemoLabInputs,
} from '@/features/landing/demoRules';
import { DEFAULT_PLANS } from '@/lib/constants';
import { localizePlanCatalog } from '@/lib/taxonomy';
import { fmtNumber, formatEGP } from '@/lib/format';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Coins,
  Compass,
  Filter,
  GitMerge,
  Layers,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

export interface SignalSectionProps {
  staticMode?: boolean;
  onSelectPlan?: (planSlug: string) => void;
}

/* ───────────────────── 2. Pipeline Strip (4 fixed stages) ───────────────────── */
export function PipelineStripSection() {
  const locale = useLocale();
  const isAr = locale !== 'en';

  const steps = isAr
    ? [
        { icon: Layers, title: 'جمع السجلات', desc: 'مصادر متعددة في مصر' },
        { icon: GitMerge, title: 'دمج المكرر', desc: 'كيان واحد موحّد' },
        { icon: Compass, title: 'تقييم مزدوج', desc: 'الفرصة غير الجودة' },
        { icon: Filter, title: 'مطابقة دقيقة', desc: 'تخصصك ومدينتك' },
      ]
    : [
        { icon: Layers, title: 'Collect', desc: 'Multiple Egypt sources' },
        { icon: GitMerge, title: 'Deduplicate', desc: 'One canonical record' },
        { icon: Compass, title: 'Dual score', desc: 'Need vs data freshness' },
        { icon: Filter, title: 'Match', desc: 'Your city and niche' },
      ];

  return (
    <section id="pipeline-strip" className="border-b border-line py-16 lg:py-20 bg-canvas">
      <div className="container-1200">
        <p className="type-small text-fg-muted mb-8 text-start">
          {isAr ? 'رحلة كل سجل قبل ما يوصلك' : 'Every record passes 4 fixed stages'}
        </p>

        <div className="relative">
          {/* Animated connecting progress hairline */}
          <div aria-hidden="true" className="hidden lg:block h-px bg-line mb-6 relative overflow-hidden">
            <div data-motion="pipeline-beam" className="score-bar-fill h-full w-full bg-brand" />
          </div>

          <div data-motion="stagger-group" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  data-motion="stagger-item"
                  className="glass-card rounded-lg p-6 flex items-center gap-4 relative"
                >
                <div className="h-12 w-12 rounded-lg bg-brand-soft border border-line-strong text-fg-brand flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="ltr-iso type-small text-fg-muted tabular-nums">
                      0{i + 1}
                    </span>
                    <h3 className="type-small font-semibold text-fg-primary">
                      {step.title}
                    </h3>
                  </div>
                  <p className="type-small text-fg-secondary">{step.desc}</p>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── 3. How It Works Zig-Zag (5/7 alternating) ───────────────────── */
export function HowItWorksZigZag() {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');

  const scoreSegments = [
    { id: 'web', label: isAr ? 'لا يوجد موقع إلكتروني' : 'No website', value: 45, tone: 'hot' as const },
    { id: 'rev', label: isAr ? '120 تقييماً على جوجل' : '120 Google reviews', value: 21, tone: 'brand' as const },
    { id: 'br', label: isAr ? '3 فروع نشطة' : '3 active branches', value: 14, tone: 'brand-deep' as const },
    { id: 'cat', label: isAr ? 'تطابق القطاع والنطاق' : 'Sector & city match', value: 5, tone: 'brand-light' as const },
  ];

  return (
    <section id="how-it-works" className="relative landing-section border-b border-line overflow-hidden bg-canvas">
      <div aria-hidden="true" className="wash-sweep pointer-events-none absolute inset-0" />

      <div className="relative container-1200">
        <LandingSectionHeader
          label={isAr ? 'كيف يعمل' : 'How it works'}
          title={isAr ? 'من بيانات مبعثرة لفرصة واضحة.' : 'From scattered data to one clear lead.'}
          description={
            isAr
              ? 'قواعد ثابتة ومعلنة قبل أي خصم، بدون تخمين أو ذكاء اصطناعي.'
              : 'Deterministic rules explained before any spend. Zero guesswork, zero AI.'
          }
        />

        <div className="space-y-16">
          {/* Row 01 — Merge (Text 5 / Visual 7) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4 text-start">
              <span className="ltr-iso type-small text-fg-brand font-semibold tabular-nums">01</span>
              <h3 className="type-h3 text-fg-primary">
                {isAr ? 'دمج المكرر تلقائياً' : 'Deduplicate before listing'}
              </h3>
              <p className="type-body text-fg-secondary max-w-md">
                {isAr
                  ? 'سجلّان لنفس العيادة من مصدرين مختلفين بيندمجوا في فرصة واحدة موحّدة.'
                  : 'Two matching records for the same clinic merge into one clean entity.'}
              </p>
            </div>

            <div data-motion="merge-wrap" className="lg:col-span-7 glass-card rounded-lg p-5 sm:p-8 space-y-5 sm:space-y-6">
              <div className="flex items-center justify-between">
                <span className="type-small text-fg-muted">
                  {tLanding('illustrativeExample')}
                </span>
                <Badge variant="brand" size="sm">
                  {isAr ? 'تطابق الهاتف والاسم' : 'Phone + Name Match'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div data-motion="merge-a" className="rounded-md border border-line bg-subtle p-4 space-y-1">
                  <span className="type-small text-fg-muted">{isAr ? 'المصدر أ' : 'Source A'}</span>
                  <p className="type-small font-medium text-fg-primary">
                    {isAr ? 'معامل الدلتا الطبية' : 'Delta Medical Labs'}
                  </p>
                  <span className="ltr-iso type-small text-fg-secondary tabular-nums">+20 100 987 6543</span>
                </div>
                <div data-motion="merge-b" className="rounded-md border border-line bg-subtle p-4 space-y-1">
                  <span className="type-small text-fg-muted">{isAr ? 'المصدر ب' : 'Source B'}</span>
                  <p className="type-small font-medium text-fg-primary">
                    {isAr ? 'دلتا للتحاليل — عباس العقاد' : 'Delta Labs — Nasr City'}
                  </p>
                  <span className="ltr-iso type-small text-fg-secondary tabular-nums">+20 100 987 6543</span>
                </div>
              </div>

              <div data-motion="merge-result" className="rounded-md border border-line-strong bg-brand-soft p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <GitMerge className="h-5 w-5 text-fg-brand shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="type-small font-semibold text-fg-primary">
                      {isAr ? 'سجل واحد موحّد: معامل الدلتا الطبية' : 'Canonical record: Delta Medical Labs'}
                    </p>
                    <span className="type-small text-fg-secondary">
                      {isAr ? 'بدون بيع مزدوج لنفس النشاط' : 'No duplicate listings sold'}
                    </span>
                  </div>
                </div>
                <Check className="h-5 w-5 text-fg-brand shrink-0" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Row 02 — Score Ring (Visual 7 / Text 5) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div data-motion="score-bars" className="lg:col-span-7 lg:order-1 order-2 glass-card rounded-lg p-5 sm:p-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              <ScoreRing
                score={85}
                segments={scoreSegments}
                size={180}
                strokeWidth={13}
                tierLabel={isAr ? 'ساخنة' : 'Hot'}
                caption={isAr ? 'فرصة البيع' : 'Opportunity'}
                isHot
              />

              <div className="flex-1 w-full space-y-4">
                {scoreSegments.map((seg) => (
                  <div key={seg.id} className="space-y-1.5">
                    <div className="flex items-center justify-between type-small">
                      <span className="text-fg-secondary">{seg.label}</span>
                      <span className={`ltr-iso font-medium tabular-nums ${seg.tone === 'hot' ? 'text-hot' : 'text-fg-brand'}`}>
                        +{seg.value}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-sm bg-subtle overflow-hidden">
                      <div
                        className={`score-bar-fill h-full rounded-sm ${seg.tone === 'hot' ? 'bg-hot' : 'bg-brand'}`}
                        style={{ width: `${Math.min(100, (seg.value / 45) * 100)}%` }} /* design-allow: score-bar */
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 lg:order-2 order-1 space-y-4 text-start">
              <span className="ltr-iso type-small text-fg-brand font-semibold tabular-nums">02</span>
              <h3 className="type-h3 text-fg-primary">
                {isAr ? 'درجتان منفصلتان' : 'Two separate scores'}
              </h3>
              <p className="type-body text-fg-secondary max-w-md">
                {isAr
                  ? 'مدى حاجة النشاط لموقع إلكتروني مفصول تماماً عن حداثة بيانات الاتصال.'
                  : 'How strongly a business needs a site is separate from data freshness.'}
              </p>
            </div>
          </div>

          {/* Row 03 — Inspect Before Unlocking (Text 5 / Visual 7) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4 text-start">
              <span className="ltr-iso type-small text-fg-brand font-semibold tabular-nums">03</span>
              <h3 className="type-h3 text-fg-primary">
                {isAr ? 'تفاصيل كاملة قبل الصرف' : 'Inspect before spending'}
              </h3>
              <p className="type-body text-fg-secondary max-w-md">
                {isAr
                  ? 'بتشوف كل أسباب التأهيل مجاناً، وبعدها تفتح الهاتف وتتابع الصفقة من مسار واحد.'
                  : 'Review every rule reason for free, then unlock the phone and track the deal.'}
              </p>
            </div>

            <div data-motion="stagger-group" className="lg:col-span-7 glass-card rounded-lg p-5 sm:p-8 space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
                <span className="type-small font-medium text-fg-primary">
                  {isAr ? 'مسار متابعة الصفقة' : 'Deal pipeline snapshot'}
                </span>
                <LockedField type="phone" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
                {(isAr
                  ? [
                      { label: 'مُقتنص', active: false },
                      { label: 'تم التواصل', active: false },
                      { label: 'اجتماع محدد', active: true },
                    ]
                  : [
                      { label: 'Claimed', active: false },
                      { label: 'Contacted', active: false },
                      { label: 'Meeting set', active: true },
                    ]
                ).map((st, idx) => (
                  <div
                    key={st.label}
                    data-motion="stagger-item"
                    className={`rounded-md border p-3.5 sm:p-4 flex sm:flex-col items-center justify-between sm:justify-center sm:text-center gap-1 ${
                      st.active
                        ? 'border-line-strong bg-brand-soft text-fg-primary'
                        : 'border-line bg-subtle text-fg-secondary'
                    }`}
                  >
                    <span className="ltr-iso type-small text-fg-muted block tabular-nums">0{idx + 1}</span>
                    <span className="type-small font-semibold block">{st.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── 4. Interactive Score Lab (5/7 inside wide glass card) ───────────────────── */
export function ScoreLabGlassSection({ staticMode = false }: SignalSectionProps) {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');

  const [inputs, setInputs] = useState<DemoLabInputs>(DEMO_PRESETS.dental);
  const [activeSeg, setActiveSeg] = useState<string | null>(null);

  const result = useMemo(
    () => calculateDemoScore(inputs, (key) => tLanding(key)),
    [inputs, tLanding]
  );

  const segments = useMemo(
    () =>
      result.breakdown.map((item, i) => ({
        id: `seg-${i}`,
        label: item.name,
        value: item.score,
        tone: (i === 0 && result.opportunityScore >= 75
          ? 'hot'
          : i === 1
          ? 'brand'
          : i === 2
          ? 'brand-deep'
          : 'brand-light') as 'hot' | 'brand' | 'brand-deep' | 'brand-light',
      })),
    [result]
  );

  return (
    <section id="score-lab" className="relative landing-section border-b border-line bg-canvas overflow-hidden">
      <div className="container-1200">
        <LandingSectionHeader
          label={isAr ? 'المختبر التفاعلي' : 'Score Lab'}
          title={isAr ? 'نفس المدخلات، نفس النتيجة دائماً.' : 'Same inputs, same score every time.'}
          description={
            isAr
              ? 'غيّر مواصفات النشاط وشوف الدرجة والأوزان بتتحسب قدّامك فوراً.'
              : 'Adjust business signals and watch every rule weight update live.'
          }
        />

        <div data-motion="lab-showcase" className="glass-card-highlight rounded-lg p-5 sm:p-8">
          {/* Presets */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-line">
            <div className="flex flex-wrap items-center gap-2">
              {(['dental', 'restaurant', 'training'] as const).map((presetKey) => {
                const label =
                  presetKey === 'dental'
                    ? tLanding('scoreLabPresetDental')
                    : presetKey === 'restaurant'
                    ? tLanding('scoreLabPresetRestaurant')
                    : tLanding('scoreLabPresetTraining');
                const active = inputs.preset === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    aria-pressed={active}
                    disabled={staticMode}
                    onClick={() => setInputs(DEMO_PRESETS[presetKey])}
                    className={`rounded-sm px-4 py-2 type-small font-medium border transition-colors ${
                      active
                        ? 'bg-brand text-fg-on-brand border-brand font-semibold'
                        : 'bg-subtle text-fg-secondary border-line hover:text-fg-primary'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="type-small text-fg-muted">{tLanding('illustrativeExample')}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Controls (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Website toggle */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label htmlFor="lab-v2-web" className="type-small font-semibold text-fg-primary block">
                    {tLanding('scoreLabSwitchWebsite')}
                  </label>
                  <span className="type-small text-fg-secondary">
                    {inputs.hasWebsite ? tLanding('scoreLabWebsiteYes') : tLanding('scoreLabWebsiteNo')}
                  </span>
                </div>
                <button
                  id="lab-v2-web"
                  type="button"
                  role="switch"
                  aria-checked={inputs.hasWebsite}
                  aria-label={tLanding('scoreLabSwitchWebsite')}
                  disabled={staticMode}
                  onClick={() =>
                    setInputs((prev) => ({ ...prev, hasWebsite: !prev.hasWebsite, preset: undefined }))
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
                    inputs.hasWebsite ? 'bg-brand border-brand' : 'bg-subtle border-line-strong'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-canvas transform transition-transform mt-0.5 ms-0.5 ${
                      inputs.hasWebsite ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Reviews stepper */}
              <div className="flex items-center justify-between gap-4 pt-5 border-t border-line">
                <span className="type-small font-semibold text-fg-primary">{tLanding('scoreLabReviews')}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={staticMode}
                    aria-label={tLanding('scoreLabDecreaseReviews')}
                    onClick={() => setInputs((p) => ({ ...p, reviewsCount: Math.max(0, p.reviewsCount - 10), preset: undefined }))}
                    className="h-9 w-9 rounded-lg border border-line-strong bg-subtle flex items-center justify-center hover:border-brand text-fg-primary"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="ltr-iso w-12 text-center font-bold text-fg-primary tabular-nums">
                    {fmtNumber(inputs.reviewsCount, locale)}
                  </span>
                  <button
                    type="button"
                    disabled={staticMode}
                    aria-label={tLanding('scoreLabIncreaseReviews')}
                    onClick={() => setInputs((p) => ({ ...p, reviewsCount: p.reviewsCount + 10, preset: undefined }))}
                    className="h-9 w-9 rounded-lg border border-line-strong bg-subtle flex items-center justify-center hover:border-brand text-fg-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Branches stepper */}
              <div className="flex items-center justify-between gap-4 pt-5 border-t border-line">
                <span className="type-small font-semibold text-fg-primary">{tLanding('scoreLabBranches')}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={staticMode}
                    aria-label={tLanding('scoreLabDecreaseBranches')}
                    onClick={() => setInputs((p) => ({ ...p, branchesCount: Math.max(1, p.branchesCount - 1), preset: undefined }))}
                    className="h-9 w-9 rounded-lg border border-line-strong bg-subtle flex items-center justify-center hover:border-brand text-fg-primary"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="ltr-iso w-12 text-center font-bold text-fg-primary tabular-nums">
                    {fmtNumber(inputs.branchesCount, locale)}
                  </span>
                  <button
                    type="button"
                    disabled={staticMode}
                    aria-label={tLanding('scoreLabIncreaseBranches')}
                    onClick={() => setInputs((p) => ({ ...p, branchesCount: p.branchesCount + 1, preset: undefined }))}
                    className="h-9 w-9 rounded-lg border border-line-strong bg-subtle flex items-center justify-center hover:border-brand text-fg-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Freshness slider */}
              <div className="pt-5 border-t border-line space-y-2">
                <div className="flex items-center justify-between type-small">
                  <label htmlFor="lab-v2-days" className="font-semibold text-fg-primary">
                    {tLanding('scoreLabVerification')}
                  </label>
                  <span className="ltr-iso font-bold text-fg-brand tabular-nums">
                    {fmtNumber(inputs.daysSinceVerification, locale)} {tLanding('scoreLabDays')}
                  </span>
                </div>
                <input
                  id="lab-v2-days"
                  type="range"
                  min={1}
                  max={120}
                  disabled={staticMode}
                  value={inputs.daysSinceVerification}
                  aria-label={tLanding('scoreLabVerification')}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      daysSinceVerification: Number(e.target.value),
                      preset: undefined,
                    }))
                  }
                  className="w-full accent-brand cursor-pointer"
                />
              </div>
            </div>

            {/* Live ScoreRing + Breakdown (7 cols) */}
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-8" aria-live="polite">
              <ScoreRing
                score={result.opportunityScore}
                segments={segments}
                activeSegmentId={activeSeg}
                onSegmentHover={setActiveSeg}
                size={210}
                strokeWidth={14}
                tierLabel={
                  result.opportunityTier === 'HOT' || result.opportunityTier === 'PREMIUM'
                    ? isAr
                      ? 'ساخنة'
                      : 'Hot'
                    : result.opportunityTier === 'WARM'
                    ? isAr
                      ? 'دافئة'
                      : 'Warm'
                    : isAr
                    ? 'باردة'
                    : 'Cold'
                }
                caption={isAr ? `جودة البيانات ${result.qualityScore}` : `Quality ${result.qualityScore}`}
                isHot={result.opportunityScore >= 75}
              />

              <div className="flex-1 w-full space-y-2.5">
                {segments.map((seg) => (
                  <div
                    key={seg.id}
                    onMouseEnter={() => setActiveSeg(seg.id)}
                    onMouseLeave={() => setActiveSeg(null)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors type-small ${
                      activeSeg === seg.id
                        ? 'border-line-strong bg-subtle'
                        : 'border-line bg-surface'
                    }`}
                  >
                    <span className="text-fg-secondary">{seg.label}</span>
                    <span
                      className={`ltr-iso font-bold tabular-nums ${
                        seg.tone === 'hot' ? 'text-hot' : 'text-fg-brand'
                      }`}
                    >
                      +{seg.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── 5. Asymmetric Bento Grid (8/4 + 4/4/4) ───────────────────── */
export function MatchingBentoSection() {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');

  return (
    <section className="relative landing-section border-b border-line bg-canvas overflow-hidden">
      <div aria-hidden="true" className="wash-bento pointer-events-none absolute inset-0" />

      <div className="relative container-1200">
        <LandingSectionHeader
          label={isAr ? 'المطابقة والشفافية' : 'Matching & fairness'}
          title={isAr ? 'الفرصة المناسبة لك بس.' : 'Only leads that fit your work.'}
          description={
            isAr
              ? 'بنصفّي غير المؤهل ونوضّح تكلفة الفتح قبل أي خصم.'
              : 'Ineligible records drop out, and credit costs stay explicit.'
          }
        />

        <div data-motion="stagger-group" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card 1 (8 cols): Miniature Filter + 3 Matching Results */}
          <div data-motion="stagger-item" className="lg:col-span-8 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-pill rounded-sm px-3 py-1 type-small text-fg-primary">
                  {isAr ? 'القاهرة' : 'Cairo'}
                </span>
                <span className="glass-pill rounded-sm px-3 py-1 type-small text-fg-primary">
                  {isAr ? 'عيادات أسنان' : 'Dental'}
                </span>
                <span className="glass-pill rounded-sm px-3 py-1 type-small text-fg-secondary">
                  {tLanding('illustrativeExample')}
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  { name: isAr ? 'عيادة النور للأسنان' : 'Al Nour Dental Clinic', pct: '94%', ok: true },
                  { name: isAr ? 'معمل دلتا للتحاليل' : 'Delta Medical Labs', pct: '86%', ok: true },
                  { name: isAr ? 'مصنع الإسكندرية' : 'Alexandria Factory', pct: '—', ok: false },
                ].map((row) => (
                  <div
                    key={row.name}
                    className={`rounded-md border px-4 py-3 flex items-center justify-between gap-3 ${
                      row.ok
                        ? 'border-line-strong bg-subtle'
                        : 'border-line bg-canvas opacity-55'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {row.ok ? (
                        <Check className="h-4 w-4 text-fg-brand shrink-0" aria-hidden="true" />
                      ) : (
                        <X className="h-4 w-4 text-danger-text shrink-0" aria-hidden="true" />
                      )}
                      <span className="type-small font-medium text-fg-primary truncate" title={row.name}>
                        {row.name}
                      </span>
                    </div>
                    <span className={`ltr-iso type-small font-bold tabular-nums shrink-0 ${row.ok ? 'text-fg-brand' : 'text-fg-muted'}`}>
                      {row.pct}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="type-h3 text-fg-primary">
                {isAr ? 'مطابقة مع تخصصك ومدينتك' : 'Matched to your city and niche'}
              </h3>
              <p className="type-small text-fg-secondary mt-1">
                {isAr ? 'الأنشطة خارج نطاقك لا تظهر لك أصلاً.' : 'Out-of-scope leads never clutter your feed.'}
              </p>
            </div>
          </div>

          {/* Card 2 (4 cols): Shared vs Exclusive Visual */}
          <div data-motion="stagger-item" className="lg:col-span-4 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="rounded-md border border-line bg-subtle p-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 type-small text-fg-primary font-medium">
                  <Users className="h-4 w-4 text-fg-brand" aria-hidden="true" />
                  {isAr ? 'مشترك (حتى 3)' : 'Shared (max 3)'}
                </span>
                <span className="ltr-iso font-medium text-fg-brand tabular-nums">5</span>
              </div>
              <div className="rounded-md border border-hot-border bg-hot-soft p-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 type-small text-fg-primary font-medium">
                  <Lock className="h-4 w-4 text-hot" aria-hidden="true" />
                  {isAr ? 'حصري (1 فقط)' : 'Exclusive (solo)'}
                </span>
                <span className="ltr-iso font-medium text-hot tabular-nums">25</span>
              </div>
            </div>
            <div>
              <h3 className="type-h3 text-fg-primary">{isAr ? 'مشترك أو حصري' : 'Shared or exclusive'}</h3>
              <p className="type-small text-fg-secondary mt-1">
                {isAr ? 'الحصري يُغلق نهائياً بعد شراء واحد.' : 'Exclusive leads lock immediately after one unlock.'}
              </p>
            </div>
          </div>

          {/* Card 3 (4 cols): Freshness Gate */}
          <div data-motion="stagger-item" className="lg:col-span-4 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between type-small">
                <span className="text-fg-primary font-medium">{isAr ? 'حديث (3 أيام)' : 'Fresh (3d)'}</span>
                <Badge variant="brand" size="sm">{isAr ? 'متاح' : 'Active'}</Badge>
              </div>
              <div className="h-1.5 rounded-sm bg-subtle overflow-hidden">
                <div className="h-full w-4/5 rounded-sm bg-brand" />
              </div>
              <div className="flex items-center justify-between type-small pt-2 opacity-60">
                <span className="text-fg-secondary">{isAr ? 'قديم (+90 يوماً)' : 'Stale (90d+)'}</span>
                <Badge variant="outline" size="sm">{isAr ? 'متوقف' : 'Paused'}</Badge>
              </div>
            </div>
            <div>
              <h3 className="type-h3 text-fg-primary">{isAr ? 'بيانات حديثة فقط' : 'Fresh records only'}</h3>
              <p className="type-small text-fg-secondary mt-1">
                {isAr ? 'السجل القديم بيتوقف عن البيع تلقائياً.' : 'Stale records pause automatically.'}
              </p>
            </div>
          </div>

          {/* Card 4 (4 cols): Field Visit Discount */}
          <div data-motion="stagger-item" className="lg:col-span-4 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="rounded-md border border-line bg-subtle p-4 flex items-center justify-between gap-3">
              <LockedField type="phone" />
              <div className="inline-flex items-center gap-1.5 text-fg-brand font-medium type-small shrink-0">
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span className="ltr-iso tabular-nums">{isAr ? '1 نقطة' : '1 credit'}</span>
              </div>
            </div>
            <div>
              <h3 className="type-h3 text-fg-primary">{isAr ? 'زيارة ميدانية' : 'Field visit leads'}</h3>
              <p className="type-small text-fg-secondary mt-1">
                {isAr ? 'نقطة واحدة للأنشطة بدون رقم هاتف.' : '1 credit when no phone number is listed.'}
              </p>
            </div>
          </div>

          {/* Card 5 (4 cols): Manual Dispute Review */}
          <div data-motion="stagger-item" className="lg:col-span-4 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-center gap-3 rounded-md border border-line bg-subtle p-4">
              <RotateCcw className="h-5 w-5 text-fg-brand shrink-0 rtl:-scale-x-100" aria-hidden="true" />
              <div className="type-small">
                <p className="font-semibold text-fg-primary">{isAr ? 'قيد المراجعة اليدوية' : 'Pending manual review'}</p>
                <span className="text-fg-secondary">{isAr ? 'هدف المراجعة: 24 ساعة' : 'Target review: 24h'}</span>
              </div>
            </div>
            <div>
              <h3 className="type-h3 text-fg-primary">{isAr ? 'رد النقاط بالمراجعة' : 'Manual dispute review'}</h3>
              <p className="type-small text-fg-secondary mt-1">
                {isAr ? 'تُرد النقاط بعد تأكيد عدم صحة الرقم.' : 'Credits refund once invalid data is confirmed.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── 6. Pricing Signal Section ───────────────────── */
export function PricingSignalSection({ onSelectPlan }: SignalSectionProps) {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tPlans = useTranslations('plans');
  const tCommon = useTranslations('common');

  return (
    <section id="pricing" className="relative landing-section border-b border-line bg-canvas overflow-hidden">
      <div aria-hidden="true" className="wash-pricing pointer-events-none absolute inset-0" />

      <div className="relative container-1200 space-y-6">
        <LandingSectionHeader
          label={isAr ? 'الباقات' : 'Pricing'}
          title={isAr ? 'أسعار توضيحية بنظام نقاط واضح.' : 'Clear credits, demo pricing.'}
          description={tCommon('demoBanner')}
        />

        {/* Credit explainer bar (8/4) */}
        <div className="glass-card rounded-lg p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-4 type-small font-medium text-fg-primary">
            {isAr ? 'النقطة بتفتحلك إيه؟' : 'What does a credit unlock?'}
          </div>
          <div className="lg:col-span-8 flex flex-wrap items-center gap-3 lg:justify-end">
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-sm px-4 py-1.5 type-small text-fg-primary">
              <strong className="ltr-iso tabular-nums text-fg-brand">1</strong>
              <span>{isAr ? 'زيارة ميدانية' : 'Field visit'}</span>
            </span>
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-sm px-4 py-1.5 type-small text-fg-primary">
              <strong className="ltr-iso tabular-nums text-fg-brand">5</strong>
              <span>{isAr ? 'فرصة مشتركة' : 'Shared lead'}</span>
            </span>
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-sm px-4 py-1.5 type-small text-fg-primary">
              <strong className="ltr-iso tabular-nums text-hot">25</strong>
              <span>{isAr ? 'فرصة حصرية' : 'Exclusive lead'}</span>
            </span>
          </div>
        </div>

        {/* 4 Tier Cards */}
        <div data-motion="stagger-group" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {DEFAULT_PLANS.map((plan) => {
            const isPro = plan.slug === 'pro';
            const localized = localizePlanCatalog(plan, tPlans);
            const bullets = localized.features.slice(0, 3);

            return (
              <div
                key={plan.slug}
                data-motion="stagger-item"
                className={`rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-6 ${
                  isPro ? 'glass-card-highlight' : 'glass-card'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-col items-start gap-2 min-h-[3.5rem]">
                    {isPro && (
                      <Badge variant="brand" size="sm">
                        {isAr ? 'الأكثر اختياراً' : 'Popular'}
                      </Badge>
                    )}
                    <h3 className="type-h3 text-fg-primary whitespace-nowrap">{localized.name}</h3>
                  </div>

                  <div className="flex items-baseline gap-2 justify-start">
                    <span className="ltr-iso type-h2 font-bold tabular-nums text-fg-primary leading-none">
                      {fmtNumber(plan.monthlyCredits, locale)}
                    </span>
                    <span className="type-small text-fg-secondary">
                      {isAr ? 'نقطة' : 'credits'}
                    </span>
                  </div>

                  <p className="type-body font-semibold text-fg-brand ltr-iso text-start tabular-nums">
                    {formatEGP(plan.priceEgp, locale)}
                  </p>

                  <ul className="space-y-2.5 pt-4 border-t border-line">
                    {bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 type-small text-fg-secondary">
                        <Check className="h-4 w-4 text-fg-brand shrink-0 mt-1" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {onSelectPlan ? (
                  <Button
                    variant={isPro ? 'primary' : 'secondary'}
                    size="md"
                    fullWidth
                    onClick={() => onSelectPlan(plan.slug)}
                  >
                    {plan.priceEgp === 0
                      ? isAr
                        ? 'ابدأ مجاناً'
                        : 'Start free'
                      : isAr
                      ? 'معاينة الباقة'
                      : 'Preview plan'}
                  </Button>
                ) : (
                  <Link href="/pricing" className="w-full">
                    <Button variant={isPro ? 'primary' : 'secondary'} size="md" fullWidth>
                      {isAr ? 'عرض التفاصيل' : 'View details'}
                    </Button>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────── 7. FAQ (collapsed) + Pre-Footer 5/7 Split ───────────────────── */
export function FaqAndPreFooterSection() {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');
  const tCommon = useTranslations('common');

  const faqs = [
    { q: tLanding('faqQ1'), a: tLanding('faqA1') },
    { q: tLanding('faqQ2'), a: tLanding('faqA2') },
    { q: tLanding('faqQ3'), a: tLanding('faqA3') },
    { q: tLanding('faqQ4'), a: tLanding('faqA4') },
    { q: tLanding('faqQ9'), a: tLanding('faqA9') },
  ];

  return (
    <>
      <section id="faq" className="landing-section border-b border-line bg-canvas">
        <div className="container-1200">
          <LandingSectionHeader
            label={isAr ? 'الأسئلة الشائعة' : 'FAQ'}
            title={isAr ? 'إجابات مباشرة قبل ما تبدأ.' : 'Direct answers before you start.'}
            description={
              isAr
                ? 'كل سياسة مكتوبة بما ينفّذه الكود فعلاً، بدون وعود مخفية.'
                : 'Every answer reflects what the code actually does.'
            }
          />

          <div data-motion="stagger-group" className="max-w-3xl space-y-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                data-motion="stagger-item"
                className="group glass-card rounded-lg px-6 py-5"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 list-none type-body font-semibold text-fg-primary focus-visible:outline-none">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-fg-muted transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-4 pt-4 border-t border-line type-small text-fg-secondary">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-Footer 5/7 Bento Split (Relay Rhythm in Signal Teal) */}
      <section className="py-16 lg:py-24 bg-canvas">
        <div className="container-1200">
          <div data-motion="stagger-group" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div data-motion="stagger-item" className="lg:col-span-5 glass-card rounded-lg p-5 sm:p-8 flex flex-col justify-between gap-8">
              <div className="flex items-center gap-2.5">
                <BrandWordmark size="lg" href="/" />
                <Badge variant="outline" size="sm">
                  {tCommon('demoBadge')}
                </Badge>
              </div>
              <p className="type-small text-fg-secondary max-w-sm">
                {tCommon('demoBanner')}
              </p>
              <div className="flex items-center gap-2 type-small text-fg-muted">
                <ShieldCheck className="h-4 w-4 text-fg-brand shrink-0" aria-hidden="true" />
                <span>{isAr ? 'قواعد ثابتة. بدون ذكاء اصطناعي.' : 'Fixed rules. Zero AI.'}</span>
              </div>
            </div>

            <div data-motion="stagger-item" className="lg:col-span-7 cta-solid-card rounded-lg p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-3 text-start">
                <span className="type-small font-medium text-fg-on-brand opacity-80 block">
                  {isAr ? 'جاهز للتجربة؟' : 'Ready to explore?'}
                </span>
                <h2 className="type-h2 text-fg-on-brand max-w-xl">
                  {isAr ? 'جرّب تصفّح الفرص الآن.' : 'Explore qualified leads now.'}
                </h2>
                <p className="type-body text-fg-on-brand opacity-85 max-w-lg">
                  {isAr
                    ? 'حساب تجريبي بدون بطاقة بنكية وبدون تجديد تلقائي.'
                    : 'Demo account, no credit card, no auto-renewal.'}
                </p>
              </div>
              <div>
                <Link href="/register">
                  <button
                    type="button"
                    className="inline-flex h-12 items-center gap-2 rounded-md bg-canvas px-7 type-small font-medium text-fg-primary hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-canvas"
                  >
                    <span>{tLanding('heroCtaPrimary')}</span>
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
