'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ScoreRing, ScoreRingSegment } from '@/components/ui/ScoreRing';
import { EgyptMapFallback } from '@/features/lab/egypt-map/EgyptMapFallback';
import { ArrowRight, RotateCcw, Compass, Coins, ChevronDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const LazyEgyptScene = dynamic(() => import('@/features/lab/egypt-map/EgyptScene'), {
  ssr: false,
  loading: () => null,
});

const REASONS: Array<{
  id: string;
  labelAr: string;
  labelEn: string;
  value: number;
  tone: ScoreRingSegment['tone'];
  threshold: number;
}> = [
  { id: 'website', labelAr: 'لا يوجد موقع إلكتروني', labelEn: 'No website', value: 45, tone: 'hot', threshold: 0.72 },
  { id: 'reviews', labelAr: '120 تقييماً على جوجل', labelEn: '120 Google reviews', value: 21, tone: 'brand', threshold: 0.78 },
  { id: 'branches', labelAr: '3 فروع نشطة', labelEn: '3 active branches', value: 14, tone: 'brand-deep', threshold: 0.84 },
  { id: 'match', labelAr: 'تطابق القطاع والنطاق', labelEn: 'Sector & city match', value: 5, tone: 'brand-light', threshold: 0.90 },
];

const STAGES = [
  { id: 'map', labelAr: 'خريطة مصر', labelEn: 'Egypt Map', at: 0.06 },
  { id: 'scan', labelAr: 'مسح ودمج', labelEn: 'Scan & Merge', at: 0.34 },
  { id: 'focus', labelAr: 'فرصة ساخنة', labelEn: 'Hot Signal', at: 0.60 },
  { id: 'score', labelAr: 'تقييم 85', labelEn: 'Score 85', at: 0.95 },
];

function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export interface EgyptHeroSectionProps {
  /** When true (e.g. /lab/layout), renders the clean static SVG Egypt frame with zero animation */
  staticMode?: boolean;
}

export function EgyptHeroSection({ staticMode = false }: EgyptHeroSectionProps) {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(staticMode ? 1 : 0);
  const introTweenRef = useRef<gsap.core.Tween | null>(null);
  const introCompleteRef = useRef(staticMode);

  const [uiProgress, setUiProgress] = useState(staticMode ? 1 : 0);
  const [introDone, setIntroDone] = useState(staticMode);
  const [canRender3D, setCanRender3D] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(staticMode);
  const [activeSeg, setActiveSeg] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(!staticMode);

  const startIntro = () => {
    if (staticMode) return;
    introTweenRef.current?.kill();
    introCompleteRef.current = false;
    setIntroDone(false);
    progressRef.current = 0;
    setUiProgress(0);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const proxy = { p: 0 };
    introTweenRef.current = gsap.to(proxy, {
      p: 1,
      duration: 6.0,
      ease: 'power2.inOut',
      onUpdate: () => {
        progressRef.current = proxy.p;
        setUiProgress(proxy.p);
      },
      onComplete: () => {
        introCompleteRef.current = true;
        setIntroDone(true);
      },
    });
  };

  useEffect(() => {
    if (staticMode) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    setIsMobile(window.innerWidth < 768);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);

    if (mq.matches) {
      progressRef.current = 1;
      setUiProgress(1);
      introCompleteRef.current = true;
      setIntroDone(true);
      return () => window.removeEventListener('resize', onResize);
    }

    if (detectWebGL()) {
      setCanRender3D(true);
    }

    startIntro();

    return () => {
      window.removeEventListener('resize', onResize);
      introTweenRef.current?.kill();
    };
  }, [staticMode]);

  useEffect(() => {
    if (staticMode || reducedMotion || !trackRef.current) return;

    ScrollTrigger.config({ ignoreMobileResize: true });
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.4,
      onUpdate: (self) => {
        if (self.progress > 0.01) {
          if (!introCompleteRef.current) {
            introTweenRef.current?.kill();
            introCompleteRef.current = true;
            setIntroDone(true);
          }
          progressRef.current = self.progress;
          setUiProgress(self.progress);
        } else if (introCompleteRef.current) {
          progressRef.current = 0;
          setUiProgress(0);
        }
      },
    });

    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting && !document.hidden),
      { threshold: 0.02 }
    );
    io.observe(trackRef.current);

    const onVis = () => setIsVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      st.kill();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [staticMode, reducedMotion]);

  const visibleReasons = REASONS.filter((r) => uiProgress >= r.threshold);
  const animatedScore = visibleReasons.reduce((sum, r) => sum + r.value, 0);
  const cardOpacity = staticMode ? 1 : Math.max(0, Math.min(1, (uiProgress - 0.64) / 0.12));
  const showCard = cardOpacity > 0.02;

  const activeStageIndex =
    uiProgress < 0.24 ? 0 : uiProgress < 0.48 ? 1 : uiProgress < 0.72 ? 2 : 3;

  const jumpToStage = (at: number) => {
    if (staticMode || !trackRef.current) return;
    introTweenRef.current?.kill();
    introCompleteRef.current = true;
    setIntroDone(true);
    const maxScroll = Math.max(0, trackRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * at, behavior: 'smooth' });
    progressRef.current = at;
    setUiProgress(at);
  };

  const innerContent = (
    <div className="sticky top-0 min-h-[100svh] sm:h-screen sm:min-h-[680px] w-full overflow-hidden bg-canvas">
      {/* Ambient Signal Hero Wash */}
      <div aria-hidden="true" className="wash-hero pointer-events-none absolute inset-0" />

      {/* 3D Egypt Map (or crisp static SVG Egypt fallback — zero rings behind text) */}
      <div className="absolute inset-0">
        {!staticMode && !reducedMotion && canRender3D ? (
          <LazyEgyptScene
            progressRef={progressRef}
            isMobile={isMobile}
            isActive={isVisible}
          />
        ) : (
          <EgyptMapFallback />
        )}
      </div>

      {/* Subtle vertical scrim for crystal-clear headline contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--bg-hero-scrim)' }}
      />

      {/* Foreground Grid inside 1200px container */}
      <div className="pointer-events-none relative z-20 container-1200 pt-20 sm:pt-28 pb-6 sm:pb-8 min-h-[100svh] sm:h-full flex flex-col justify-between gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Headline Column */}
          <div className="lg:col-span-7 text-start space-y-4 sm:space-y-5 pointer-events-auto">
            <h1 className="type-display text-fg-primary max-w-2xl">
              {tLanding('heroHeadline')}
            </h1>

            <p
              className="type-body text-fg-secondary max-w-xl transition-opacity duration-300"
              style={{ opacity: showCard && !staticMode ? 0.65 : 1 }} /* design-allow: subtitle-dim */
            >
              {isAr
                ? 'نجمع بيانات الأنشطة في مصر، ننقّيها، ونقيّمها بقواعد ثابتة بدون ذكاء اصطناعي.'
                : 'Business data across Egypt, cleaned and scored with fixed rules. No AI.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <Link href="/register">
                <Button
                  variant="primary"
                  size={isMobile ? 'md' : 'lg'}
                  endIcon={<ArrowRight className="h-4 w-4 rtl:-scale-x-100" />}
                >
                  {tLanding('heroCtaPrimary')}
                </Button>
              </Link>
              <a href="#score-lab">
                <Button variant="secondary" size={isMobile ? 'md' : 'lg'} className="glass-pill text-fg-primary">
                  {tLanding('heroCtaSecondary')}
                </Button>
              </a>
              {!staticMode && (
                <button
                  type="button"
                  onClick={startIntro}
                  className="glass-pill rounded-md inline-flex h-10 sm:h-12 items-center gap-1.5 px-3 type-small font-medium text-fg-primary hover:border-line-strong transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'إعادة' : 'Replay'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Emerging HOT Opportunity Card (ScoreRing fills 0 -> 85 with 4 beams) */}
          {showCard && (
            <div className="lg:col-span-5 lg:justify-self-end w-full max-w-md">
              <div
                aria-label={tLanding('illustrativeExample')}
                className="glass-card-hot pointer-events-auto rounded-lg p-4 sm:p-6 space-y-4 sm:space-y-5 transition-transform duration-300"
                style={{
                  opacity: cardOpacity,
                  transform: staticMode ? 'none' : `translateY(${(1 - cardOpacity) * 20}px)`, /* design-allow: card-reveal */
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 type-small text-fg-secondary font-medium">
                    <Compass className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                    <span>{tLanding('illustrativeExample')}</span>
                  </span>
                  <Badge variant="hot" size="sm">
                    {tLanding('heroCardTier')}
                  </Badge>
                </div>

                <div className="flex items-center justify-between gap-3 sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <h2 className="type-h3 text-fg-primary leading-snug" title={tLanding('heroCardName')}>
                      {tLanding('heroCardName')}
                    </h2>
                    <p className="type-small text-fg-secondary mt-0.5">{tLanding('heroCardMeta')}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 type-small">
                      <span className="inline-flex items-center gap-1.5 text-fg-secondary">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" aria-hidden="true" />
                        {tLanding('heroQualityStatus')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-fg-brand font-semibold">
                        <Coins className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {tLanding('heroCardPrice')}
                      </span>
                    </div>
                  </div>

                  <ScoreRing
                    score={animatedScore}
                    segments={REASONS.map((r) => ({
                      id: r.id,
                      label: isAr ? r.labelAr : r.labelEn,
                      value: uiProgress >= r.threshold ? r.value : 0,
                      tone: r.tone,
                    }))}
                    activeSegmentId={activeSeg}
                    onSegmentHover={setActiveSeg}
                    size={isMobile ? 84 : 104}
                    strokeWidth={isMobile ? 8 : 9}
                    isHot={animatedScore >= 75}
                  />
                </div>

                <div className="space-y-2 border-t border-line pt-4">
                  {REASONS.map((r) => {
                    const fired = uiProgress >= r.threshold;
                    return (
                      <div
                        key={r.id}
                        onMouseEnter={() => setActiveSeg(r.id)}
                        onMouseLeave={() => setActiveSeg(null)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border type-small transition-all duration-200 ${
                          fired
                            ? r.tone === 'hot'
                              ? 'border-hot-border bg-hot-soft text-fg-primary'
                              : 'border-line-strong bg-subtle text-fg-primary'
                            : 'border-line bg-transparent text-fg-muted opacity-40'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              fired ? (r.tone === 'hot' ? 'bg-hot' : 'bg-brand') : 'bg-line-strong'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{isAr ? r.labelAr : r.labelEn}</span>
                        </span>
                        <span
                          className={`ltr-iso font-bold tabular-nums ${
                            fired ? (r.tone === 'hot' ? 'text-hot' : 'text-fg-brand') : 'text-fg-muted'
                          }`}
                        >
                          +{r.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Stage Progress Bar */}
        <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-line pt-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-4 gap-y-2 sm:gap-5">
            {STAGES.map((st, idx) => {
              const active = idx === activeStageIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jumpToStage(st.at)}
                  className={`inline-flex items-center gap-2 type-small font-medium transition-colors ${
                    active ? 'text-fg-brand' : 'text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      active ? (idx === 2 ? 'bg-hot' : 'bg-brand') : 'bg-line-strong'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isAr ? st.labelAr : st.labelEn}</span>
                </button>
              );
            })}
          </div>

          <a
            href="#pipeline-strip"
            className="inline-flex items-center gap-2 type-small text-fg-secondary hover:text-fg-primary transition-colors"
          >
            <ChevronDown className="h-4 w-4 text-fg-brand shrink-0" aria-hidden="true" />
            <span>
              {introDone
                ? isAr
                  ? 'مرّر لاستكشاف باقي المنصة'
                  : 'Scroll to explore the platform'
                : isAr
                ? 'جاري العرض التلقائي — بعدها الـ scroll يتحكم'
                : 'Auto-playing — scroll takes over'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );

  if (staticMode) {
    return (
      <section aria-label={tLanding('heroHeadline')} className="relative border-b border-line">
        {innerContent}
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      aria-label={tLanding('heroHeadline')}
      className="relative h-[280vh] border-b border-line"
    >
      {innerContent}
    </section>
  );
}
