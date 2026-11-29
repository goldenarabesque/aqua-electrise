'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Défilement fluide (Lenis) synchronisé avec GSAP ScrollTrigger. Désactivé si « mouvement réduit ». */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tic = (temps: number) => lenis.raf(temps * 1000);
    gsap.ticker.add(tic);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tic);
      lenis.destroy();
    };
  }, []);

  return null;
}
