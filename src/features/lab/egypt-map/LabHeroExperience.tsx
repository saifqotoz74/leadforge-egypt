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
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { EgyptMapFallback } from './EgyptMapFallback';
import { ArrowRight, RotateCcw, Compass, Coins, ChevronDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const LazyEgyptScene = dynamic(() => import('./EgyptScene'), {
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
  { id: 'map', labelAr: 'خريطة مصر', labelEn: 'Egypt Map', at: 0.08 },
  { id: 'scan', labelAr: 'مسح ودمج', labelEn: 'Scan & Merge', at: 0.36 },
  { id: 'focus', labelAr: 'فرصة ساخنة', labelEn: 'Hot Signal', at: 0.62 },
  { id: 'score', labelAr: 'تقييم 85', labelEn: 'Score 85', at: 0.94 },
];

function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function LabHeroExperience() {
  const locale = useLocale();
  const isAr = locale !== 'en';
  const tLanding = useTranslations('landing');
  const tCommon = useTranslations('common');

  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const introTweenRef = useRef<gsap.core.Tween | null>(null);
  const introCompleteRef = useRef(false);

  const [uiProgress, setUiProgress] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [canRender3D, setCanRender3D] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeSeg, setActiveSeg] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const startIntro = () => {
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

    // Optional debug hook used only by headless review video script
    (window as unknown as { __setLabProgress?: (p: number) => void }).__setLabProgress = (val: number) => {
      introTweenRef.current?.kill();
      introCompleteRef.current = true;
      setIntroDone(true);
      const clamped = Math.max(0, Math.min(1, val));
      progressRef.current = clamped;
      setUiProgress(clamped);
    };

    // 6-second auto-playing intro on load
    startIntro();

    return () => {
      window.removeEventListener('resize', onResize);
      introTweenRef.current?.kill();
      delete (window as unknown as { __setLabProgress?: (p: number) => void }).__setLabProgress;
    };
  }, []);

  // Scroll takes over the camera seamlessly after the 6s intro (or immediately if user scrolls!)
  useEffect(() => {
    if (reducedMotion || !trackRef.current) return;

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
  }, [reducedMotion]);

  // Compute animated score & visible reasons from current progress (0.72 -> 0.96 fills 0 -> 85)
  const visibleReasons = REASONS.filter((r) => uiProgress >= r.threshold);
  const animatedScore = visibleReasons.reduce((sum, r) => sum + r.value, 0);
  const cardOpacity = Math.max(0, Math.min(1, (uiProgress - 0.64) / 0.12));
  const showCard = cardOpacity > 0.02;

  const activeStageIndex =
    uiProgress < 0.24 ? 0 : uiProgress < 0.48 ? 1 : uiProgress < 0.72 ? 2 : 3;

  const jumpToStage = (at: number) => {
    if (!trackRef.current) return;
    introTweenRef.current?.kill();
    introCompleteRef.current = true;
    setIntroDone(true);
    const maxScroll = Math.max(0, trackRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({ top: maxScroll * at, behavior: 'smooth' });
    progressRef.current = at;
    setUiProgress(at);
  };

  return (
    <div data-surface="signal" className="bg-canvas text-fg-primary">
      {/* Minimal Floating Top Navigation */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between bg-glass backdrop-blur-md border-b border-line">
        <div className="flex items-center gap-2.5">
          <BrandWordmark size="md" href="/" />
          <Badge variant="outline" size="sm">
            {tCommon('demoBadge')}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startIntro}
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-caption font-medium text-fg-secondary hover:text-fg-primary hover:border-line-strong transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? 'إعادة المشهد (6ث)' : 'Replay (6s)'}</span>
          </button>
          <LanguageSwitcher size="sm" />
          <Link href="/register" className="hidden sm:inline-flex">
            <Button variant="primary" size="sm">
              {tLanding('heroCtaPrimary')}
            </Button>
          </Link>
        </div>
      </header>

      {/* Scroll-scrubbed track (tall wrapper so scroll owns camera seamlessly after intro) */}
      <div ref={trackRef} className="relative h-[320vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-canvas">
          {/* 3D Scene (or clean SVG Egypt fallback — ZERO rings behind text!) */}
          <div className="absolute inset-0">
            {!reducedMotion && canRender3D ? (
              <LazyEgyptScene
                progressRef={progressRef}
                isMobile={isMobile}
                isActive={isVisible}
              />
            ) : (
              <EgyptMapFallback />
            )}
          </div>

          {/* Subtle top/start readability scrim so big headline is effortlessly legible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: isAr
                ? 'linear-gradient(180deg, rgba(6,19,18,0.68) 0%, rgba(6,19,18,0.08) 38%, rgba(6,19,18,0.52) 100%)'
                : 'linear-gradient(180deg, rgba(6,19,18,0.68) 0%, rgba(6,19,18,0.08) 38%, rgba(6,19,18,0.52) 100%)',
            }}
          />

          {/* Big Crisp Headline anchored high over the open sky of Egypt */}
          <div className="pointer-events-none relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 h-full flex flex-col justify-between pb-10">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="max-w-2xl text-start space-y-3 pointer-events-auto">
                <h1 className="text-display font-bold text-fg-primary leading-tight">
                  {tLanding('heroHeadline')}
                </h1>
                <p
                  className="text-body-lg text-fg-secondary max-w-xl transition-opacity duration-300"
                  style={{ opacity: showCard ? 0.85 : 1 }} /* design-allow: fade */
                >
                  {activeStageIndex === 0 &&
                    (isAr
                      ? 'خريطة فرص مصر: بيانات حقيقية مجمّعة، منظّفة، وموزّعة على المدن.'
                      : 'Egypt opportunity map: collected, structured, and mapped across cities.')}
                  {activeStageIndex === 1 &&
                    (isAr
                      ? 'شعاع الفحص يمر على السجلات: البيانات المكررة تنجذب وتندمج في سجل واحد.'
                      : 'Scan sweep detects duplicates and merges matching records into one entity.')}
                  {activeStageIndex === 2 &&
                    (isAr
                      ? 'نقطة ساخنة في المعادي — القاهرة. الكاميرا تتجه نحو السبب.'
                      : 'A hot opportunity lights up in Maadi, Cairo. Flying in to inspect why.')}
                  {activeStageIndex === 3 &&
                    (isAr
                      ? 'كل سبب يخرج كخط ضوء يملى التقييم لحد 85. قواعد ثابتة بدون ذكاء اصطناعي.'
                      : 'Four transparent rules light up the score ring to 85. Fixed rules, no AI.')}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link href="/register">
                    <Button
                      variant="primary"
                      size="md"
                      endIcon={<ArrowRight className="h-4 w-4 rtl:-scale-x-100" />}
                    >
                      {tLanding('heroCtaPrimary')}
                    </Button>
                  </Link>
                  <button
                    type="button"
                    onClick={() => jumpToStage(0.95)}
                    className="h-10 px-4 rounded-md border border-line-strong bg-glass-surface backdrop-blur-sm text-body-sm font-medium text-fg-primary hover:border-brand transition-colors"
                  >
                    {isAr ? 'شوف النتيجة 85' : 'Jump to score 85'}
                  </button>
                </div>
              </div>

              {/* Emerging Opportunity Card with 4 light-beam reasons filling ScoreRing -> 85 */}
              {showCard && (
                <div
                  aria-label={tLanding('illustrativeExample')}
                  className="pointer-events-auto w-full sm:max-w-sm lg:w-96 rounded-2xl border border-hot-border bg-glass-surface backdrop-blur-md p-5 shadow-lg space-y-4 transition-transform duration-300"
                  style={{
                    opacity: cardOpacity,
                    transform: `translateY(${(1 - cardOpacity) * 24}px)`, /* design-allow: card-reveal */
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-caption text-fg-secondary font-medium">
                      <Compass className="h-3.5 w-3.5 text-brand shrink-0" aria-hidden="true" />
                      <span>{tLanding('illustrativeExample')}</span>
                    </span>
                    <Badge variant="hot" size="sm">
                      {tLanding('heroCardTier')}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-h4 font-bold text-fg-primary truncate" title={tLanding('heroCardName')}>
                        {tLanding('heroCardName')}
                      </h2>
                      <p className="text-caption text-fg-secondary">{tLanding('heroCardMeta')}</p>
                      <div className="mt-2 flex items-center gap-3 text-caption">
                        <span className="inline-flex items-center gap-1 text-fg-secondary">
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
                      size={108}
                      strokeWidth={9}
                      isHot={animatedScore >= 75}
                    />
                  </div>

                  <div className="space-y-1.5 border-t border-line pt-3">
                    {REASONS.map((r) => {
                      const fired = uiProgress >= r.threshold;
                      return (
                        <div
                          key={r.id}
                          onMouseEnter={() => setActiveSeg(r.id)}
                          onMouseLeave={() => setActiveSeg(null)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg border text-body-sm transition-all duration-300 ${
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
                                fired
                                  ? r.tone === 'hot'
                                    ? 'bg-hot'
                                    : 'bg-brand'
                                  : 'bg-line-strong'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{isAr ? r.labelAr : r.labelEn}</span>
                          </span>
                          <span
                            className={`ltr-iso font-bold tabular-nums ${
                              fired
                                ? r.tone === 'hot'
                                  ? 'text-hot'
                                  : 'text-fg-brand'
                                : 'text-fg-muted'
                            }`}
                          >
                            +{r.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stage Bar + Scroll Takeover Cue */}
            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
              <div className="flex items-center gap-2 sm:gap-4">
                {STAGES.map((st, idx) => {
                  const active = idx === activeStageIndex;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => jumpToStage(st.at)}
                      className={`inline-flex items-center gap-2 text-caption font-medium transition-colors ${
                        active ? 'text-fg-brand' : 'text-fg-muted hover:text-fg-primary'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full transition-colors ${
                          active
                            ? idx === 2
                              ? 'bg-hot'
                              : 'bg-brand'
                            : 'bg-line-strong'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{isAr ? st.labelAr : st.labelEn}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-caption text-fg-secondary">
                <ChevronDown className="h-4 w-4 text-fg-brand shrink-0" aria-hidden="true" />
                <span>
                  {introDone
                    ? isAr
                      ? 'مرّر لأسفل أو لأعلى للتحكم في الكاميرا'
                      : 'Scroll up or down to scrub the camera'
                    : isAr
                    ? 'جاري العرض التلقائي — بعدها الـ scroll يتحكم في الكاميرا'
                    : 'Playing 6s intro — scroll takes over afterwards'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simple clean footer bar below the experimental track */}
      <div className="border-t border-line bg-surface py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <div className="text-body-sm text-fg-secondary">
            {isAr
              ? 'مسار تجريبي للمراجعة (/lab/hero) — خريطة مصر بـ 44 ألف نقطة GPU + Bloom + Depth of Field.'
              : 'Experimental review route (/lab/hero) — 44k GPU particle Egypt map + Bloom + Depth of Field.'}
          </div>
          <Link href="/">
            <Button variant="secondary" size="sm">
              {isAr ? 'العودة للرئيسية' : 'Back to home'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
