'use client';

import Link from 'next/link';
import { useState } from 'react';
import { expertisesActives } from '@/content/expertises';
import { cn } from '@/lib/styles';
import { IconeFleche } from '@/components/ui/Icones';

/** « Deux métiers. Un interrupteur. » : bascule entre l'univers Eau (bleu) et Courant (jaune). */
export function Interrupteur() {
  const [slug, setSlug] = useState(expertisesActives[0]?.slug ?? 'plomberie');
  const e = expertisesActives.find((x) => x.slug === slug) ?? expertisesActives[0];
  if (!e) return null;
  const eau = e.teinte === 'eau';

  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label="Choisir un métier" className="flex self-start rounded-[2px] border border-blanc/20 p-1">
        {expertisesActives.map((x) => {
          const actif = x.slug === slug;
          return (
            <button
              key={x.slug}
              type="button"
              aria-pressed={actif}
              onClick={() => setSlug(x.slug)}
              className={cn(
                'min-h-12 rounded-[1px] px-7 text-sm font-semibold uppercase tracking-[0.12em] transition-colors',
                actif ? (x.teinte === 'eau' ? 'bg-aqua text-white' : 'bg-jaune text-encre') : 'text-gris-clair hover:text-blanc',
              )}
            >
              {x.teinte === 'eau' ? 'Eau' : 'Courant'}
            </button>
          );
        })}
      </div>

      <div className={cn('flex flex-col gap-12 px-6 pb-8 pt-12 sm:px-12 sm:pb-12 sm:pt-14', eau ? 'degrade-eau' : 'degrade-courant')}>
        <div className={cn('flex flex-wrap items-end justify-between gap-6', eau ? 'text-white' : 'text-encre')}>
          <p className="font-display text-[clamp(3.5rem,8vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
            {e.accroche}
          </p>
          <p className="max-w-md text-[17px] font-medium leading-relaxed">{e.resume}</p>
        </div>
        <ul className="grid gap-px border border-blanc/10 bg-blanc/10 sm:grid-cols-2 lg:grid-cols-3">
          {e.prestations.map((pr, i) => (
            <li key={pr.titre} className="flex min-h-[150px] flex-col gap-2.5 bg-noir/85 p-7">
              <span className={cn('text-xs font-semibold tracking-[0.16em]', eau ? 'text-aqua-clair' : 'text-jaune')}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display text-xl font-bold">{pr.titre}</h3>
              <p className="text-[15px] leading-relaxed text-gris">{pr.description}</p>
            </li>
          ))}
        </ul>
        <Link
          href={`/expertises/${e.slug}`}
          className={cn('inline-flex items-center gap-2 self-start text-sm font-semibold', eau ? 'text-aqua-clair' : 'text-jaune')}
        >
          Tout sur la {e.titre.toLowerCase()} <IconeFleche taille={18} />
        </Link>
      </div>
    </div>
  );
}
