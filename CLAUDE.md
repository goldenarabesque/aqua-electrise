# Consignes pour Claude — site Aqua Electrise

Site vitrine de **AQUA KOCAK ELECTRISE** (nom commercial *Aqua Electrise*), plombier et électricien à Annecy.
Design, DA et charte : Hasan (web maker). Mise en ligne : Netlify, à chaque push sur `main`.

## Règles de travail (obligatoires)

- **Ne jamais pousser sur `main`.** Toujours créer une branche (`modif/<sujet-court>`), committer dessus,
  puis ouvrir une **Pull Request** vers `main`. Hasan relit et fusionne : c'est cette fusion qui met le site en ligne.
  (Sur l'offre gratuite de Netlify, un push sur `main` par quelqu'un d'autre que Hasan est bloqué.)
- Répondre, commenter et écrire les messages de commit **en français**.
- Avant chaque Pull Request : `npm run typecheck` et `npm test` doivent passer.
- Ne jamais committer de secrets : `.env.local`, clés API, mots de passe. Les variables de production sont dans Netlify.
- Ne rien inventer : ni avis clients, ni chiffres, ni certifications, ni assurances, ni chantiers. Les valeurs
  entre crochets `[COMME CECI]` sont des emplacements à remplir avec de vraies informations fournies par l'entreprise.

## Charte (à respecter)

- Noir chantier `#07090f` / carbone `#0e1220`, blanc `#f4f6fa`.
- **Plomberie = bleu** (`#0532b1`, `#6e93ff`, dégradé bleu → noir). **Électricité = jaune** (`#ffc400`, dégradé jaune → noir).
- Typographies : Poppins (titres) et Inter (texte), chargées par `next/font`.
- Couleurs et styles partagés : `src/app/globals.css` (thème Tailwind 4) et `src/lib/styles.ts`.

## Où modifier quoi

| Besoin | Fichier |
| --- | --- |
| Coordonnées, mentions légales, liens d'avis Google | `src/content/entreprise.ts` |
| Métiers et prestations | `src/content/expertises.ts` |
| Chantiers (portfolio) + photos dans `public/chantiers/<slug>/` | `src/content/chantiers.ts` |
| Grille du simulateur d'estimation | `src/content/tarifs.ts` |
| Textes des 8 phases de la scène 3D | `src/content/phases.ts` |
| Page d'accueil | `src/app/page.tsx` |
| Scène 3D (maison procédurale) | `src/components/three/maison.ts` |

## Commandes

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript strict
npm test           # tests automatiques
npm run build      # build de production (ce que fait Netlify)
```

Stack : Next.js 15 (App Router) · TypeScript strict · Tailwind CSS 4 · Three.js / React Three Fiber · GSAP · Lenis · Zod.
Voir aussi `README.md` (fonctionnement détaillé) et `MISE-EN-LIGNE.md` (hébergement).
