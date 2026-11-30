# Consignes pour Claude — site Aqua Electrise

Site vitrine de **AQUA KOCAK ELECTRISE** (nom commercial *Aqua Electrise*), plombier et électricien à Annecy.
Design, DA et charte : Hasan (web maker). Collaborateur : Ramo (`Ramoow`).
**Lire d'abord `HISTORIQUE.md`** : décisions déjà prises, comptes utilisés, état actuel et liste des choses à faire.
Mise en ligne : Netlify publie automatiquement **chaque push sur `main`** sur https://aqua-electrise.fr (2 à 4 min),
et **chaque mise en ligne coûte 15 crédits** sur les 300 du mois (voir « Crédits Netlify » plus bas).

> **Ramo n'a pas besoin d'accès à Netlify.** Le dépôt est public : chaque push sur `main`, de Hasan comme de Ramo,
> est publié automatiquement. Netlify reste sur le compte de Hasan, à qui il faut s'adresser **seulement** pour :
> - un envoi qui n'apparaît pas en ligne 5 minutes après le push (build en échec : le site reste sur la version
>   précédente et un échec ne coûte aucun crédit). Chercher d'abord l'erreur en local avec `npm run build`, corriger, renvoyer ;
> - changer une variable de production (mot de passe Gmail, etc.) ;
> - revenir en urgence à une version précédente ;
> - suivre les crédits.

**Passation complète à Ramo** (le dépôt GitHub et Netlify passent à son nom) : suivre **`PASSATION.md`**, une étape à
la fois, uniquement avec l'accord de Hasan et de Ramo.

## Règles de travail (obligatoires)

- **Tout push sur `main` part en ligne.** Avant de pousser : `npm run typecheck` et `npm test` doivent passer,
  et le site doit s'afficher correctement en local (`npm run dev`).
- **Regrouper les modifications** : enchaîner les changements, les vérifier en local, puis pousser **une seule fois**.
  Pas de push après chaque petite retouche.
- **Toujours récupérer le travail de l'autre avant de commencer** (`git pull`, ou « Pull origin » dans GitHub Desktop),
  pour ne pas écraser ses modifications.
- Pour un changement important ou risqué (refonte de page, scène 3D, formulaire) : travailler sur une branche
  (`modif/<sujet-court>`) et ouvrir une **Pull Request**, pour que l'autre puisse relire avant la mise en ligne.
- Ne jamais réécrire l'historique de `main` (pas de `git push --force`).
- Répondre, commenter et écrire les messages de commit **en français**.
- Le dépôt est **public** : n'y mettre aucune information privée en plus de celles déjà publiées sur le site.
- Ne jamais committer de secrets : `.env.local`, clés API, mots de passe. Les variables de production sont dans Netlify.
- Ne rien inventer : ni avis clients, ni chiffres, ni certifications, ni assurances, ni chantiers.
- **Aucun texte « à compléter » visible sur le site** (pas de `[À COMPLÉTER]`, `[PHOTO À FOURNIR]`, etc.) : tant qu'une
  information réelle n'est pas fournie par l'entreprise, on laisse le champ vide et la page le masque.

## Crédits Netlify (offre Free : 300 crédits par mois)

Netlify ne facture que les **mises en ligne réussies sur `main` : 15 crédits chacune**, soit une vingtaine par mois.
Les visites et le formulaire de devis ne coûtent presque rien.

- Pour montrer un travail en cours sans le publier : branche + **Pull Request**. L'aperçu Netlify de la PR
  (*Deploy Preview*) est **gratuit**.
- Envoi qui ne contient **que de la documentation** (`*.md`) : ajouter `[skip netlify]` dans le message du commit.
  Netlify ne reconstruit pas le site, donc 0 crédit. **Jamais** quand l'envoi contient du code, des textes ou des photos
  du site : ces changements ne partiraient pas en ligne avant l'envoi suivant.
- Compteur : Netlify → **Usage & billing** (seul Hasan y a accès). S'il reste **moins de 60 crédits** avant la fin du
  mois, prévenir Hasan : à 0, les mises en ligne sont bloquées jusqu'au mois suivant.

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
