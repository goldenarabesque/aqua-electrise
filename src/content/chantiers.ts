/**
 * Portfolio des chantiers.
 *
 * ⚠️ DONNÉES DE DÉMONSTRATION : aucun de ces chantiers n'est réel.
 * Chaque entrée porte `demo: true` et le site affiche un badge « DÉMO ».
 * Lieu, année, durée, matériaux et détails restent vides tant qu'ils ne sont pas connus : le site masque les champs vides.
 * Remplacer par les vrais chantiers (photos dans /public/chantiers/<slug>/) puis mettre `demo: false`.
 */
export type CategorieChantier = 'plomberie' | 'electricite' | 'eclairage';

export type Photo = { src?: string; alt: string };

export type Chantier = {
  slug: string;
  demo: boolean;
  titre: string;
  categorie: CategorieChantier;
  lieu: string;
  annee: string;
  duree: string;
  resume: string;
  couverture: Photo;
  avant: Photo;
  apres: Photo;
  materiaux: string[];
  details: { label: string; valeur: string }[];
  galerie: Photo[];
};

export const libellesCategories: Record<CategorieChantier, string> = {
  plomberie: 'Plomberie',
  electricite: 'Électricité',
  eclairage: 'Éclairage',
};

const photo = (alt: string): Photo => ({ alt });

function demo(
  slug: string,
  titre: string,
  categorie: CategorieChantier,
  resume: string,
  materiaux: string[],
  details: { label: string; valeur: string }[],
): Chantier {
  return {
    slug,
    demo: true,
    titre,
    categorie,
    lieu: '',
    annee: '',
    duree: '',
    resume,
    couverture: photo(`${titre} — photo principale`),
    avant: photo(`${titre} — avant travaux`),
    apres: photo(`${titre} — après travaux`),
    materiaux,
    details,
    galerie: [1, 2, 3, 4, 5].map((n) => photo(`${titre} — photo ${n}`)),
  };
}

export const chantiers: Chantier[] = [
  demo(
    'renovation-salle-de-bain',
    'Rénovation de salle de bain',
    'plomberie',
    'Chantier de démonstration : dépose des anciens équipements, reprise des alimentations et évacuations, pose d’une douche et d’un meuble vasque.',
    [],
    [],
  ),
  demo(
    'remplacement-tableau-electrique',
    'Remplacement de tableau électrique',
    'electricite',
    'Chantier de démonstration : remplacement d’un tableau ancien, ajout de protections différentielles et repérage des circuits.',
    [],
    [],
  ),
  demo(
    'eclairage-exterieur',
    'Éclairage extérieur',
    'eclairage',
    'Chantier de démonstration : mise en lumière d’une façade et d’une allée avec des luminaires LED.',
    [],
    [],
  ),
  demo(
    'remplacement-chauffe-eau',
    'Remplacement de chauffe-eau',
    'plomberie',
    'Chantier de démonstration : dépose de l’ancien ballon, pose et raccordement d’un nouveau chauffe-eau, mise en service.',
    [],
    [],
  ),
  demo(
    'mise-aux-normes-appartement',
    'Mise aux normes d’un appartement',
    'electricite',
    'Chantier de démonstration : diagnostic de l’existant puis mise en conformité complète de l’installation.',
    [],
    [
      { label: 'Norme', valeur: 'NF C 15-100' },
    ],
  ),
  demo(
    'raccordements-cuisine',
    'Raccordements de cuisine',
    'plomberie',
    'Chantier de démonstration : alimentation et évacuation de l’évier, du lave-vaisselle et du lave-linge pour une cuisine neuve.',
    [],
    [
      { label: 'Coordination', valeur: 'Plomberie et électricité sur le même chantier' },
    ],
  ),
];

export function trouverChantier(slug: string): Chantier | undefined {
  return chantiers.find((c) => c.slug === slug);
}
