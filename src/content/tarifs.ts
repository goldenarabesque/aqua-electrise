import type { GrilleTarifaire } from '@/lib/estimation';

/**
 * GRILLE TARIFAIRE DE L'ENTREPRISE — À REMPLIR ET FAIRE VALIDER PAR AQUA ELECTRISE.
 *
 * Tant que `validee` vaut false, le simulateur n'affiche aucun prix :
 * il invite à demander un devis. Aucun tarif n'est inventé.
 *
 * - prixM2 : prix de référence en € HT par m² de surface concernée, par métier
 * - minimum : forfait minimum d'intervention en € HT
 * - coefficients : multiplicateurs (1 = neutre). Exemple : 1.25 = +25 %
 * - margeFourchette : largeur de la fourchette affichée (0.15 = ±15 %)
 */
export const grilleEntreprise: GrilleTarifaire = {
  validee: false,
  libelle: 'Grille Aqua Electrise',
  prixM2: { plomberie: null, electricite: null, 'les-deux': null },
  minimum: null,
  coefEtat: { neuf: 1, 'a-renover': null, ancien: null },
  coefFinition: { standard: 1, confort: null, 'haut-de-gamme': null },
  coefDelai: { urgent: null, 'un-mois': 1, 'plus-tard': 1 },
  margeFourchette: 0.15,
};

/**
 * Grille de DÉMONSTRATION, chiffres fictifs, uniquement pour tester le simulateur en local
 * (NEXT_PUBLIC_TARIFS_DEMO=1 en développement). Jamais utilisée en production.
 */
export const grilleDemo: GrilleTarifaire = {
  validee: true,
  demo: true,
  libelle: 'TARIFS DE DÉMONSTRATION — CHIFFRES FICTIFS',
  prixM2: { plomberie: 100, electricite: 100, 'les-deux': 180 },
  minimum: 100,
  coefEtat: { neuf: 1, 'a-renover': 1.2, ancien: 1.4 },
  coefFinition: { standard: 1, confort: 1.2, 'haut-de-gamme': 1.5 },
  coefDelai: { urgent: 1.3, 'un-mois': 1, 'plus-tard': 1 },
  margeFourchette: 0.15,
};

export function grilleActive(): GrilleTarifaire {
  const demoAutorisee =
    process.env.NEXT_PUBLIC_TARIFS_DEMO === '1' && process.env.NODE_ENV !== 'production';
  return demoAutorisee ? grilleDemo : grilleEntreprise;
}
