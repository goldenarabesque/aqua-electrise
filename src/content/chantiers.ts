/**
 * Portfolio des chantiers.
 *
 * ⚠️ Les entrées avec `demo: true` sont des chantiers de DÉMONSTRATION (non réels) : le site affiche un badge « DÉMO ».
 * Les chantiers réels portent `demo: false` (photos dans /public/chantiers/<slug>/).
 * Lieu, année, durée, matériaux et détails restent vides tant qu'ils ne sont pas connus : le site masque les champs vides.
 * Remplacer par les vrais chantiers (photos dans /public/chantiers/<slug>/) puis mettre `demo: false`.
 */
export type CategorieChantier = 'plomberie' | 'electricite' | 'eclairage';

/** `focus` : point de cadrage (CSS object-position, ex. « center 70% ») pour les photos verticales recadrées. */
export type Photo = { src?: string; alt: string; focus?: string };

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
  {
    slug: 'salle-de-bain-neuf',
    demo: false,
    titre: 'Réalisations à neuf de salle de bain',
    categorie: 'plomberie',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Salles de bain créées à neuf : carrelage grand format, douche avec paroi en verre, baignoire, meubles vasque avec miroirs rétroéclairés et WC suspendus.',
    couverture: { src: '/chantiers/salle-de-bain-neuf/vasque-miroir.jpg', alt: 'Salle de bain neuve : meuble vasque, miroir rond rétroéclairé et WC suspendu sur carrelage grand format', focus: 'center 48%' },
    avant: photo('Réalisations à neuf de salle de bain — avant travaux'),
    apres: photo('Réalisations à neuf de salle de bain — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/salle-de-bain-neuf/vasque-miroir.jpg', alt: 'Meuble vasque avec miroir rond rétroéclairé et WC suspendu' },
      { src: '/chantiers/salle-de-bain-neuf/douche-baignoire.jpg', alt: 'Douche avec paroi en verre et baignoire' },
      { src: '/chantiers/salle-de-bain-neuf/wc-vasque.jpg', alt: 'WC suspendu et meuble vasque avec miroir rétroéclairé' },
      { src: '/chantiers/salle-de-bain-neuf/vasque-douche.jpg', alt: 'Meuble vasque, miroirs rétroéclairés et douche avec paroi en verre' },
    ],
  },
  {
    slug: 'renovation-salle-de-bain',
    demo: false,
    titre: 'Rénovation de salle de bain',
    categorie: 'plomberie',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Salle de bain rénovée : douche avec paroi en verre et colonne de douche, meuble vasque avec armoire-miroir, sèche-serviettes, spots encastrés et ventilation.',
    couverture: { src: '/chantiers/renovation-salle-de-bain/ensemble.jpg', alt: 'Salle de bain rénovée : douche avec paroi en verre, sèche-serviettes et spots encastrés', focus: 'center 45%' },
    avant: photo('Rénovation de salle de bain — avant travaux'),
    apres: photo('Rénovation de salle de bain — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/renovation-salle-de-bain/ensemble.jpg', alt: 'Vue d’ensemble de la salle de bain : douche, meuble vasque et sèche-serviettes' },
      { src: '/chantiers/renovation-salle-de-bain/douche-vasque.jpg', alt: 'Douche avec colonne et paroi en verre, meuble vasque avec armoire-miroir' },
    ],
  },
  {
    slug: 'chauffe-eau-extraplat',
    demo: false,
    titre: 'Mise en place d’un chauffe-eau extra-plat',
    categorie: 'plomberie',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Pose d’un chauffe-eau extra-plat fixé au mur, avec raccordement des arrivées d’eau et de l’évacuation.',
    couverture: { src: '/chantiers/chauffe-eau-extraplat/installation.jpg', alt: 'Chauffe-eau extra-plat fixé au mur, avec ses raccordements d’eau et son évacuation', focus: 'center 60%' },
    avant: photo('Mise en place d’un chauffe-eau extra-plat — avant travaux'),
    apres: photo('Mise en place d’un chauffe-eau extra-plat — après travaux'),
    materiaux: ['Chauffe-eau extra-plat Thermor'],
    details: [],
    galerie: [
      { src: '/chantiers/chauffe-eau-extraplat/installation.jpg', alt: 'Chauffe-eau extra-plat et réseaux d’alimentation et d’évacuation le long du mur' },
      { src: '/chantiers/chauffe-eau-extraplat/face.jpg', alt: 'Chauffe-eau extra-plat vu de face, avec son raccordement en partie basse' },
    ],
  },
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
