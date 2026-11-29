/**
 * Informations de l'entreprise — FICHIER CENTRAL À COMPLÉTER.
 *
 * Les valeurs entre crochets [COMME CECI] sont des emplacements à remplir :
 * le site les détecte (voir `estARemplir`) et les masque du SEO / des liens.
 * Les informations légales viennent du registre public (Annuaire des Entreprises / Pappers),
 * à vérifier sur l'extrait Kbis avant la mise en ligne.
 */
export const entreprise = {
  nomCommercial: 'Aqua Electrise',
  raisonSociale: 'AQUA KOCAK ELECTRISE',
  formeJuridique: 'SAS',
  capitalSocial: '5 000 €',
  siren: '928 568 278',
  siret: '928 568 278 00016',
  rcs: 'RCS Annecy 928 568 278',
  tvaIntracom: 'FR64928568278',
  codeNaf: '43.21A — Travaux d’installation électrique dans tous locaux',
  dateCreation: '2024',
  president: 'Kaan Kocak',
  directeurPublication: 'Kaan Kocak, Président',

  adresse: {
    rue: '33 rue de la Minoterie',
    quartier: 'Annecy-le-Vieux',
    codePostal: '74940',
    ville: 'Annecy',
    departement: 'Haute-Savoie',
    pays: 'France',
  },

  /** Ville affichée dans les titres et le SEO local. */
  ville: 'Annecy',
  /** Zone d'intervention : À CONFIRMER avec l'entreprise. */
  zoneIntervention: 'Annecy et ses environs',
  /** Codes postaux couverts par l'estimateur (vide = pas de contrôle de zone). À CONFIRMER. */
  codesPostauxZone: [] as string[],

  telephone: '07 52 62 27 52',
  /** Format international pour les liens « tel: » (ex. +33612345678). */
  telephoneInternational: '+33752622752',
  email: 'kocak.electrique@gmail.com',

  slogan: 'Neuf · Rénovation · Entretien · Dépannage 24/24 · Éclairage',
  disponibilite: 'Joignable 24h/24, 7j/7',

  /** Hébergeur du site (mentions légales obligatoires). Adresse issue du contrat Netlify : à revérifier à la mise en ligne. */
  hebergeur: {
    nom: 'Netlify, Inc.',
    adresse: '101 2nd Street, San Francisco, CA 94105, États-Unis',
    contact: 'www.netlify.com — support : www.netlify.com/support',
  },

  /**
   * Fiche Google « Aqua Electrise » (33 rue de la Minoterie, Annecy), testée le 29/11/2026 :
   *  - laisser : ouvre directement la fenêtre « Écrire un avis » (étoiles, commentaire, photos) ;
   *  - voir : ouvre Google Maps sur l'onglet « Avis » de la fiche.
   * Si Google change ces adresses, lien de secours (onglet « Présentation ») :
   * https://www.google.com/maps/search/?api=1&query=Aqua%20Electrise%20Annecy&query_place_id=ChIJUQn0OUaFi0cRiQd_Xd5aDoY
   */
  avisGoogle: {
    laisser: 'https://search.google.com/local/writereview?placeid=ChIJUQn0OUaFi0cRiQd_Xd5aDoY',
    voir: 'https://www.google.com/maps/place/Aqua+Electrise/@45.931961,6.124361,17z/data=!4m8!3m7!1s0x478b854639f40951:0x860e5ade5d7f0789!8m2!3d45.931961!4d6.124361!9m1!1b1!16s%2Fg%2F11wxgy2hpt',
  },

  /** Réseaux sociaux (laisser vide si aucun). */
  reseaux: [] as { nom: string; url: string }[],
} as const;

/** Vrai si la valeur est un emplacement à remplir ([…]) ou vide. */
export function estARemplir(valeur: string | null | undefined): boolean {
  if (!valeur) return true;
  return valeur.trim().startsWith('[');
}

/** Lien d'appel : « tel: » si le numéro est renseigné, sinon vers la page devis. */
export function lienTelephone(): string {
  return entreprise.telephoneInternational ? `tel:${entreprise.telephoneInternational}` : '/devis';
}

/** Libellé du bouton d'appel principal. */
export function libelleAppel(): string {
  return entreprise.telephoneInternational ? `Appeler · ${entreprise.telephone}` : 'Demander une intervention';
}

/** Liens de la fiche Google : « laisser » un avis ou « voir » les avis publiés. */
export function lienAvisGoogle(action: 'voir' | 'laisser'): string {
  return entreprise.avisGoogle[action];
}

export function adresseComplete(): string {
  const a = entreprise.adresse;
  return `${a.rue}, ${a.quartier}, ${a.codePostal} ${a.ville}`;
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
