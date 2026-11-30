'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { entreprise, libelleAppel, lienTelephone } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

/** Hero cinématique : titre monumental, réseaux d'eau et d'électricité qui se tracent. */
export function Hero() {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 });
      tl.from(q('[data-ligne]'), { yPercent: 110, duration: 1.2, stagger: 0.09 })
        .from(q('[data-reseau]'), { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'power3.inOut', stagger: 0.25 }, '-=0.7')
        .from(q('[data-apparait]'), { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.08 }, '-=1.1');
      gsap.to(el, { backgroundPositionY: '30%', ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    });
    return () => mm.revert();
  }, []);

  const masque = 'block overflow-hidden -mt-[0.1em] pt-[0.1em] pb-[0.04em]';

  return (
    <section ref={racine} className="fond-beton relative flex min-h-[100svh] flex-col" aria-labelledby="titre-accueil">
      <div className={cn(styles.conteneur, 'flex flex-1 flex-col justify-end gap-12 pb-10 pt-32 sm:gap-14')}>
        <h1
          id="titre-accueil"
          className="flex flex-col font-display text-[clamp(2.9rem,8.6vw,8rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.035em]"
        >
          <span className={masque}>
            <span data-ligne className="block">Raccorder</span>
          </span>
          <span className="flex items-center gap-7 pl-[8%] sm:pl-[12%]">
            <span className={masque}>
              <span data-ligne className="block">l’avenir.</span>
            </span>
            <span aria-hidden="true" className="hidden min-w-[60px] flex-1 flex-col gap-2.5 sm:flex">
              <small data-apparait className="font-sans text-xs font-semibold leading-none tracking-[0.18em] text-aqua-clair">
                RÉSEAU D’EAU
              </small>
              <span data-reseau className="ligne-eau block h-1" />
            </span>
          </span>
          <span className={masque}>
            <span data-ligne className="texte-contour block">Rénover</span>
          </span>
          <span className="flex items-center gap-7 pl-[8%] sm:pl-[12%]">
            <span className={masque}>
              <span data-ligne className="texte-contour block">l’existant.</span>
            </span>
            <span aria-hidden="true" className="hidden min-w-[60px] flex-1 flex-col gap-2.5 sm:flex">
              <small data-apparait className="font-sans text-xs font-semibold leading-none tracking-[0.18em] text-jaune">
                RÉSEAU ÉLECTRIQUE
              </small>
              <span data-reseau className="ligne-courant block h-1" />
            </span>
          </span>
        </h1>

        <div className="flex flex-wrap items-end justify-between gap-7 border-t border-blanc/15 pt-7">
          <p data-apparait className="max-w-md text-[17px] leading-relaxed text-gris-clair">
            Plombier, chauffagiste et électricien sur le bassin annécien et ses alentours. Neuf, rénovation, climatisation, bornes de recharge IRVE : des installations soignées, durables et aux normes — et un dépannage disponible 24h/24.
          </p>
          <a
            data-apparait
            href="#construction"
            className="hidden text-xs font-medium tracking-[0.16em] text-gris-fonce hover:text-blanc md:inline"
          >
            DÉFILER — LA MAISON SE CONSTRUIT ↓
          </a>
          <div data-apparait className="flex flex-wrap gap-3">
            <a href={lienTelephone()} className={styles.boutonPlein}>
              {libelleAppel()}
            </a>
            <Link href="/estimation" className={styles.boutonContour}>
              Estimer mon projet
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
