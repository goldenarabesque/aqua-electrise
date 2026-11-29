import Link from 'next/link';
import { CoupeStatique } from '@/components/three/CoupeStatique';
import { cn, styles } from '@/lib/styles';

export default function PageIntrouvable() {
  return (
    <section className="flex min-h-[100svh] items-center pb-20 pt-32">
      <div className={cn(styles.conteneur, 'grid items-center gap-12 lg:grid-cols-2')}>
        <div className="flex flex-col gap-6">
          <p className={styles.etiquette}>Erreur 404</p>
          <h1 className="font-display text-[clamp(2.8rem,7vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
            Cette page n’est pas raccordée.
          </h1>
          <p className="max-w-md text-[17px] text-gris-clair">Le lien est peut-être ancien, ou la page a changé d’adresse.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className={styles.boutonPlein}>
              Retour à l’accueil
            </Link>
            <Link href="/devis" className={styles.boutonContour}>
              Demander un devis
            </Link>
          </div>
        </div>
        <CoupeStatique phase={3} className="w-full opacity-80" titre="Maison en chantier" />
      </div>
    </section>
  );
}
