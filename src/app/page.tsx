import Image from 'next/image';
import Link from 'next/link';
import { Hero } from '@/components/accueil/Hero';
import { Construction } from '@/components/accueil/Construction';
import { Interrupteur } from '@/components/accueil/Interrupteur';
import { AvantApres } from '@/components/accueil/AvantApres';
import { Estimateur } from '@/components/formulaires/Estimateur';
import { FormulaireDevis } from '@/components/formulaires/FormulaireDevis';
import { Reveal } from '@/components/layout/Reveal';
import { EnteteSection } from '@/components/ui/EnteteSection';
import { BadgeDemo, EtiquetteCategorie, Photo } from '@/components/ui/Photo';
import { IconeFleche } from '@/components/ui/Icones';
import { chantiers, libellesCategories } from '@/content/chantiers';
import { entreprise, lienAvisGoogle } from '@/content/entreprise';
import { cn, styles } from '@/lib/styles';

const etapesMethode = [
  { titre: 'Prise de contact', texte: 'Téléphone ou formulaire, 24h/24 pour les urgences.', couleur: 'text-acier' },
  { titre: 'Diagnostic sur place', texte: 'On regarde l’existant, les réseaux et vos attentes.', couleur: 'text-acier' },
  { titre: 'Devis détaillé', texte: 'Poste par poste, avant tout démarrage.', couleur: 'text-acier' },
  { titre: 'Intervention', texte: 'Plomberie et électricité coordonnées sur le même chantier.', couleur: 'text-aqua-clair' },
  { titre: 'Contrôle et mise en service', texte: 'Essais, explications, puis entretien si besoin.', couleur: 'text-jaune' },
];

export default function Accueil() {
  // Aperçu des réalisations : chantiers marqués `accueil` dans chantiers.ts, plomberie et électricité en alternance.
  const mis = chantiers.filter((c) => c.accueil);
  const eau = mis.filter((c) => c.categorie === 'plomberie');
  const courant = mis.filter((c) => c.categorie !== 'plomberie');
  const apercu = Array.from({ length: Math.max(eau.length, courant.length) }, (_, i) => [eau[i], courant[i]])
    .flat()
    .filter((c): c is (typeof chantiers)[number] => Boolean(c));
  // Le comparateur de l'accueil utilise un chantier réel avec photos avant/après ; à défaut, un chantier de démonstration.
  const comparaison = chantiers.find((c) => c.avant.src && c.apres.src) ?? chantiers.find((c) => c.demo);

  return (
    <>
      <Hero />
      <Construction />

      <section id="entreprise" aria-labelledby="titre-entreprise" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16')}>
          <div className="flex flex-col justify-between gap-10">
            <p className={styles.etiquette} data-reveal>
              02 — L’entreprise
            </p>
            <h2 id="titre-entreprise" data-reveal className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.02em]">
              Une seule équipe pour l’eau et le courant. Moins d’intermédiaires, un chantier mieux coordonné.
            </h2>
            <dl data-reveal className="grid grid-cols-2 gap-6 border-t border-blanc/10 pt-6 text-sm sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <dt className="text-xs uppercase tracking-[0.14em] text-gris-fonce">Basée à</dt>
                <dd>{entreprise.adresse.quartier}, {entreprise.ville}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs uppercase tracking-[0.14em] text-gris-fonce">Métiers</dt>
                <dd>Plomberie · Chauffage · Électricité</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs uppercase tracking-[0.14em] text-gris-fonce">Disponibilité</dt>
                <dd>{entreprise.disponibilite}</dd>
              </div>
            </dl>
          </div>
          <div data-reveal>
            <div
              role="img"
              data-theme="dark"
              aria-label="Logo Aqua Electrise"
              className="fond-beton-sombre relative flex min-h-[420px] items-center justify-center overflow-hidden border border-blanc/10 lg:h-full"
            >
              <div aria-hidden className="halo-logo absolute inset-0" />
              <Image
                src="/logo/logo-blanc.png"
                alt=""
                width={1173}
                height={636}
                sizes="(min-width: 1024px) 30vw, 70vw"
                className="logo-vitrine relative h-auto w-[68%] max-w-[480px]"
              />
            </div>
          </div>
        </Reveal>
      </section>

      <section id="expertises" aria-labelledby="titre-expertises" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'flex flex-col gap-10')}>
          <EnteteSection
            id="titre-expertises"
            numero="03"
            etiquette="Expertises"
            titre={
              <>
                Deux métiers.
                <br />
                Un interrupteur.
              </>
            }
          />
          <div data-reveal>
            <Interrupteur />
          </div>
        </Reveal>
      </section>

      <section id="realisations" aria-labelledby="titre-realisations" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'flex flex-col gap-10')}>
          <EnteteSection
            id="titre-realisations"
            numero="04"
            etiquette="Réalisations"
            titre="Chantiers"
            aside={
              <Link href="/realisations" className={styles.lienFleche}>
                Voir tous les chantiers <IconeFleche taille={18} />
              </Link>
            }
          />
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {apercu.map((c) => (
              <li key={c.slug} data-reveal>
                <Link href={`/realisations/${c.slug}`} className="group flex flex-col gap-4">
                  <Photo photo={c.couverture} entiere fondFlou className="aspect-[4/3] transition-opacity group-hover:opacity-85" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                  <span className="flex items-center gap-2">
                    <EtiquetteCategorie categorie={c.categorie} libelle={libellesCategories[c.categorie]} />
                    {c.demo && <BadgeDemo />}
                  </span>
                  <span className="font-display text-xl font-bold group-hover:underline">{c.titre}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {comparaison && (
        <section aria-labelledby="titre-avant-apres" className={styles.section}>
          <Reveal className={cn(styles.conteneur, 'flex flex-col gap-8')}>
            <EnteteSection
              id="titre-avant-apres"
              numero="05"
              etiquette="Avant / après"
              titre={
                <>
                  Avant.
                  <br />
                  Après.
                </>
              }
              aside={
                <p className="flex max-w-xs items-center gap-2 text-sm text-gris-fonce">
                  {comparaison.demo && <BadgeDemo />} {comparaison.titre}
                </p>
              }
            />
            <div data-reveal>
              <AvantApres avant={comparaison.avant} apres={comparaison.apres} portrait={comparaison.avantApresPortrait} />
            </div>
          </Reveal>
        </section>
      )}

      <section id="methode" aria-labelledby="titre-methode" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'flex flex-col gap-12')}>
          <EnteteSection
            id="titre-methode"
            numero="06"
            etiquette="Méthode"
            titre={
              <>
                Du premier appel
                <br />à la mise en service.
              </>
            }
          />
          <ol className="grid border-t border-blanc/20 sm:grid-cols-2 lg:grid-cols-5">
            {etapesMethode.map((e, i) => (
              <li key={e.titre} data-reveal className="flex flex-col gap-3 py-7 pr-6">
                <span aria-hidden="true" className={cn('font-display text-4xl font-extrabold', e.couleur)}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className="text-lg font-semibold">{e.titre}</h3>
                <p className="text-[15px] leading-relaxed text-gris">{e.texte}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section id="avis" aria-labelledby="titre-avis" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'flex flex-col gap-10')}>
          <EnteteSection
            id="titre-avis"
            numero="07"
            etiquette="Avis clients"
            titre={
              <>
                Ils en parlent
                <br />
                mieux que nous.
              </>
            }
          />
          <p data-reveal className="max-w-xl border-l-[3px] border-jaune pl-4 text-[17px] leading-relaxed text-gris-clair">
            Nos avis clients sont publiés sur Google. Vous avez fait appel à nous&nbsp;? Quelques mots nous aident beaucoup, et aident vos voisins à choisir.
          </p>
          <div data-reveal className="flex flex-wrap items-center gap-3">
            <a href={lienAvisGoogle('laisser')} target="_blank" rel="noopener noreferrer" className={styles.boutonPlein}>
              Laisser un avis sur Google
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            <a href={lienAvisGoogle('voir')} target="_blank" rel="noopener noreferrer" className={styles.boutonContour}>
              Voir nos avis Google
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>
        </Reveal>
      </section>

      <section id="estimation" aria-labelledby="titre-estimation" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'flex flex-col gap-10')}>
          <EnteteSection
            id="titre-estimation"
            numero="08"
            etiquette="Estimation"
            titre={
              <>
                Votre projet,
                <br />
                en quelques clics.
              </>
            }
          />
          <div data-reveal>
            <Estimateur />
          </div>
        </Reveal>
      </section>

      <section id="devis" aria-labelledby="titre-devis" className={styles.section}>
        <Reveal className={cn(styles.conteneur, 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16')}>
          <div className="flex flex-col gap-6">
            <EnteteSection id="titre-devis" numero="09" etiquette="Demande de devis" titre="Parlons de votre chantier." />
            <p data-reveal className="max-w-md text-[17px] leading-relaxed text-gris-clair">
              Trois étapes. Ajoutez des photos : elles nous aident à préparer l’intervention.
            </p>
          </div>
          <div data-reveal>
            <FormulaireDevis />
          </div>
        </Reveal>
      </section>
    </>
  );
}
