# Consignes pour Claude — site Aqua Electrise

Site vitrine de **AQUA KOCAK ELECTRISE** (nom commercial *Aqua Electrise*), plombier et électricien à Annecy.
Design, DA et charte : Hasan (web maker). Collaborateur : Ramo (`Ramoow`).
**Lire d'abord `HISTORIQUE.md`** : décisions déjà prises, comptes utilisés, état actuel et liste des choses à faire.
Mise en ligne : Netlify publie automatiquement **chaque push sur `main`** sur https://aqua-electrise.fr (2 à 4 min).

## Règles de travail (obligatoires)

- **Tout push sur `main` part en ligne.** Avant de pousser : `npm run typecheck` et `npm test` doivent passer,
  et le site doit s'afficher correctement en local (`npm run dev`).
- **Toujours récupérer le travail de l'autre avant de commencer** (`git pull`, ou « Pull origin » dans GitHub Desktop),
  pour ne pas écraser ses modifications.
- Pour un changement important ou risqué (refonte de page, scène 3D, formulaire) : travailler sur une branche
  (`modif/<sujet-court>`) et ouvrir une **Pull Request**, pour que l'autre puisse relire avant la mise en ligne.
- Ne jamais réécrire l'historique de `main` (pas de `git push --force`).
- Répondre, commenter et écrire les messages de commit **en français**.
- Le dépôt est **public** : n'y mettre aucune information privée en plus de celles déjà publiées sur le site.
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
