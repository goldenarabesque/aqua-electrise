import type { Metadata } from 'next';
import { Portfolio } from '@/components/portfolio/Portfolio';
import { chantiers } from '@/content/chantiers';
import { entreprise } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

export const metadata: Metadata = {
  title: 'Réalisations',
  description: `Chantiers de plomberie et d’électricité réalisés par ${entreprise.nomCommercial} à ${entreprise.ville} et ses environs.`,
  alternates: { canonical: '/realisations' },
};

export default function PageRealisations() {
  const tousDemo = chantiers.every((c) => c.demo);
  return (
    <section className="pb-24 pt-36 sm:pt-40">
      <div className={cn(styles.conteneur, 'flex flex-col gap-12')}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-5">
            <p className={styles.etiquette}>Portfolio</p>
            <h1 className="font-display text-[clamp(3rem,8vw,7rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
              Chantiers
            </h1>
          </div>
          {tousDemo && (
            <p className="max-w-sm border-l-[3px] border-jaune pl-4 text-sm leading-relaxed text-gris-clair">
              Chantiers de démonstration en attendant les photos et descriptions des vrais chantiers.
            </p>
          )}
        </div>
        <Portfolio chantiers={chantiers} />
      </div>
    </section>
  );
}
