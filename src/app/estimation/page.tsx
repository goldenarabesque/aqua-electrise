import type { Metadata } from 'next';
import { Estimateur } from '@/components/formulaires/Estimateur';
import { entreprise } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

export const metadata: Metadata = {
  title: 'Estimation en ligne',
  description: `Estimez vos travaux de plomberie ou d’électricité à ${entreprise.ville} : surface, état, finition, délai. Estimation indicative et non contractuelle.`,
  alternates: { canonical: '/estimation' },
};

export default function PageEstimation() {
  return (
    <section className="pb-24 pt-36 sm:pt-40">
      <div className={cn(styles.conteneur, 'flex flex-col gap-12')}>
        <div className="flex flex-col gap-5">
          <p className={styles.etiquette}>Estimation</p>
          <h1 className="font-display text-[clamp(2.8rem,7vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
            Votre projet,
            <br />
            en quelques clics.
          </h1>
        </div>
        <Estimateur />
      </div>
    </section>
  );
}
