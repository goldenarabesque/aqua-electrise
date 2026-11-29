# Historique du projet et état actuel

Ce fichier résume tout ce qui a été décidé pendant la création du site (novembre 2026), pour que quiconque reprend
le projet, humain ou Claude, sache où on en est. **À lire avant de modifier le site**, avec `CLAUDE.md`.

## Les personnes

| Qui | Rôle |
| --- | --- |
| **M. Kocak** | Dirigeant d'AQUA KOCAK ELECTRISE (plombier-électricien, Annecy). Reçoit les demandes de devis sur kocak.electrique@gmail.com. |
| **Hasan** (`goldenarabesque`) | Web maker : design, DA, charte, développement. Propriétaire du dépôt GitHub et du compte Netlify. |
| **Ramo** (`Ramoow`) | Collaborateur : propriétaire du domaine chez OVH, peut modifier et mettre en ligne le site. |

## Où vit le site

| Élément | Où | Détail |
| --- | --- | --- |
| Site en ligne | https://aqua-electrise.fr | `www` redirige vers le domaine nu ; HTTPS Let's Encrypt automatique, HTTPS forcé |
| Code | github.com/goldenarabesque/aqua-electrise | dépôt **public**, branche `main` |
| Hébergement | Netlify (compte de Hasan, offre Free) | app `aqua-electrise-annecy` → aqua-electrise-annecy.netlify.app ; **chaque push sur `main` est publié** |
| Domaine | OVH (compte de Ramo) | zone DNS : `@ A 75.2.60.5`, `www CNAME aqua-electrise-annecy.netlify.app.`, MX OVH (1, 5, 100), SPF OVH |
| Avis clients | Fiche Google « Aqua Electrise » | aucun avis stocké sur le site ; boutons vers Google (liens dans `src/content/entreprise.ts`) |
| Demandes de devis | Gmail de l'entreprise | envoi SMTP depuis kocak.electrique@gmail.com vers lui-même (voir « À faire ») |

## Décisions importantes (et pourquoi)

- **Netlify plutôt que Vercel** : l'offre gratuite de Vercel interdit l'usage commercial ; celle de Netlify l'autorise.
- **Dépôt public** : sur Netlify Free, un dépôt privé ne publie que les envois du propriétaire du compte. Public, les envois
  de Hasan et de Ramo sont tous publiés. Aucun secret n'est dans le code : les clés sont dans les variables Netlify.
- **Badge « Powered by Netlify »** en bas à droite : imposé sur l'offre gratuite (retirable seulement en payant). Ne pas
  le masquer par du code.
- **Avis via Google** : pas de système d'avis interne (ni base de données, ni modération). « Laisser un avis » ouvre la
  fenêtre de notation Google, « Voir nos avis » ouvre l'onglet Avis de Google Maps.
- **Thème clair / sombre** : automatique (suit l'appareil), avec un choix Auto / Clair / Sombre mémorisé. La scène 3D,
  le pied de page et l'avant/après restent sombres dans les deux thèmes.
- **Scène 3D** : maison procédurale en coupe (aucun modèle à télécharger), 8 phases au défilement : plan, cotes,
  fondations, murs, réseau d'eau, réseau électrique, finitions (douche vitrée, sanitaires, cuisine, salon, chambre), nuit.
- **Pièces jointes des devis** : photos allégées dans le navigateur (2000 px, JPEG), plafond 5,5 Mo par demande
  (Netlify limite une requête à 6 Mo).
- **Ne rien inventer** : aucun avis, chiffre, certification, assurance ou chantier fictif. Les chantiers actuels sont des
  **démos** (`demo: true`, exclus du sitemap). Les valeurs `[ENTRE CROCHETS]` sont à remplir avec de vraies informations.

## Ce qui est fait

- Site complet en ligne : accueil (hero, scène 3D, entreprise, interrupteur Eau / Courant, réalisations, avant / après,
  méthode, avis Google, estimation, devis), pages Plomberie et Électricité, portfolio, devis, estimation, pages légales.
- Coordonnées : 07 52 62 27 52, kocak.electrique@gmail.com, 33 rue de la Minoterie, Annecy-le-Vieux.
- Mentions légales avec Netlify comme hébergeur, politique de confidentialité (pas de cookie, thème mémorisé localement).
- Tests automatiques (`npm test`) et TypeScript strict (`npm run typecheck`).

## À faire

1. **Activer la réception des devis par Gmail** (le formulaire affiche « indisponible » tant que ce n'est pas fait) :
   validation en deux étapes + mot de passe d'application sur le compte Google de M. Kocak, puis variables
   `SMTP_UTILISATEUR` et `SMTP_MOT_DE_PASSE` dans Netlify (seul Hasan a accès à Netlify). Détail : `MISE-EN-LIGNE.md`, partie 4.
2. **Horaires** : le site annonce « Dépannage 24h/24, 7j/7 », la fiche Google indique lundi–vendredi 8 h–17 h. À harmoniser
   (`src/content/entreprise.ts`, champ `disponibilite`).
3. **Contenus réels** : photos de vrais chantiers (`public/chantiers/<slug>/` + `src/content/chantiers.ts`, passer `demo: false`),
   histoire de l'entreprise et qualifications (section « L'entreprise » de `src/app/page.tsx`), assurance décennale
   (mentions légales), zone d'intervention, logo d'origine en haute définition (SVG).
4. **Grille tarifaire** du simulateur (`src/content/tarifs.ts`, puis `validee: true`) : sans elle, le simulateur n'affiche aucun prix.

## Comment travailler (rappel)

1. Récupérer d'abord le travail de l'autre : **Pull origin** (GitHub Desktop) ou `git pull`.
2. Modifier, vérifier en local (`npm run dev`), lancer `npm run typecheck` et `npm test`.
3. **Commit** puis **Push origin** sur `main` : le site se met à jour en 2 à 4 minutes.
4. Pour un gros changement : branche + Pull Request, relue par l'autre avant fusion.
5. En cas de problème en ligne, seul Hasan peut revenir à une version précédente sur Netlify (Versions → publier une ancienne version).
