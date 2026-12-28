'use client';

import React, { useState } from 'react';
import {
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  LockedField,
  ThemeToggle,
  LanguageSwitcher,
  ScoreRing,
  BrandWordmark,
} from '@/components/ui';
import { OpportunityBadge } from '@/components/domain/OpportunityBadge';
import { QualityIndicator } from '@/components/domain/QualityIndicator';
import { ArrowRight, Check, Info, AlertCircle } from 'lucide-react';

const COLOR_TOKENS = [
  { name: 'bg-canvas', css: 'var(--bg-canvas)', usage: 'Primary canvas (#061312 / #F4F7F7)' },
  { name: 'bg-surface', css: 'var(--bg-surface)', usage: 'Card & nav surfaces (#0C201F / #FFFFFF)' },
  { name: 'bg-subtle', css: 'var(--bg-subtle)', usage: 'Nested containers & hovers' },
  { name: 'brand', css: 'var(--brand)', usage: 'Primary CTA & links (#62C0BE / #1D5857)' },
  { name: 'brand-hover', css: 'var(--brand-hover)', usage: 'Primary hover highlight (#CBF5F4)' },
  { name: 'brand-deep', css: 'var(--brand-deep)', usage: 'Soft structural accent (#1D5857)' },
  { name: 'accent-hot', css: 'var(--accent-hot)', usage: 'HOT tier exclusively (#F4B266)' },
  { name: 'text-primary', css: 'var(--text-primary)', usage: 'Headlines & body (#EAF6F5 / #10201F)' },
  { name: 'text-secondary', css: 'var(--text-secondary)', usage: 'Supporting text (AA/AAA)' },
  { name: 'text-muted', css: 'var(--text-muted)', usage: 'Metadata & placeholders (AA)' },
];

export default function DesignSystemV2Page() {
  const [activeSeg, setActiveSeg] = useState<string | null>(null);
  const [dir, setDir] = useState<'rtl' | 'ltr'>('rtl');

  const toggleDir = () => {
    const next = dir === 'rtl' ? 'ltr' : 'rtl';
    setDir(next);
    document.documentElement.setAttribute('dir', next);
  };

  const segments = [
    { id: 'website', label: 'لا يوجد موقع إلكتروني', value: 45, tone: 'hot' as const },
    { id: 'reviews', label: '120 تقييماً على جوجل', value: 21, tone: 'brand' as const },
    { id: 'branches', label: '3 فروع نشطة', value: 14, tone: 'brand-deep' as const },
    { id: 'match', label: 'تطابق القطاع والنطاق', value: 5, tone: 'brand-light' as const },
  ];

  return (
    <div dir={dir} className="min-h-screen bg-page text-fg-primary">
      <header className="sticky top-0 z-30 border-b border-line bg-glass backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandWordmark size="md" href="/" />
            <Badge variant="brand" size="sm">Signal v2</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={toggleDir}>
              {dir === 'rtl' ? 'LTR' : 'RTL'}
            </Button>
            <LanguageSwitcher size="sm" />
            <ThemeToggle size="sm" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-12">
        <section className="space-y-3">
          <h1 className="type-display text-fg-primary">
            نظام تصميم Leads4dev — v2
          </h1>
          <p className="text-body-lg text-fg-secondary max-w-reading">
            دليل المكونات والألوان للاتجاه الجديد «من الضوضاء للفرصة». يدعم الوضع الداكن الافتراضي والوضع الفاتح بتباين WCAG AA، واتجاه RTL / LTR بالكامل.
          </p>
        </section>

        {/* Color Tokens */}
        <section className="space-y-4">
          <h2 className="text-h2 font-semibold text-fg-primary">الألوان الدلالية (Tokens)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {COLOR_TOKENS.map((tok) => (
              <div
                key={tok.name}
                className="rounded-lg border border-line bg-surface p-3 space-y-2"
              >
                <div
                  className="h-14 w-full rounded-md border border-line"
                  style={{ background: tok.css }} /* design-allow: token-swatch */
                />
                <div className="text-label font-semibold text-fg-primary ltr-iso text-start">
                  {tok.name}
                </div>
                <p className="text-caption text-fg-secondary">{tok.usage}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-h2 font-semibold text-fg-primary">الأزرار (Buttons)</h2>
          <Card>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg" endIcon={<ArrowRight className="h-4 w-4 rtl:-scale-x-100" />}>
                إنشاء حساب
              </Button>
              <Button variant="secondary" size="lg">شوف مثال</Button>
              <Button variant="ghost" size="md">تسجيل الدخول</Button>
              <Button variant="danger" size="md">تسجيل الخروج</Button>
              <Button variant="primary" size="sm" isLoading>جاري التحميل</Button>
              <Button variant="secondary" size="sm" disabled>معطّل</Button>
            </CardContent>
          </Card>
        </section>

        {/* Badges & Status */}
        <section className="space-y-4">
          <h2 className="text-h2 font-semibold text-fg-primary">الشارات والحالات</h2>
          <Card>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Badge variant="hot">ساخنة #F4B266</Badge>
              <Badge variant="brand" icon={<Check className="h-3.5 w-3.5" />}>موثقة</Badge>
              <Badge variant="neutral">مشترك</Badge>
              <Badge variant="outline">نسخة تجريبية</Badge>
              <Badge variant="warning" icon={<Info className="h-3.5 w-3.5" />}>قيد المراجعة</Badge>
              <Badge variant="danger" icon={<AlertCircle className="h-3.5 w-3.5" />}>خطأ</Badge>
              <OpportunityBadge temperature="HOT" score={85} />
              <OpportunityBadge temperature="WARM" score={64} />
              <QualityIndicator status="FRESH" />
              <LockedField type="phone" />
            </CardContent>
          </Card>
        </section>

        {/* ScoreRing */}
        <section className="space-y-4">
          <h2 className="text-h2 font-semibold text-fg-primary">حلقة التقييم (ScoreRing SVG)</h2>
          <Card>
            <CardHeader>
              <CardTitle>تفكيك الدرجة 85 (مثال توضيحي)</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row items-center gap-8">
              <ScoreRing
                score={85}
                segments={segments}
                activeSegmentId={activeSeg}
                onSegmentHover={setActiveSeg}
                tierLabel="ساخنة"
                caption="درجة فرصة البيع"
                isHot
              />
              <div className="flex-1 w-full space-y-2">
                {segments.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onMouseEnter={() => setActiveSeg(s.id)}
                    onMouseLeave={() => setActiveSeg(null)}
                    onFocus={() => setActiveSeg(s.id)}
                    onBlur={() => setActiveSeg(null)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors text-start ${
                      activeSeg === s.id
                        ? 'border-line-strong bg-subtle'
                        : 'border-line bg-surface hover:bg-subtle'
                    }`}
                  >
                    <span className="text-body-sm text-fg-primary">{s.label}</span>
                    <span className="ltr-iso font-semibold tabular-nums text-fg-brand">
                      +{s.value}
                    </span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
