'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { phases } from '@/content/phases';
import { CoupeStatique } from '@/components/three/CoupeStatique';
import { cn, styles } from '@/lib/styles';

const ChantierScene = dynamic(() => import('@/components/three/ChantierScene'), {
  ssr: false,
  loading: () => <CoupeStatique phase={1} className="h-full w-full p-10 opacity-60" />,
});

type Mode = 'detection' | '3d' | 'statique';

/** La 3D n'est affichée que si l'appareil le permet et si le visiteur accepte les animations. */
function peutAfficher3D(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function Construction() {
  const [mode, setMode] = useState<Mode>('detection');
  const section = useRef<HTMLElement>(null);
  const progression = useRef(0);
  const [phase, setPhase] = useState(0);
  const [visible, setVisible] = useState(false);
  // La 3D n'est construite qu'une fois l'animation d'ouverture terminée (ou dès que le visiteur arrive dans la
  // section) : sa construction occupe le processeur et ferait saccader l'ouverture.
  const [pret, setPret] = useState(false);

  useEffect(() => setMode(peutAfficher3D() ? '3d' : 'statique'), []);

  useEffect(() => {
    if (mode !== '3d') return;
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const minuterie = window.setTimeout(() => {
      if (w.requestIdleCallback) w.requestIdleCallback(() => setPret(true), { timeout: 1500 });
      else setPret(true);
    }, 1800);
    return () => window.clearTimeout(minuterie);
  }, [mode]);

  useEffect(() => {
    if (mode !== '3d' || !section.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progression.current = self.progress;
        if (self.progress > 0) setPret(true);
        const p = Math.min(phases.length - 1, Math.floor(self.progress * phases.length));
        setPhase((avant) => (avant === p ? avant : p));
      },
    });
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' });
    obs.observe(section.current);
    return () => {
      st.kill();
      obs.disconnect();
    };
  }, [mode]);

  if (mode !== '3d') {
    return (
      <section id="construction" data-theme="dark" aria-labelledby="titre-construction" className={cn(styles.section, 'bg-noir text-blanc')}>
        <div className={cn(styles.conteneur, 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]')}>
          <ListePhases phase={7} titreId="titre-construction" />
          <figure className="fond-beton-sombre m-0 flex flex-col gap-6 border border-blanc/10 p-6 sm:p-10">
            <CoupeStatique phase={8} className="h-auto w-full" />
            <figcaption className="text-xs tracking-[0.14em] text-gris-fonce">
              COUPE DE LA MAISON — EAU EN BLEU, ÉLECTRICITÉ EN JAUNE
            </figcaption>
          </figure>
        </div>
      </section>
    );
  }

  return (
    <section id="construction" data-theme="dark" ref={section} aria-labelledby="titre-construction" className="relative h-[700svh] bg-noir text-blanc">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {pret ? (
            <ChantierScene progression={progression} actif={visible} />
          ) : (
            <CoupeStatique phase={1} className="h-full w-full p-10 opacity-60" />
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-noir/90 via-noir/30 to-transparent" />
        <div className={cn(styles.conteneur, 'pointer-events-none relative flex h-full flex-col justify-between pb-8 pt-24')}>
          <ListePhases phase={phase} titreId="titre-construction" compacte />
          <div className="flex flex-col gap-3">
            <p aria-live="polite" className="max-w-sm text-[15px] leading-relaxed text-gris-clair">
              <span className="font-semibold text-blanc">{phases[phase].titre}.</span> {phases[phase].description}
            </p>
            <div className="flex items-center gap-4 text-xs tracking-[0.16em] text-gris-fonce">
              <span>
                PHASE {phases[phase].numero} / 0{phases.length}
              </span>
              <span className="h-[2px] w-40 bg-acier">
                <span
                  className="block h-full bg-jaune transition-[width] duration-300"
                  style={{ width: `${((phase + 1) / phases.length) * 100}%` }}
                />
              </span>
              <a href="#entreprise" className="pointer-events-auto underline-offset-4 hover:text-blanc hover:underline">
                Passer l’animation
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ListePhases({ phase, titreId, compacte }: { phase: number; titreId: string; compacte?: boolean }) {
  return (
    <div className="flex max-w-xs flex-col gap-6">
      <p className={styles.etiquette}>01 — Scène 3D</p>
      <h2 id={titreId} className="font-display text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold uppercase leading-none tracking-[-0.03em]">
        La maison se construit
      </h2>
      <ol className={cn('flex flex-col text-[15px]', compacte && 'hidden sm:flex')}>
        {phases.map((ph, i) => (
          <li
            key={ph.numero}
            aria-current={i === phase ? 'step' : undefined}
            className={cn(
              'flex gap-4 border-t py-2.5 transition-colors',
              i === phase
                ? cn('font-semibold', i === 4 ? 'border-aqua-clair text-aqua-clair' : 'border-jaune text-jaune')
                : i < phase
                  ? 'border-blanc/10 text-gris-clair'
                  : 'border-blanc/10 text-gris-fonce',
            )}
          >
            <span>{ph.numero}</span>
            {ph.titre}
          </li>
        ))}
      </ol>
    </div>
  );
}
