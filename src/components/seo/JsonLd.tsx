import { entreprise, estARemplir, siteUrl } from '@/content/entreprise';
import { expertisesActives } from '@/content/expertises';

/** Données structurées pour le SEO local (Google : fiche « entreprise locale »). */
export function JsonLd() {
  const a = entreprise.adresse;
  const donnees: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Plumber', 'Electrician'],
    '@id': `${siteUrl}/#entreprise`,
    name: entreprise.nomCommercial,
    legalName: entreprise.raisonSociale,
    url: siteUrl,
    logo: `${siteUrl}/logo/logo-bleu.png`,
    image: `${siteUrl}/og.jpg`,
    description: `Plombier et électricien à ${entreprise.ville} : ${entreprise.slogan}.`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.rue,
      postalCode: a.codePostal,
      addressLocality: a.ville,
      addressRegion: a.departement,
      addressCountry: 'FR',
    },
    areaServed: { '@type': 'City', name: entreprise.ville },
    vatID: entreprise.tvaIntracom,
    taxID: entreprise.siren.replace(/\s/g, ''),
    knowsAbout: expertisesActives.map((e) => e.titre),
  };
  if (!estARemplir(entreprise.telephone)) donnees.telephone = entreprise.telephoneInternational || entreprise.telephone;
  if (!estARemplir(entreprise.email)) donnees.email = entreprise.email;
  if (entreprise.reseaux.length) donnees.sameAs = entreprise.reseaux.map((r) => r.url);

  return (
    <script
      type="application/ld+json"
      // Contenu statique issu de la configuration : pas de données utilisateur.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, '\\u003c') }}
    />
  );
}
