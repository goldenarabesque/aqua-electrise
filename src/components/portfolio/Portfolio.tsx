'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type CategorieChantier, type Chantier, libellesCategories } from '@/content/chantiers';
import { BadgeDemo, EtiquetteCategorie, Photo } from '@/components/ui/Photo';
import { cn } from '@/lib/styles';

type Filtre = 'tout' | CategorieChantier;

/** Portfolio éditorial filtrable par catégorie. Le filtre est repris dans l'URL (?categorie=). */
export function Portfolio({ chantiers }: { chantiers: Chantier[] }) {
  const [filtre, setFiltre] = useState<Filtre>('tout');

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('categorie');
    if (c && c in libellesCategories) setFiltre(c as CategorieChantier);
  }, []);

  const choisir = (f: Filtre) => {
    setFiltre(f);
    const url = new URL(window.location.href);
    if (f === 'tout') url.searchParams.delete('categorie');
    else url.searchParams.set('categorie', f);
    window.history.replaceState(null, '', url);
  };

  const categories = (Object.keys(libellesCategories) as CategorieChantier[]).filter((c) => chantiers.some((x) => x.categorie === c));
  const visibles = chantiers.filter((c) => filtre === 'tout' || c.categorie === filtre);

  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label="Filtrer les chantiers" className="flex flex-wrap gap-2">
        {(['tout', ...categories] as Filtre[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtre === f}
            onClick={() => choisir(f)}
            className={cn(
              'min-h-11 rounded-[2px] border px-5 text-sm font-medium transition-colors',
              filtre === f ? 'border-blanc bg-blanc text-noir' : 'border-acier text-gris-clair hover:border-blanc',
            )}
          >
            {f === 'tout' ? 'Tout' : libellesCategories[f]}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {visibles.length} chantier{visibles.length > 1 ? 's' : ''} affiché{visibles.length > 1 ? 's' : ''}
      </p>
      <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {visibles.map((c, i) => (
          <li key={c.slug} className={cn(i === 0 && filtre === 'tout' && 'md:col-span-2 lg:col-span-2')}>
            <Link href={`/realisations/${c.slug}`} className="group flex flex-col gap-4">
              <Photo
                photo={c.couverture}
                entiere
                fondFlou
                className={cn('transition-opacity group-hover:opacity-85', i === 0 && filtre === 'tout' ? 'aspect-[16/9]' : 'aspect-[4/3]')}
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              />
              <span className="flex items-center gap-2">
                <EtiquetteCategorie categorie={c.categorie} libelle={libellesCategories[c.categorie]} />
                {c.demo && <BadgeDemo />}
              </span>
              <span className="font-display text-2xl font-bold group-hover:underline">{c.titre}</span>
              {(c.lieu || c.annee) && (
                <span className="text-sm text-gris-fonce">{[c.lieu, c.annee].filter(Boolean).join(' · ')}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
