'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Apparition douce des éléments [data-reveal] au scroll (rien si « mouvement réduit »). */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const racine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = racine.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cibles = el.querySelectorAll<HTMLElement>('[data-reveal]');
      const elements = cibles.length ? Array.from(cibles) : [el];
      gsap.from(elements, {
        y: 40,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={racine} className={className}>
      {children}
    </div>
  );
}
