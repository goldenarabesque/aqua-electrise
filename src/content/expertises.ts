/**
 * Expertises (corps de métier) — composants modulaires.
 * Seules les expertises `actif: true` sont affichées sur le site.
 * Pour proposer un nouveau métier : passer `actif` à true et compléter les prestations.
 */
export type Teinte = 'eau' | 'courant' | 'neutre';

export type Prestation = { titre: string; description: string };

export type Expertise = {
  slug: string;
  actif: boolean;
  titre: string;
  /** Mot monumental affiché dans l'interrupteur et les en-têtes. */
  accroche: string;
  teinte: Teinte;
  resume: string;
  intro: string;
  prestations: Prestation[];
  /** Mots-clés SEO locaux. */
  motsCles: string[];
};

export const expertises: Expertise[] = [
  {
    slug: 'plomberie',
    actif: true,
    titre: 'Plomberie',
    accroche: 'L’eau',
    teinte: 'eau',
    resume: 'De l’arrivée d’eau à l’évacuation, en neuf comme en rénovation.',
    intro:
      'Installation, remplacement et réparation de vos équipements sanitaires, avec un dépannage possible jour et nuit.',
    prestations: [
      { titre: 'Installation sanitaire', description: 'Salle de bain, cuisine, WC : pose et raccordement en neuf.' },
      { titre: 'Rénovation de salle de bain', description: 'Dépose, reprise des réseaux, pose des équipements.' },
      { titre: 'Recherche de fuite', description: 'Diagnostic et réparation pour limiter les dégâts.' },
      { titre: 'Chauffe-eau', description: 'Installation, remplacement et entretien.' },
      { titre: 'Débouchage', description: 'Évier, WC, canalisations.' },
      { titre: 'Dépannage 24h/24', description: 'Fuite, dégât des eaux : intervention jour et nuit.' },
    ],
    motsCles: ['plombier Annecy', 'dépannage plomberie Annecy', 'rénovation salle de bain Annecy'],
  },
  {
    slug: 'electricite',
    actif: true,
    titre: 'Électricité',
    accroche: 'Le courant',
    teinte: 'courant',
    resume: 'Du tableau à la dernière ampoule, installation et mise en conformité.',
    intro:
      'Installation neuve, rénovation, mise aux normes et éclairage, pour les particuliers comme les professionnels.',
    prestations: [
      { titre: 'Installation neuve', description: 'Câblage complet, prises, interrupteurs, réseaux.' },
      { titre: 'Mise aux normes', description: 'Mise en conformité de l’installation (NF C 15-100).' },
      { titre: 'Tableau électrique', description: 'Remplacement, protections différentielles.' },
      { titre: 'Éclairage', description: 'Intérieur, extérieur, LED, mise en valeur.' },
      { titre: 'Rénovation', description: 'Reprise partielle ou totale d’une installation ancienne.' },
      { titre: 'Dépannage 24h/24', description: 'Panne, disjonction, court-circuit.' },
    ],
    motsCles: ['électricien Annecy', 'mise aux normes électrique Annecy', 'dépannage électricité Annecy'],
  },
  // ─── Modules prêts mais désactivés (non proposés par l'entreprise à ce jour) ───
  ...(
    [
      ['maconnerie', 'Maçonnerie'],
      ['gros-oeuvre', 'Gros œuvre'],
      ['platrerie', 'Plâtrerie'],
      ['isolation', 'Isolation'],
      ['peinture', 'Peinture'],
      ['carrelage', 'Carrelage'],
      ['couverture', 'Couverture'],
    ] as const
  ).map(
    ([slug, titre]): Expertise => ({
      slug,
      actif: false,
      titre,
      accroche: titre,
      teinte: 'neutre',
      resume: '[À COMPLÉTER]',
      intro: '[À COMPLÉTER]',
      prestations: [],
      motsCles: [],
    }),
  ),
];

export const expertisesActives = expertises.filter((e) => e.actif);

export function trouverExpertise(slug: string): Expertise | undefined {
  return expertisesActives.find((e) => e.slug === slug);
}
