'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { SignalMorphState } from './SignalOrbScene';
import { SignalHeroFallback } from './SignalHeroFallback';

const LazySignalOrbScene = dynamic(() => import('./SignalOrbScene'), {
  ssr: false,
  loading: () => null,
});

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') || canvas.getContext('webgl')
    );
  } catch {
    return false;
  }
}

export interface SignalHeroBackdropProps {
  isRtl: boolean;
  morphRef?: React.MutableRefObject<SignalMorphState>;
  className?: string;
}

export function SignalHeroBackdrop({
  isRtl,
  morphRef: externalMorphRef,
  className = '',
}: SignalHeroBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const internalMorphRef = useRef<SignalMorphState>({ noise: 0, merge: 0, ring: 0 });
  const morphRef = externalMorphRef ?? internalMorphRef;

  const [shouldRender3D, setShouldRender3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [particleCount, setParticleCount] = useState(14000);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMqChange);

    const isMobile = window.innerWidth < 768;
    setParticleCount(isMobile ? 4000 : 14000);

    if (!mq.matches && detectWebGLSupport()) {
      // Defer WebGL mount until after initial HTML headline paint (protects LCP)
      const idleId =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(() => setShouldRender3D(true), { timeout: 600 })
          : window.setTimeout(() => setShouldRender3D(true), 120);

      return () => {
        mq.removeEventListener?.('change', onMqChange);
        if (typeof window.cancelIdleCallback === 'function' && typeof idleId === 'number') {
          window.cancelIdleCallback(idleId);
        } else {
          window.clearTimeout(idleId as number);
        }
      };
    }

    return () => {
      mq.removeEventListener?.('change', onMqChange);
    };
  }, []);

  // Pause rendering when hero leaves viewport or tab becomes hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let inView = true;
    const updateActive = () => setIsVisible(inView && !document.hidden);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        updateActive();
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    document.addEventListener('visibilitychange', updateActive);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', updateActive);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Static fallback renders immediately; softly fades behind live 3D */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          shouldRender3D && !reducedMotion ? 'opacity-20' : 'opacity-100'
        }`}
      >
        <SignalHeroFallback isRtl={isRtl} />
      </div>

      {shouldRender3D && !reducedMotion && (
        <div className="absolute inset-0">
          <LazySignalOrbScene
            particleCount={particleCount}
            isRtl={isRtl}
            morphRef={morphRef}
            isActive={isVisible}
          />
        </div>
      )}

      {/* Subtle directional vignette so HTML headline stays crisp AAA contrast */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background: isRtl
            ? 'linear-gradient(270deg, rgba(6,19,18,0.82) 0%, rgba(6,19,18,0.38) 46%, rgba(6,19,18,0.08) 100%)'
            : 'linear-gradient(90deg, rgba(6,19,18,0.82) 0%, rgba(6,19,18,0.38) 46%, rgba(6,19,18,0.08) 100%)',
        }}
      />
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,19,18,0.35) 0%, rgba(6,19,18,0.72) 52%, rgba(6,19,18,0.86) 100%)',
        }}
      />
    </div>
  );
}
