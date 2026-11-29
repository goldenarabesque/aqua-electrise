import type { ReactNode } from 'react';
import { cn, styles } from '@/lib/styles';

/** Mise en page des pages légales (texte long, lisible). */
export function PageLegale({ titre, majLe, children }: { titre: string; majLe: string; children: ReactNode }) {
  return (
    <article className="pb-24 pt-36 sm:pt-40">
      <div className={cn(styles.conteneur, 'flex max-w-3xl flex-col gap-10')}>
        <header className="flex flex-col gap-4">
          <p className={styles.etiquette}>Informations légales</p>
          <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em]">{titre}</h1>
          <p className="text-sm text-gris-fonce">Dernière mise à jour : {majLe}</p>
        </header>
        <div className="flex flex-col gap-8 text-[16px] leading-relaxed text-gris-clair [&_a]:text-aqua-clair [&_a]:underline [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-blanc [&_li]:ml-5 [&_li]:list-disc [&_section]:flex [&_section]:flex-col [&_section]:gap-3 [&_strong]:text-blanc">
          {children}
        </div>
      </div>
    </article>
  );
}
