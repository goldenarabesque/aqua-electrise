'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Photo as TypePhoto } from '@/content/chantiers';
import { Photo } from '@/components/ui/Photo';
import { IconeFermer } from '@/components/ui/Icones';
import { cn } from '@/lib/styles';

/** Galerie immersive : vignettes, puis visionneuse plein écran (flèches clavier, Échap). */
export function Galerie({ photos }: { photos: TypePhoto[] }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);

  const ouvrir = (i: number) => {
    setIndex(i);
    dialogue.current?.showModal();
  };
  const fermer = () => dialogue.current?.close();
  const aller = useCallback((d: number) => setIndex((i) => (i + d + photos.length) % photos.length), [photos.length]);

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    const touche = (e: KeyboardEvent) => {
      if (!d.open) return;
      if (e.key === 'ArrowRight') aller(1);
      if (e.key === 'ArrowLeft') aller(-1);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [aller]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {photos.map((p, i) => (
          <li key={i} className={cn(i === 0 ? 'col-span-2 row-span-2 min-h-[240px]' : 'aspect-[4/3]')}>
            <button
              type="button"
              onClick={() => ouvrir(i)}
              className="group block h-full w-full text-left"
              aria-label={`Agrandir : ${p.alt}`}
            >
              <Photo photo={p} className="h-full w-full transition-opacity group-hover:opacity-80" sizes="(min-width: 768px) 25vw, 50vw" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogue}
        aria-label="Visionneuse de photos"
        className="m-0 h-full max-h-none w-full max-w-none bg-noir/95 p-0 text-blanc backdrop:bg-noir/80"
        onClick={(e) => e.target === dialogue.current && fermer()}
        data-lenis-prevent
      >
        <div className="flex h-full flex-col gap-4 p-4 sm:p-8">
          <div className="flex items-center justify-between text-xs tracking-[0.16em] text-gris">
            <span>
              {index + 1} / {photos.length}
            </span>
            <button type="button" onClick={fermer} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Fermer la visionneuse">
              <IconeFermer taille={24} />
            </button>
          </div>
          <Photo photo={photos[index]} className="flex-1" sizes="100vw" />
          <div className="flex items-center justify-between gap-4">
            <button type="button" onClick={() => aller(-1)} className="min-h-12 px-4 text-sm font-semibold">
              ← Précédente
            </button>
            <p className="truncate text-sm text-gris-clair">{photos[index]?.alt}</p>
            <button type="button" onClick={() => aller(1)} className="min-h-12 px-4 text-sm font-semibold">
              Suivante →
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
