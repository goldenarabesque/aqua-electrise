# Modifier le site

Le dépôt est public et Hasan comme Ramo peuvent le modifier. **Chaque envoi sur `main` est mis en ligne automatiquement**
sur https://aqua-electrise.fr par Netlify, en 2 à 4 minutes.

## Petite modification (texte, téléphone, photo…)

1. GitHub Desktop : **Fetch origin**, puis **Pull origin** s'il apparaît. On récupère toujours le travail de l'autre d'abord.
2. Modifier les fichiers (à la main ou avec Claude) et vérifier en local : `npm install` puis `npm run dev` → http://localhost:3000.
3. **Commit to main** avec un résumé clair en français, puis **Push origin**.
4. Vérifier le résultat en ligne quelques minutes plus tard (onglet **Versions** sur Netlify pour Hasan).

## Grosse modification (refonte d'une page, scène 3D, formulaire…)

1. **Current branch → New branch** (par ex. `modif/page-plomberie`).
2. Committer sur cette branche, puis **Publish branch** → **Create Pull Request**.
3. L'autre relit, puis **Merge pull request** sur GitHub : la fusion met le site en ligne.

## Avec Claude

Le fichier `CLAUDE.md` à la racine donne à Claude les règles du projet (vérifications avant envoi, charte,
fichiers de contenu). Il suffit de lui demander la modification voulue.

## Avant chaque envoi

- [ ] **Pull origin** fait avant de commencer
- [ ] `npm run typecheck` et `npm test` passent
- [ ] Le site s'affiche correctement en local (ordinateur et téléphone, thème clair et sombre)
- [ ] Aucune information inventée, aucun secret (`.env.local`, clé API) dans les fichiers : le dépôt est public

## En cas d'erreur en ligne

Hasan peut revenir à la version précédente en un clic sur Netlify (**Versions** → ancienne version → publier),
le temps de corriger.
