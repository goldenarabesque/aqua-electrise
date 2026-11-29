'use client';

import { useEffect, useState } from 'react';
import { CHOIX_THEME, CLE_THEME, LIBELLES_THEME, appliquerTheme, choixSuivant, lireChoix, type ChoixTheme } from '@/lib/theme';
import { IconeAuto, IconeLune, IconeSoleil } from '@/components/ui/Icones';
import { cn } from '@/lib/styles';

/** État du thème : lu au montage, suit l'appareil en mode « auto », mémorisé quand le visiteur choisit. */
export function useTheme() {
  const [choix, setChoix] = useState<ChoixTheme>('auto');
  const [monte, setMonte] = useState(false);

  useEffect(() => {
    let memorise: string | null = null;
    try {
      memorise = localStorage.getItem(CLE_THEME);
    } catch {
      /* stockage indisponible (navigation privée stricte) : on reste en automatique */
    }
    setChoix(lireChoix(memorise));
    setMonte(true);
  }, []);

  useEffect(() => {
    if (!monte) return;
    appliquerTheme(choix);
    if (choix !== 'auto') return;
    const systeme = window.matchMedia('(prefers-color-scheme: light)');
    const suivre = () => appliquerTheme('auto');
    systeme.addEventListener('change', suivre);
    return () => systeme.removeEventListener('change', suivre);
  }, [choix, monte]);

  const changer = (c: ChoixTheme) => {
    setChoix(c);
    try {
      if (c === 'auto') localStorage.removeItem(CLE_THEME);
      else localStorage.setItem(CLE_THEME, c);
    } catch {
      /* le choix s'applique quand même pour cette visite */
    }
  };

  return { choix, changer, monte };
}

const ICONES = { auto: IconeAuto, clair: IconeSoleil, sombre: IconeLune } as const;

/** Bouton compact de l'en-tête : Automatique → Clair → Sombre. */
export function BoutonTheme({ choix, changer, monte }: ReturnType<typeof useTheme>) {
  const Icone = ICONES[choix];
  const suivant = choixSuivant(choix);
  return (
    <button
      type="button"
      onClick={() => changer(suivant)}
      className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-gris-clair transition-colors hover:text-blanc"
      aria-label={`Thème : ${LIBELLES_THEME[choix].toLowerCase()}. Passer en ${LIBELLES_THEME[suivant].toLowerCase()}`}
      title={`Thème : ${LIBELLES_THEME[choix]}`}
    >
      <span className={cn('transition-opacity', monte ? 'opacity-100' : 'opacity-0')}>
        <Icone taille={20} />
      </span>
    </button>
  );
}

/** Sélecteur détaillé (menu mobile) : trois choix visibles. */
export function SelecteurTheme({ choix, changer }: ReturnType<typeof useTheme>) {
  return (
    <fieldset className="mt-6 flex flex-col gap-3">
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gris-fonce">Thème</legend>
      <div className="grid grid-cols-3 gap-px border border-blanc/15 bg-blanc/15">
        {CHOIX_THEME.map((c) => {
          const Icone = ICONES[c];
          const actif = choix === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={actif}
              onClick={() => changer(c)}
              className={cn(
                'flex min-h-[52px] items-center justify-center gap-2 text-sm font-semibold transition-colors',
                actif ? 'bg-blanc text-noir' : 'bg-noir text-gris-clair hover:text-blanc',
              )}
            >
              <Icone taille={18} />
              {c === 'auto' ? 'Auto' : LIBELLES_THEME[c]}
            </button>
          );
        })}
      </div>
      <p className="text-[13px] text-gris-fonce">« Auto » suit le réglage de votre téléphone ou de votre ordinateur.</p>
    </fieldset>
  );
}
