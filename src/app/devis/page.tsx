import type { Metadata } from 'next';
import { FormulaireDevis } from '@/components/formulaires/FormulaireDevis';
import { entreprise, estARemplir, libelleAppel, lienTelephone } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

export const metadata: Metadata = {
  title: 'Demande de devis',
  description: `Demandez un devis de plomberie ou d’électricité à ${entreprise.nomCommercial}, à ${entreprise.ville}. Ajoutez des photos du chantier.`,
  alternates: { canonical: '/devis' },
};

export default function PageDevis() {
  return (
    <section className="pb-24 pt-36 sm:pt-40">
      <div className={cn(styles.conteneur, 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16')}>
        <div className="flex flex-col gap-8">
          <p className={styles.etiquette}>Demande de devis</p>
          <h1 className="font-display text-[clamp(2.8rem,6vw,5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.04em]">
            Parlons de votre chantier.
          </h1>
          <p className="max-w-md text-[17px] leading-relaxed text-gris-clair">
            Trois étapes : votre besoin, votre chantier (avec photos si possible), vos coordonnées. Nous revenons vers vous avec une
            proposition adaptée.
          </p>
          <div className="flex flex-col gap-3 border-t border-blanc/10 pt-6">
            <p className="text-sm text-gris">Une urgence ? {entreprise.disponibilite}.</p>
            {!estARemplir(entreprise.telephone) && (
              <a href={lienTelephone()} className={cn(styles.boutonContour, 'self-start')}>
                {libelleAppel()}
              </a>
            )}
          </div>
        </div>
        <FormulaireDevis />
      </div>
    </section>
  );
}
