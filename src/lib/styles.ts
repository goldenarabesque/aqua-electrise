/** Classes partagées (design system Aqua Electrise). */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const styles = {
  conteneur: 'mx-auto w-full max-w-[1360px] px-5 sm:px-10',
  section: 'border-t border-blanc/10 py-20 sm:py-24',
  etiquette: 'text-xs font-semibold uppercase tracking-[0.18em] text-gris-fonce',
  titreMonumental:
    'font-display text-[clamp(2.4rem,5.4vw,4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.035em]',
  boutonPlein:
    'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] bg-blanc px-6 text-[15px] font-semibold text-noir transition-opacity hover:opacity-90',
  boutonContour:
    'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] border border-blanc/40 px-6 text-[15px] font-semibold text-blanc transition-colors hover:border-blanc',
  lienFleche: 'inline-flex items-center gap-2 text-sm font-semibold text-aqua-clair hover:text-blanc',
  champ:
    'min-h-[48px] w-full rounded-[2px] border border-acier bg-noir px-3.5 text-[15px] font-normal normal-case tracking-normal text-blanc placeholder:text-gris-fonce focus:border-blanc aria-[invalid=true]:border-jaune',
  libelleChamp: 'flex flex-col gap-2 text-xs font-medium uppercase tracking-[0.14em] text-gris-fonce',
  erreur: 'text-sm normal-case tracking-normal text-jaune',
} as const;
