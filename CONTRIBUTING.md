# Proposer une modification du site

Le site se met en ligne automatiquement quand une modification arrive sur la branche `main`.
**Seul Hasan pousse sur `main`** : sur l'offre gratuite de Netlify, les autres contributeurs d'un dépôt privé
ne peuvent pas déclencher la mise en ligne. On passe donc par une **Pull Request**.

## Le principe

```
ta branche  ──▶  Pull Request sur GitHub  ──▶  Hasan relit et fusionne  ──▶  Netlify met en ligne (2 à 4 min)
```

## Étapes (GitHub Desktop)

1. **Récupérer le projet** : File → Clone repository → `goldenarabesque/aqua-electrise`.
2. **Créer une branche** : Current branch → **New branch** → par ex. `modif/telephone` (jamais travailler sur `main`).
3. **Modifier** les fichiers (à la main ou avec Claude), vérifier en local : `npm install` puis `npm run dev`
   → http://localhost:3000.
4. **Committer** : un résumé clair en français → **Commit to modif/telephone**.
5. **Publier la branche** : **Publish branch**, puis **Create Pull Request** (GitHub s'ouvre) → décrire la modification
   → **Create pull request**.
6. Hasan relit, demande éventuellement des ajustements, puis fusionne avec **« Create a merge commit »**.

## Avec Claude

Le fichier `CLAUDE.md` à la racine donne à Claude les règles du projet (branche + Pull Request, charte, fichiers de contenu,
commandes de vérification). Il suffit de lui demander la modification voulue ; il doit créer une branche et proposer
une Pull Request, pas pousser sur `main`.

## Avant d'ouvrir une Pull Request

- [ ] `npm run typecheck` et `npm test` passent
- [ ] Le site s'affiche correctement en local (ordinateur et téléphone)
- [ ] Aucune information inventée, aucun secret (`.env.local`, clé API) dans les fichiers
