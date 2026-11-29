import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Reveal } from '@/components/layout/Reveal';
import { BadgeDemo, EtiquetteCategorie, Photo } from '@/components/ui/Photo';
import { IconeFleche } from '@/components/ui/Icones';
import { chantiers, libellesCategories } from '@/content/chantiers';
import { entreprise, libelleAppel, lienTelephone } from '@/content/entreprise';
import { expertisesActives, trouverExpertise } from '@/content/expertises';
import { cn, styles } from '@/lib/styles';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return expertisesActives.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const e = trouverExpertise(slug);
  if (!e) return {};
  const metier = e.slug === 'plomberie' ? 'Plombier' : 'Électricien';
  return {
    title: `${metier} à ${entreprise.ville} — ${e.titre}`,
    description: `${e.titre} à ${entreprise.ville} : ${e.prestations.map((p) => p.titre.toLowerCase()).join(', ')}. ${entreprise.disponibilite}.`,
    keywords: e.motsCles,
    alternates: { canonical: `/expertises/${e.slug}` },
  };
}

export default async function PageExpertise({ params }: Params) {
  const { slug } = await params;
  const e = trouverExpertise(slug);
  if (!e) notFound();
  const eau = e.teinte === 'eau';
  const lies = chantiers.filter((c) => (eau ? c.categorie === 'plomberie' : c.categorie !== 'plomberie')).slice(0, 3);
  const autre = expertisesActives.find((x) => x.slug !== e.slug);

  return (
    <>
      <section className={cn(eau ? 'degrade-eau' : 'degrade-courant', 'pb-16 pt-36 sm:pt-40')}>
        <div className={cn(styles.conteneur, 'flex flex-col gap-10')}>
          <nav aria-label="Fil d’Ariane" className={cn('text-xs uppercase tracking-[0.16em]', eau ? 'text-white/80' : 'text-encre/75')}>
            <Link href="/" className="hover:underline">Accueil</Link> / <span aria-current="page">{e.titre}</span>
          </nav>
          <div className={cn('flex flex-wrap items-end justify-between gap-8', eau ? 'text-white' : 'text-encre')}>
            <h1 className="font-display text-[clamp(3.5rem,10vw,8.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.045em]">
              {e.accroche}
            </h1>
            <p className="max-w-md text-[18px] font-medium leading-relaxed">
              {e.titre} à {entreprise.ville}. {e.intro}
            </p>
          </div>
          <ul className="mt-6 grid gap-px border border-blanc/10 bg-blanc/10 sm:grid-cols-2 lg:grid-cols-3">
            {e.prestations.map((p, i) => (
              <li key={p.titre} className="flex min-h-[170px] flex-col gap-3 bg-noir/85 p-7">
                <span className={cn('text-xs font-semibold tracking-[0.16em]', eau ? 'text-aqua-clair' : 'text-jaune')}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="font-display text-xl font-bold">{p.titre}</h2>
                <p className="text-[15px] leading-relaxed text-gris">{p.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'grid gap-10 lg:grid-cols-2')}>
          <div className="flex flex-col gap-6" data-reveal>
            <p className={styles.etiquette}>Intervention</p>
            <h2 className={styles.titreMonumental}>Un besoin en {e.titre.toLowerCase()} ?</h2>
            <p className="max-w-md text-[17px] leading-relaxed text-gris-clair">
              Décrivez votre chantier ou estimez-le en ligne. Pour une urgence : {entreprise.disponibilite.toLowerCase()}.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/devis?metier=${e.slug}`} className={styles.boutonPlein}>
                Demander un devis
              </Link>
              <a href={lienTelephone()} className={styles.boutonContour}>
                {libelleAppel()}
              </a>
            </div>
            {autre && (
              <Link href={`/expertises/${autre.slug}`} className={cn(styles.lienFleche, 'mt-4')}>
                Voir aussi : {autre.titre} <IconeFleche taille={18} />
              </Link>
            )}
          </div>
          <ul className="flex flex-col gap-6" data-reveal>
            {lies.map((c) => (
              <li key={c.slug}>
                <Link href={`/realisations/${c.slug}`} className="group grid grid-cols-[140px_minmax(0,1fr)] items-center gap-5">
                  <Photo photo={c.couverture} className="aspect-[4/3]" sizes="140px" />
                  <span className="flex flex-col gap-2">
                    <span className="flex gap-2">
                      <EtiquetteCategorie categorie={c.categorie} libelle={libellesCategories[c.categorie]} />
                      {c.demo && <BadgeDemo />}
                    </span>
                    <span className="font-display text-lg font-bold group-hover:underline">{c.titre}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
