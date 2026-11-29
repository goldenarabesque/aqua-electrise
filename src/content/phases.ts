/** Les 8 phases de la scène 3D d'introduction, synchronisées au scroll. */
export type Phase = { numero: string; titre: string; description: string };

export const phases: Phase[] = [
  { numero: '01', titre: 'Le plan apparaît', description: 'Le tracé de la maison se dessine au sol.' },
  { numero: '02', titre: 'Lignes techniques', description: 'Cotes et axes, comme sur un plan d’exécution.' },
  { numero: '03', titre: 'Fondations', description: 'La dalle sort du sol.' },
  { numero: '04', titre: 'Murs et structure', description: 'Murs porteurs et plancher montent.' },
  { numero: '05', titre: 'Réseau d’eau', description: 'L’arrivée d’eau rejoint la cuisine et la salle de bain.' },
  { numero: '06', titre: 'Réseau électrique', description: 'Le courant part du tableau vers chaque point lumineux.' },
  { numero: '07', titre: 'Toiture, menuiseries, matériaux', description: 'Toit, fenêtres, équipements ; le béton prend sa texture.' },
  { numero: '08', titre: 'La maison s’allume', description: 'Les lumières s’allument, l’eau coule. Votre projet commence ici.' },
];
