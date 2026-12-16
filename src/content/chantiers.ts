/**
 * Portfolio des chantiers.
 *
 * Seuls des chantiers réels, avec leurs photos (dans /public/chantiers/<slug>/), figurent ici : `demo: false`.
 * (Un chantier de démonstration porterait `demo: true` et le badge « DÉMO ».)
 * Lieu, année, durée, matériaux et détails restent vides tant qu'ils ne sont pas connus : le site masque les champs vides.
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
  /** Photos avant / après verticales : le comparateur s'affiche en format portrait. */
  avantApresPortrait?: boolean;
  /** Les photos avant / après ne servent qu'au comparateur de l'accueil : la page du chantier ne l'affiche pas. */
  avantApresAccueilSeul?: boolean;
  /** Chantier mis en avant dans l'aperçu « Chantiers » de la page d'accueil. */
  accueil?: boolean;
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

export const chantiers: Chantier[] = [
  {
    slug: 'salle-de-bain-neuf',
    demo: false,
    accueil: true,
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
    accueil: true,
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
  {
    slug: 'luminaire-facade',
    demo: false,
    titre: 'Luminaire équipé sur façade',
    categorie: 'electricite',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Équipement d’une façade en projecteurs sur bras, installés sous la toiture pour éclairer l’enseigne et mettre en valeur le bâtiment de nuit.',
    couverture: { src: '/chantiers/luminaire-facade/facade-projecteurs.jpg', alt: 'Façade de nuit éclairée par des projecteurs sur bras, au-dessus de l’enseigne' },
    avant: photo('Luminaire équipé sur façade — avant travaux'),
    apres: photo('Luminaire équipé sur façade — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/luminaire-facade/facade-projecteurs.jpg', alt: 'Projecteurs sur bras fixés sous la toiture, éclairant l’enseigne' },
      { src: '/chantiers/luminaire-facade/enseigne-face.jpg', alt: 'Façade vue de face, de nuit, avec enseigne éclairée' },
    ],
  },
  {
    slug: 'borne-irve',
    demo: false,
    accueil: true,
    titre: 'Mise en place borne IRVE',
    categorie: 'electricite',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Installation d’une borne de recharge IRVE murale pour véhicule électrique, avec protection différentielle et raccordement électrique.',
    couverture: { src: '/chantiers/borne-irve/borne-face.jpg', alt: 'Borne de recharge IRVE murale installée sur une façade', focus: 'center 65%' },
    avant: photo('Mise en place borne IRVE — avant travaux'),
    apres: photo('Mise en place borne IRVE — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/borne-irve/borne-face.jpg', alt: 'Borne de recharge IRVE posée et en service, voyant vert allumé' },
      { src: '/chantiers/borne-irve/borne-cablage.jpg', alt: 'Intérieur de la borne IRVE : câblage et protection différentielle' },
    ],
  },
  {
    slug: 'renovation-tableau-electrique',
    demo: false,
    titre: 'Rénovation de tableau électrique',
    categorie: 'electricite',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Rénovation d’un tableau électrique : trois rangées de protections avec interrupteurs différentiels, et circuits repérés par étiquettes (cuisine, plaque de cuisson, machine à laver, volets roulants, extérieur…).',
    couverture: { src: '/chantiers/renovation-tableau-electrique/tableau.jpg', alt: 'Tableau électrique rénové : trois rangées de disjoncteurs avec circuits étiquetés', focus: 'center 30%' },
    avant: photo('Rénovation de tableau électrique — avant travaux'),
    apres: photo('Rénovation de tableau électrique — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/renovation-tableau-electrique/tableau.jpg', alt: 'Tableau électrique rénové, vue de face, avec circuits repérés' },
    ],
  },
  {
    slug: 'mise-aux-normes-tableau-electrique',
    demo: false,
    titre: 'Mise aux normes d’un tableau électrique',
    categorie: 'electricite',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Mise aux normes d’un tableau électrique : remplacement d’une installation ancienne et encombrée par un coffret neuf avec rangées de protections, dans le meuble existant.',
    couverture: { src: '/chantiers/mise-aux-normes-tableau-electrique/apres.jpg', alt: 'Tableau électrique mis aux normes : coffret neuf avec rangées de protections dans son meuble en bois', focus: 'center 55%' },
    avant: { src: '/chantiers/mise-aux-normes-tableau-electrique/avant.jpg', alt: 'Tableau électrique avant mise aux normes, câblage encombré dans son meuble en bois' },
    apres: { src: '/chantiers/mise-aux-normes-tableau-electrique/apres.jpg', alt: 'Tableau électrique après mise aux normes : coffret neuf avec rangées de protections' },
    avantApresPortrait: true,
    avantApresAccueilSeul: true,
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/mise-aux-normes-tableau-electrique/apres.jpg', alt: 'Coffret électrique neuf après mise aux normes' },
    ],
  },
  {
    slug: 'decorations',
    demo: false,
    accueil: true,
    titre: 'Décorations',
    categorie: 'electricite',
    lieu: '',
    annee: '',
    duree: '',
    resume:
      'Mise en place de luminaires décoratifs : spots orientables, suspensions, ampoules à filament, appliques et spots encastrés, dans des lieux variés (commerce, restaurant, habitation).',
    couverture: { src: '/chantiers/decorations/spots-laiton.jpg', alt: 'Plafond équipé de spots orientables en laiton et de spots encastrés' },
    avant: photo('Décorations — avant travaux'),
    apres: photo('Décorations — après travaux'),
    materiaux: [],
    details: [],
    galerie: [
      { src: '/chantiers/decorations/spots-laiton.jpg', alt: 'Spots orientables en laiton et spots encastrés au plafond' },
      { src: '/chantiers/decorations/suspensions-carton.jpg', alt: 'Trois grandes suspensions devant une baie vitrée avec vue sur la montagne' },
      { src: '/chantiers/decorations/ampoules-filament.jpg', alt: 'Suspensions avec ampoules à filament apparentes' },
      { src: '/chantiers/decorations/restaurant.jpg', alt: 'Salle de restaurant éclairée par des suspensions ajourées et des spots encastrés' },
      { src: '/chantiers/decorations/applique-tableau.jpg', alt: 'Éclairage linéaire fixé au mur au-dessus d’un tableau' },
      { src: '/chantiers/decorations/plafond-etoile-1.jpg', alt: 'Chambre avec plafond étoilé en fibres optiques et suspension orange', focus: 'center 25%' },
      { src: '/chantiers/decorations/plafond-etoile-2.jpg', alt: 'Plafond étoilé en fibres optiques au-dessus d’une chambre, vue depuis l’entrée', focus: 'center 25%' },
    ],
  },
];

export function trouverChantier(slug: string): Chantier | undefined {
  return chantiers.find((c) => c.slug === slug);
}
