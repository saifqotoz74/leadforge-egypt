'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Live scroll choreography & cursor spotlight engine for the Signal landing page.
 * Inspired by GetLayers dark interactive templates:
 *  - Thin scroll progress hairline under the navbar
 *  - Continuous parallax drift on background atmospheric washes
 *  - Progressive section header reveals
 *  - Staggered card entrances on scroll (zero static flatness!)
 *  - Scroll-scrubbed Record A + Record B merge inward slide
 *  - Score breakdown bars filling left->right / right->left (RTL-aware)
 *  - Delicate cursor spotlight tracking inside every glass card
 *
 * Fully respects prefers-reduced-motion: reduce and uses gsap cleanup safely.
 */
export function LandingMotionChoreographer({
  children,
}: {
  children: React.ReactNode;
}) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Interactive cursor spotlight across all glass cards
  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    const handleMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest('.glass-card, .glass-card-highlight, .glass-card-hot') as HTMLElement | null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    root.addEventListener('pointermove', handleMove, { passive: true });
    return () => root.removeEventListener('pointermove', handleMove);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        ScrollTrigger.config({ ignoreMobileResize: true });

        // 1. Global scroll progress hairline
        if (progressBarRef.current) {
          gsap.to(progressBarRef.current, {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: scopeRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
            },
          });
        }

        // 2. Parallax drift on atmospheric background washes
        gsap.utils.toArray<HTMLElement>('.wash-sweep, .wash-bento, .wash-pricing').forEach((wash) => {
          gsap.fromTo(
            wash,
            { yPercent: -10, scale: 1.08 },
            {
              yPercent: 10,
              scale: 1.02,
              ease: 'none',
              scrollTrigger: {
                trigger: wash.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.0,
              },
            }
          );
        });

        // 3. Progressive section headers (snappy, zero blank flash on fast scroll)
        gsap.utils.toArray<HTMLElement>('[data-motion="header"]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 22, opacity: 0.12 },
            {
              y: 0,
              opacity: 1,
              duration: 0.58,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // 4. Pipeline progress beam + staggered steps
        const pipeLine = scopeRef.current?.querySelector('[data-motion="pipeline-beam"]');
        if (pipeLine) {
          gsap.fromTo(
            pipeLine,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#pipeline-strip',
                start: 'top 80%',
                end: 'center 52%',
                scrub: 0.5,
              },
            }
          );
        }

        gsap.utils.toArray<HTMLElement>('[data-motion="stagger-group"]').forEach((group) => {
          const items = group.querySelectorAll('[data-motion="stagger-item"]');
          if (!items.length) return;
          gsap.fromTo(
            items,
            { y: 22, opacity: 0.1 },
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.06,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: group,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // 5. Zig-Zag Row 01: Duplicate Record A & Record B pull inward & merge on scroll!
        const mergeWrap = scopeRef.current?.querySelector('[data-motion="merge-wrap"]');
        const mergeA = scopeRef.current?.querySelector('[data-motion="merge-a"]');
        const mergeB = scopeRef.current?.querySelector('[data-motion="merge-b"]');
        const mergeResult = scopeRef.current?.querySelector('[data-motion="merge-result"]');
        if (mergeWrap && mergeA && mergeB) {
          const isRtl = document.documentElement.dir === 'rtl';
          const dir = isRtl ? -1 : 1;
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: mergeWrap,
              start: 'top 84%',
              end: 'center 48%',
              scrub: 0.6,
            },
          });
          tl.fromTo(mergeA, { x: -26 * dir, opacity: 0.6 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0)
            .fromTo(mergeB, { x: 26 * dir, opacity: 0.6 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0);
          if (mergeResult) {
            tl.fromTo(mergeResult, { y: 14, opacity: 0.35, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, ease: 'power2.out' }, 0.2);
          }
        }

        // 6. Zig-Zag Row 02: Score Bars draw sequentially from 0 -> target width
        const barsGroup = scopeRef.current?.querySelector('[data-motion="score-bars"]');
        if (barsGroup) {
          const bars = barsGroup.querySelectorAll('.score-bar-fill');
          gsap.fromTo(
            bars,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.85,
              stagger: 0.12,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: barsGroup,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        // 7. Score Lab wide glass showcase subtle scale lift
        const labCard = scopeRef.current?.querySelector('[data-motion="lab-showcase"]');
        if (labCard) {
          gsap.fromTo(
            labCard,
            { y: 36, scale: 0.975, opacity: 0.5 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: labCard,
                start: 'top 88%',
                end: 'top 45%',
                scrub: 0.65,
              },
            }
          );
        }
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className="relative">
      <div ref={progressBarRef} className="scroll-progress-bar" aria-hidden="true" />
      {children}
    </div>
  );
}
