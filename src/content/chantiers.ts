/**
 * Portfolio des chantiers.
 *
 * ⚠️ DONNÉES DE DÉMONSTRATION : aucun de ces chantiers n'est réel.
 * Chaque entrée porte `demo: true` et le site affiche un badge « DÉMO ».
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
    lieu: '[VILLE]',
    annee: '[ANNÉE]',
    duree: '[DURÉE]',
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
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]', '[MATÉRIAU 3]'],
    [
      { label: 'Pièces', valeur: '[À COMPLÉTER]' },
      { label: 'Équipements posés', valeur: '[À COMPLÉTER]' },
    ],
  ),
  demo(
    'remplacement-tableau-electrique',
    'Remplacement de tableau électrique',
    'electricite',
    'Chantier de démonstration : remplacement d’un tableau ancien, ajout de protections différentielles et repérage des circuits.',
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]'],
    [
      { label: 'Circuits', valeur: '[À COMPLÉTER]' },
      { label: 'Contrôle', valeur: '[À COMPLÉTER]' },
    ],
  ),
  demo(
    'eclairage-exterieur',
    'Éclairage extérieur',
    'eclairage',
    'Chantier de démonstration : mise en lumière d’une façade et d’une allée avec des luminaires LED.',
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]'],
    [
      { label: 'Points lumineux', valeur: '[À COMPLÉTER]' },
      { label: 'Commande', valeur: '[À COMPLÉTER]' },
    ],
  ),
  demo(
    'remplacement-chauffe-eau',
    'Remplacement de chauffe-eau',
    'plomberie',
    'Chantier de démonstration : dépose de l’ancien ballon, pose et raccordement d’un nouveau chauffe-eau, mise en service.',
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]'],
    [
      { label: 'Capacité', valeur: '[À COMPLÉTER]' },
      { label: 'Emplacement', valeur: '[À COMPLÉTER]' },
    ],
  ),
  demo(
    'mise-aux-normes-appartement',
    'Mise aux normes d’un appartement',
    'electricite',
    'Chantier de démonstration : diagnostic de l’existant puis mise en conformité complète de l’installation.',
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]', '[MATÉRIAU 3]'],
    [
      { label: 'Surface', valeur: '[À COMPLÉTER]' },
      { label: 'Norme', valeur: 'NF C 15-100' },
    ],
  ),
  demo(
    'raccordements-cuisine',
    'Raccordements de cuisine',
    'plomberie',
    'Chantier de démonstration : alimentation et évacuation de l’évier, du lave-vaisselle et du lave-linge pour une cuisine neuve.',
    ['[MATÉRIAU 1]', '[MATÉRIAU 2]'],
    [
      { label: 'Équipements', valeur: '[À COMPLÉTER]' },
      { label: 'Coordination', valeur: 'Plomberie et électricité sur le même chantier' },
    ],
  ),
];

export function trouverChantier(slug: string): Chantier | undefined {
  return chantiers.find((c) => c.slug === slug);
}
