# Historique du projet et état actuel

Ce fichier résume tout ce qui a été décidé pendant la création du site (novembre 2026), pour que quiconque reprend
le projet, humain ou Claude, sache où on en est. **À lire avant de modifier le site**, avec `CLAUDE.md`.

## Les personnes

| Qui | Rôle |
| --- | --- |
| **M. Kocak** | Dirigeant d'AQUA KOCAK ELECTRISE (plombier-électricien, Annecy). Reçoit les demandes de devis sur kocak.electrique@gmail.com. |
| **Hasan** (`goldenarabesque`) | Web maker : design, DA, charte, développement. Propriétaire du dépôt GitHub et du compte Netlify. |
| **Ramo** (`Ramoow`) | Collaborateur : propriétaire du domaine chez OVH, modifie et met en ligne le site lui-même. **N'a pas besoin de Netlify** (voir `CLAUDE.md`). |

## Où vit le site

| Élément | Où | Détail |
| --- | --- | --- |
| Site en ligne | https://aqua-electrise.fr | `www` redirige vers le domaine nu ; HTTPS Let's Encrypt automatique, HTTPS forcé |
| Code | github.com/goldenarabesque/aqua-electrise | dépôt **public**, branche `main` |
| Hébergement | Netlify (compte de Hasan, offre Free) | app `aqua-electrise-annecy` → aqua-electrise-annecy.netlify.app ; **chaque push sur `main` est publié** (15 crédits sur 300 par mois) |
| Domaine | OVH (compte de Ramo) | zone DNS : `@ A 75.2.60.5`, `www CNAME aqua-electrise-annecy.netlify.app.`, MX OVH (1, 5, 100), SPF OVH, **aucun AAAA** |
| Avis clients | Fiche Google « Aqua Electrise » | aucun avis stocké sur le site ; boutons vers Google (liens dans `src/content/entreprise.ts`) |
| Demandes de devis | Gmail de l'entreprise | envoi SMTP depuis kocak.electrique@gmail.com vers lui-même ; mot de passe d'application dans les variables Netlify |

## Décisions importantes (et pourquoi)

- **Netlify plutôt que Vercel** : l'offre gratuite de Vercel interdit l'usage commercial ; celle de Netlify l'autorise.
- **Offre Netlify Free conservée** : 300 crédits par mois, 15 par mise en ligne, d'où la règle de **regrouper les
  modifications** (voir `CLAUDE.md`). Passer à l'offre Personal (9 $/mois, 1 000 crédits) seulement si besoin : beaucoup
  d'envois pendant le remplissage du site, badge à retirer, ou moins de 60 crédits restants avant la fin du mois.
- **Dépôt public** : sur Netlify Free, un dépôt privé ne publie que les envois du propriétaire du compte. Public, les envois
  de Hasan et de Ramo sont tous publiés. Aucun secret n'est dans le code : les clés sont dans les variables Netlify.
- **Aucun enregistrement AAAA (IPv6) dans la zone OVH** : l'AAAA créé par défaut par OVH (`2001:41d0:301::29`) envoyait
  les visiteurs en IPv6 (iPhone en 4G, nombreuses box) vers la page « Site en construction » d'OVH, avec une alerte de
  certificat (« valide uniquement pour cluster129.hosting.ovh.net »). Supprimé le 29/11/2026. Ne jamais en rajouter ; si
  OVH réinitialise la zone, le supprimer de nouveau.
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
- **Ne rien inventer** : aucun avis, chiffre, certification, assurance ou chantier fictif. Le portfolio ne contient que de
  **vrais chantiers** avec photos (7 au 30/11/2026 : 3 en plomberie, 4 en électricité) ; les démos ont été supprimées.
- **Aucun emplacement « à compléter » affiché** (retirés le 29/11/2026) : une information inconnue reste vide et n'est pas
  affichée (lieu, année, matériaux des chantiers, photos sans texte). Les sections « Assurance professionnelle » et
  « Conception » des mentions légales ont été retirées en attendant de vraies informations.

## Ce qui est fait

- Site complet en ligne : accueil (hero, scène 3D, entreprise, interrupteur Eau / Courant, réalisations, avant / après,
  méthode, avis Google, estimation, devis), pages Plomberie et Électricité, portfolio, devis, estimation, pages légales.
- Coordonnées : 07 52 62 27 52, kocak.electrique@gmail.com, 33 rue de la Minoterie, Annecy-le-Vieux.
- Mentions légales avec Netlify comme hébergeur, politique de confidentialité (pas de cookie, thème mémorisé localement).
- **Réception des devis par Gmail active** : validation en deux étapes et mot de passe d'application sur le compte Google
  de M. Kocak, variables `SMTP_UTILISATEUR` et `SMTP_MOT_DE_PASSE` dans Netlify. Demande de test envoyée le 29/11/2026
  et acceptée par Gmail.
- Tests automatiques (`npm test`) et TypeScript strict (`npm run typecheck`).

## À faire

1. ~~Horaires~~ : décision du client (29/11/2026) : le site affiche « Joignable 24h/24, 7j/7 » (`disponibilite`). Restent des mentions
   « Dépannage 24h/24 » (slogan, hero, prestations, description) à aligner si besoin ; la fiche Google indique toujours lundi–vendredi 8 h–17 h.
2. **Contenus réels** : lieu, année et durée des chantiers (champs masqués tant qu'ils sont vides) et nouvelles photos de chantiers (`public/chantiers/<slug>/` + `src/content/chantiers.ts`),
   histoire de l'entreprise et qualifications (section « L'entreprise » de `src/app/page.tsx`), assurance décennale
   (à rajouter dans les mentions légales : assureur, n° de contrat, zone couverte), zone d'intervention, logo d'origine
   en haute définition (SVG).
3. **Grille tarifaire** du simulateur (`src/content/tarifs.ts`, puis `validee: true`) : sans elle, le simulateur n'affiche aucun prix.
4. **Passation complète à Ramo**, si un jour il reprend tout (dépôt GitHub et Netlify à son nom) : guide pas à pas
   dans `PASSATION.md`.

## Comment travailler (rappel)

1. Récupérer d'abord le travail de l'autre : **Pull origin** (GitHub Desktop) ou `git pull`.
2. Modifier, vérifier en local (`npm run dev`), lancer `npm run typecheck` et `npm test`.
3. **Commit** puis **Push origin** sur `main` : le site se met à jour en 2 à 4 minutes. Regrouper les changements :
   chaque mise en ligne coûte 15 crédits Netlify.
4. Pour un gros changement : branche + Pull Request, relue par l'autre avant fusion.
5. En cas de problème en ligne, seul Hasan peut revenir à une version précédente sur Netlify (Versions → publier une ancienne version).
