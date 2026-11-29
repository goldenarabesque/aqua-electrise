/**
 * Simulateur d'estimation — logique pure (testée dans tests/estimation.test.ts).
 * L'estimation est INDICATIVE et ne constitue pas un devis contractuel.
 */
export const METIERS_ESTIMATION = ['plomberie', 'electricite', 'les-deux'] as const;
export const ETATS = ['neuf', 'a-renover', 'ancien'] as const;
export const FINITIONS = ['standard', 'confort', 'haut-de-gamme'] as const;
export const DELAIS = ['urgent', 'un-mois', 'plus-tard'] as const;

export type MetierEstimation = (typeof METIERS_ESTIMATION)[number];
export type Etat = (typeof ETATS)[number];
export type Finition = (typeof FINITIONS)[number];
export type Delai = (typeof DELAIS)[number];

export const libellesMetier: Record<MetierEstimation, string> = {
  plomberie: 'Plomberie',
  electricite: 'Électricité',
  'les-deux': 'Les deux',
};
export const libellesEtat: Record<Etat, string> = {
  neuf: 'Neuf',
  'a-renover': 'À rénover',
  ancien: 'Ancien, à mettre aux normes',
};
export const libellesFinition: Record<Finition, string> = {
  standard: 'Standard',
  confort: 'Confort',
  'haut-de-gamme': 'Haut de gamme',
};
export const libellesDelai: Record<Delai, string> = {
  urgent: 'Dès que possible',
  'un-mois': 'Sous un mois',
  'plus-tard': 'Plus tard',
};

export type GrilleTarifaire = {
  validee: boolean;
  demo?: boolean;
  libelle: string;
  prixM2: Record<MetierEstimation, number | null>;
  minimum: number | null;
  coefEtat: Record<Etat, number | null>;
  coefFinition: Record<Finition, number | null>;
  coefDelai: Record<Delai, number | null>;
  margeFourchette: number;
};

export type EntreeEstimation = {
  metier: MetierEstimation;
  surface: number;
  etat: Etat;
  finition: Finition;
  delai: Delai;
  codePostal?: string;
  budget?: number | null;
};

export type PositionBudget = 'sous' | 'dans' | 'au-dessus';

export type ResultatEstimation =
  | { statut: 'grille-non-validee' }
  | { statut: 'entree-invalide'; erreurs: string[] }
  | { statut: 'tarif-manquant'; manquants: string[] }
  | {
      statut: 'ok';
      min: number;
      max: number;
      demo: boolean;
      horsZone: boolean;
      positionBudget: PositionBudget | null;
    };

export const SURFACE_MIN = 1;
export const SURFACE_MAX = 2000;

function arrondir(valeur: number, pas = 10): number {
  // toFixed évite les erreurs de virgule flottante (100 × 1.15 = 114.999…)
  return Math.round(Number((valeur / pas).toFixed(6))) * pas;
}

export function estimer(
  entree: EntreeEstimation,
  grille: GrilleTarifaire,
  options: { codesPostauxZone?: readonly string[] } = {},
): ResultatEstimation {
  if (!grille.validee) return { statut: 'grille-non-validee' };

  const erreurs: string[] = [];
  if (!Number.isFinite(entree.surface) || entree.surface < SURFACE_MIN || entree.surface > SURFACE_MAX) {
    erreurs.push(`La surface doit être comprise entre ${SURFACE_MIN} et ${SURFACE_MAX} m².`);
  }
  if (entree.codePostal && !/^\d{5}$/.test(entree.codePostal.trim())) {
    erreurs.push('Le code postal doit comporter 5 chiffres.');
  }
  if (entree.budget != null && (!Number.isFinite(entree.budget) || entree.budget < 0)) {
    erreurs.push('Le budget doit être un montant positif.');
  }
  if (erreurs.length) return { statut: 'entree-invalide', erreurs };

  const prix = grille.prixM2[entree.metier];
  const cEtat = grille.coefEtat[entree.etat];
  const cFinition = grille.coefFinition[entree.finition];
  const cDelai = grille.coefDelai[entree.delai];
  const manquants: string[] = [];
  if (prix == null) manquants.push(`prix au m² (${libellesMetier[entree.metier]})`);
  if (cEtat == null) manquants.push(`coefficient d’état (${libellesEtat[entree.etat]})`);
  if (cFinition == null) manquants.push(`coefficient de finition (${libellesFinition[entree.finition]})`);
  if (cDelai == null) manquants.push(`coefficient de délai (${libellesDelai[entree.delai]})`);
  if (manquants.length || prix == null || cEtat == null || cFinition == null || cDelai == null) {
    return { statut: 'tarif-manquant', manquants };
  }

  const central = Math.max(prix * entree.surface * cEtat * cFinition * cDelai, grille.minimum ?? 0);
  const min = arrondir(central * (1 - grille.margeFourchette));
  const max = arrondir(central * (1 + grille.margeFourchette));

  const zone = options.codesPostauxZone ?? [];
  const horsZone = Boolean(entree.codePostal && zone.length > 0 && !zone.includes(entree.codePostal.trim()));

  let positionBudget: PositionBudget | null = null;
  if (entree.budget != null && entree.budget > 0) {
    positionBudget = entree.budget < min ? 'sous' : entree.budget > max ? 'au-dessus' : 'dans';
  }

  return { statut: 'ok', min, max, demo: Boolean(grille.demo), horsZone, positionBudget };
}

export function formaterEuros(valeur: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(valeur);
}
