'use client';

import { useRef, useState, type PointerEvent } from 'react';
import type { Photo as TypePhoto } from '@/content/chantiers';
import { Photo } from '@/components/ui/Photo';
import { cn } from '@/lib/styles';

/** Comparateur avant / après : glisser la poignée (souris, doigt) ou utiliser le curseur clavier. */
export function AvantApres({ avant, apres, className, portrait }: { avant: TypePhoto; apres: TypePhoto; className?: string; portrait?: boolean }) {
  const [pos, setPos] = useState(50);
  const zone = useRef<HTMLDivElement>(null);
  const glisse = useRef(false);

  const deplacer = (x: number) => {
    const r = zone.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)));
  };

  const debut = (e: PointerEvent<HTMLDivElement>) => {
    glisse.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    deplacer(e.clientX);
  };

  return (
    <div className={cn('flex flex-col gap-5', portrait && 'mx-auto w-full max-w-[560px]', className)}>
      <div
        ref={zone}
        data-theme="dark"
        className={cn(
          'relative cursor-ew-resize touch-pan-y select-none overflow-hidden border border-blanc/10',
          portrait ? 'aspect-[3/4] w-full' : 'h-[clamp(320px,48vw,560px)]',
        )}
        onPointerDown={debut}
        onPointerMove={(e) => glisse.current && deplacer(e.clientX)}
        onPointerUp={() => (glisse.current = false)}
        onPointerCancel={() => (glisse.current = false)}
      >
        <div className="absolute inset-0">
          <Photo photo={apres} className="h-full w-full border-0" />
          <span className="absolute right-4 top-4 bg-blanc px-2.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-noir">APRÈS</span>
        </div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Photo photo={avant} className="h-full w-full border-0" etiquette="AVANT" />
          {!avant.src && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(45deg,rgb(7_9_15/0.55)_0_16px,transparent_16px_32px)]"
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-y-0 -ml-px flex w-0.5 items-center justify-center bg-blanc"
          style={{ left: `${pos}%` }}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blanc font-bold text-noir">↔</span>
        </div>
      </div>
      <label className="flex items-center gap-5 text-xs tracking-[0.14em] text-gris">
        GLISSER POUR COMPARER
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Position du comparateur avant / après"
          className="min-h-11 flex-1 accent-blanc"
        />
      </label>
    </div>
  );
}
