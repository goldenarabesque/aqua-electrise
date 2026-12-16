import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AvantApres } from '@/components/accueil/AvantApres';
import { Galerie } from '@/components/portfolio/Galerie';
import { Reveal } from '@/components/layout/Reveal';
import { BadgeDemo, EtiquetteCategorie, Photo } from '@/components/ui/Photo';
import { IconeFleche } from '@/components/ui/Icones';
import { chantiers, libellesCategories, trouverChantier } from '@/content/chantiers';
import { cn, styles } from '@/lib/styles';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return chantiers.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = trouverChantier(slug);
  if (!c) return {};
  return {
    title: `${c.titre} — Réalisation`,
    description: c.resume,
    alternates: { canonical: `/realisations/${c.slug}` },
    // Les chantiers de démonstration ne doivent pas être indexés par les moteurs de recherche.
    robots: c.demo ? { index: false, follow: true } : undefined,
  };
}

export default async function PageChantier({ params }: Params) {
  const { slug } = await params;
  const c = trouverChantier(slug);
  if (!c) notFound();
  const i = chantiers.findIndex((x) => x.slug === c.slug);
  const suivant = chantiers[(i + 1) % chantiers.length];
  // Un vrai chantier n'affiche que les photos fournies ; les cadres vides ne servent qu'aux chantiers de démonstration.
  const aAvantApres = c.demo || (Boolean(c.avant.src && c.apres.src) && !c.avantApresAccueilSeul);
  const galerie = c.demo ? c.galerie : c.galerie.filter((p) => p.src);
  // Seules les informations réellement renseignées sont affichées.
  const infos = (
    [
      ['Lieu', c.lieu],
      ['Année', c.annee],
      ['Durée', c.duree],
    ] as const
  ).filter(([, d]) => d);

  return (
    <article>
      <header className="pt-32 sm:pt-36">
        <div className={cn(styles.conteneur, 'flex flex-col gap-8')}>
          <nav aria-label="Fil d’Ariane" className="text-xs uppercase tracking-[0.16em] text-gris-fonce">
            <Link href="/realisations" className="hover:text-blanc">← Réalisations</Link>
          </nav>
          <div className="flex items-center gap-2">
            <EtiquetteCategorie categorie={c.categorie} libelle={libellesCategories[c.categorie]} />
            {c.demo && <BadgeDemo />}
          </div>
          <h1 className="max-w-5xl font-display text-[clamp(2.6rem,7vw,6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.04em]">
            {c.titre}
          </h1>
          {infos.length > 0 && (
            <dl className="grid grid-cols-3 gap-6 border-y border-blanc/10 py-6 text-sm sm:max-w-2xl">
              {infos.map(([t, d]) => (
                <div key={t} className="flex flex-col gap-1">
                  <dt className="text-xs uppercase tracking-[0.14em] text-gris-fonce">{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <Photo photo={c.couverture} entiere fondFlou priorite className="mt-12 h-[clamp(320px,60vw,720px)] border-x-0" sizes="100vw" />
      </header>

      <section className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]')}>
          <div className="flex flex-col gap-6" data-reveal>
            <p className={styles.etiquette}>Le chantier</p>
            <p className="font-display text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-snug">{c.resume}</p>
          </div>
          <div className="flex flex-col gap-10" data-reveal>
            {c.materiaux.length > 0 && (
              <div className="flex flex-col gap-4">
                <h2 className={styles.etiquette}>Matériaux</h2>
                <ul className="flex flex-wrap gap-2">
                  {c.materiaux.map((m) => (
                    <li key={m} className="border border-acier px-3 py-1.5 text-sm">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {c.details.length > 0 && (
              <div className="flex flex-col gap-4">
                <h2 className={styles.etiquette}>Détails techniques</h2>
                <dl className="flex flex-col">
                  {c.details.map((d) => (
                    <div key={d.label} className="flex justify-between gap-6 border-t border-blanc/10 py-3 text-[15px]">
                      <dt className="text-gris">{d.label}</dt>
                      <dd className="text-right">{d.valeur}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {aAvantApres && (
        <section className={styles.section} aria-labelledby="titre-comparaison">
          <div className={cn(styles.conteneur, 'flex flex-col gap-8')}>
            <h2 id="titre-comparaison" className={styles.titreMonumental}>
              Avant / après
            </h2>
            <AvantApres avant={c.avant} apres={c.apres} portrait={c.avantApresPortrait} />
          </div>
        </section>
      )}

      {galerie.length > 0 && (
        <section className={styles.section} aria-labelledby="titre-galerie">
          <div className={cn(styles.conteneur, 'flex flex-col gap-8')}>
            <h2 id="titre-galerie" className={styles.titreMonumental}>
              Galerie
            </h2>
            <Galerie photos={galerie} />
          </div>
        </section>
      )}

      <nav aria-label="Chantier suivant" className="border-t border-blanc/10">
        <Link href={`/realisations/${suivant.slug}`} className={cn(styles.conteneur, 'group flex items-center justify-between gap-6 py-16')}>
          <span className="flex flex-col gap-3">
            <span className={styles.etiquette}>Chantier suivant</span>
            <span className="font-display text-[clamp(1.8rem,4vw,3.2rem)] font-extrabold uppercase leading-none tracking-[-0.03em] group-hover:underline">
              {suivant.titre}
            </span>
          </span>
          <IconeFleche taille={40} />
        </Link>
      </nav>
    </article>
  );
}
