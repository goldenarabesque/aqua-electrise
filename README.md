# Aqua Electrise — site vitrine

Site de **AQUA KOCAK ELECTRISE** (nom commercial *Aqua Electrise*), plombier et électricien à Annecy.
Direction artistique : « Coupe technique » (Industrial Luxury), dans la charte bleu / jaune / noir.

**Stack** : Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Three.js + React Three Fiber + Drei · GSAP ScrollTrigger · Lenis · Zod.

---

## 1. Démarrer

Il faut **Node.js 20.9 ou plus récent**.

```bash
npm install
cp .env.example .env.local      # puis compléter si besoin
npm run dev                      # http://localhost:3000
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | build de production (vérifie aussi tout le TypeScript) |
| `npm start` | lance le build de production |
| `npm test` | tests automatiques : estimation, validation du devis, anti-spam, fichiers, API |
| `npm run typecheck` | vérification TypeScript seule |

Pour tester le simulateur avec des **tarifs fictifs** en local : `NEXT_PUBLIC_TARIFS_DEMO=1` dans `.env.local`
(ignoré en production).

---

## 2. Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Hero, scène 3D au scroll, entreprise, expertises (interrupteur Eau / Courant), chantiers, avant / après, méthode, avis Google, estimation, devis |
| `/expertises/plomberie`, `/expertises/electricite` | pages métier (SEO local) |
| `/realisations` | portfolio filtrable (`?categorie=plomberie`) |
| `/realisations/[slug]` | page chantier : photo, matériaux, détails, avant / après, galerie plein écran |
| `/estimation` | simulateur d'estimation indicative |
| `/devis` | demande de devis en 3 étapes avec photos et documents |
| `/mentions-legales`, `/politique-de-confidentialite` | pages légales |
| `/sitemap.xml`, `/robots.txt` | générés automatiquement |

---

## 3. Où modifier le contenu

Tout le contenu est dans `src/content/`, **pas besoin de toucher aux composants** :

| Fichier | Contenu |
| --- | --- |
| `entreprise.ts` | coordonnées, infos légales, zone d'intervention, hébergeur, identifiant de la fiche Google (avis) |
| `expertises.ts` | métiers et prestations (modules maçonnerie, peinture… prêts mais désactivés : `actif: false`) |
| `chantiers.ts` | portfolio |
| `tarifs.ts` | grille tarifaire du simulateur |
| `phases.ts` | textes des 8 phases de la scène 3D |

Les valeurs entre crochets **[COMME CECI]** sont des emplacements à remplir.

---

## 4. ✅ À compléter avant la mise en ligne

Informations déjà renseignées depuis le registre public (à vérifier sur le Kbis) : raison sociale, SAS au capital de 5 000 €,
SIREN / SIRET, RCS, TVA, adresse du siège (33 rue de la Minoterie, Annecy-le-Vieux), président.

À fournir par l'entreprise :

- [x] **Téléphone** (07 52 62 27 52) et **e-mail** (kocak.electrique@gmail.com) — `entreprise.ts`
- [ ] **Zone d'intervention** et codes postaux couverts — `entreprise.ts`
- [ ] **Logo d'origine** en haute définition (SVG idéalement) — l'actuel est détouré depuis une capture
- [ ] **Photos** : à placer dans `public/chantiers/<slug>/` puis renseigner `src` dans `chantiers.ts`
- [ ] **Vrais chantiers** (passer `demo: false`) — les chantiers DÉMO sont exclus du sitemap et non indexés
- [ ] **Grille tarifaire** validée (`tarifs.ts`, puis `validee: true`) — sans elle, le simulateur n'affiche aucun prix
- [ ] **Assurance décennale** (assureur, n° de contrat, zone) — page mentions légales
- [ ] **Hébergeur** : Netlify est déjà renseigné (`entreprise.ts`) — revérifier l'adresse sur netlify.com le jour de la mise en ligne
- [ ] Histoire de l'entreprise, qualifications réelles — section « L'entreprise » de `src/app/page.tsx`
- [ ] Nom du concepteur du site et date de mise en ligne — pages légales
- [ ] `NEXT_PUBLIC_SITE_URL` : déjà réglé sur `https://aqua-electrise.fr` dans `netlify.toml`
- [ ] Canal de réception des devis (voir § 5)
- [ ] Horaires : la fiche Google indique lun.–ven. 8 h–17 h, le site annonce « Dépannage 24h/24 » — à harmoniser

Aucun avis client, chiffre, certification ou assurance n'a été inventé.

---

## 5. Réception des demandes de devis

La route `POST /api/devis` :

1. limite à 5 envois / 10 min par IP, vérifie un **champ piège** invisible et un **délai minimal** (anti-robots, sans cookie ni service tiers) ;
2. valide chaque champ (schéma Zod partagé avec le formulaire) ;
3. contrôle les pièces jointes : 5 fichiers, 8 Mo chacun, 25 Mo au total (**5,5 Mo sur Netlify**, réglé par `NEXT_PUBLIC_ENVOI_MAX_MO`), **type réel vérifié** (JPG, PNG, WEBP, HEIC, PDF).
   Les photos JPG / PNG / WEBP sont **allégées dans le navigateur** avant l'envoi (2000 px, JPEG 82 %) : une photo de téléphone passe d'environ 5 Mo à 0,5 Mo ;
4. transmet la demande par **un ou plusieurs canaux** configurés dans `.env.local` :

| Canal | Variables | Usage |
| --- | --- | --- |
| Supabase | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET` | stockage sécurisé (exécuter `supabase/schema.sql` une fois) |
| **Gmail** (utilisé) | `SMTP_UTILISATEUR`, `SMTP_MOT_DE_PASSE` (+ `DEVIS_EMAIL_TO` facultatif) | la demande part du Gmail de l'entreprise vers lui-même, avec les photos ; « Répondre » écrit au client |
| E-mail (Resend) | `RESEND_API_KEY`, `DEVIS_EMAIL_FROM`, `DEVIS_EMAIL_TO` | alternative à Gmail |
| Webhook | `DEVIS_WEBHOOK_URL` | notification Discord, Make, Zapier, n8n… |

En développement, sans canal, les demandes sont enregistrées dans `.data/demandes/`.
En production, **sans canal configuré le formulaire répond « indisponible »** plutôt que de perdre la demande.

---

## 6. Avis clients (Google)

Le site ne collecte pas d'avis lui-même : la section « Avis clients » de l'accueil (et le lien du pied de page) renvoie vers la **fiche Google** de l'entreprise.

- **Laisser un avis sur Google** ouvre directement la fenêtre de notation (`search.google.com/local/writereview?placeid=…`).
- **Voir nos avis Google** ouvre Google Maps directement sur l'onglet « Avis » de la fiche.
- Les deux liens sont dans `avisGoogle` (`src/content/entreprise.ts`), avec un lien de secours en commentaire (fiche « Aqua Electrise », 33 rue de la Minoterie).
- Aucun avis n'étant affiché sur le site, il n'y a ni base de données ni modération à gérer.

---

## 7. Hébergement : Netlify

Le guide pas à pas (GitHub → Netlify → domaine OVH) est dans **`MISE-EN-LIGNE.md`**.

- `netlify.toml` règle déjà la commande de build, Node 22, l'adresse du site et le plafond des pièces jointes.
- L'offre gratuite de Netlify autorise l'usage commercial ; chaque `push` sur la branche `main` redéploie le site.
- Netlify limite une requête à 6 Mo : d'où le plafond de 5,5 Mo par demande de devis (photos allégées automatiquement).
- Autre option : un **serveur Node** (VPS) avec `npm ci && npm run build && npm start` derrière HTTPS (port 3000 par défaut).

---

## 8. La scène 3D

- `src/components/three/maison.ts` : maison procédurale en coupe, **aucun fichier à télécharger** (textures béton, carrelage,
  parquet et ardoise dessinées dans le navigateur). 8 phases : plan, cotes, fondations, murs, réseau d'eau, réseau électrique
  (tableau, câbles, prises, luminaires), toiture + menuiseries + finitions (douche à l'italienne vitrée, vasque, WC suspendu,
  cuisine, salon, chambre), puis la nuit (lumières allumées, jet de la douche animé). Chaque phase se construit pendant 60 %
  de son défilement, caméra fixe, puis la caméra rejoint le plan suivant. Testée avec three r180.
- `src/components/three/ChantierScene.tsx` : intégration React Three Fiber, éclairage d'environnement (reflets du chrome et du verre),
  annotations HTML projetées sur leur point 3D.
- `src/components/accueil/Construction.tsx` : section collante de 700 vh, progression par GSAP ScrollTrigger.
- **Repli automatique** (coupe 2D en SVG) si : `prefers-reduced-motion`, économiseur de données, moins de 4 cœurs ou 4 Go de RAM,
  ou WebGL indisponible. La boucle de rendu s'arrête quand la section n'est pas à l'écran.
- Pour un modèle Blender : exporter en GLB compressé (Draco), le charger avec `useGLTF` (Drei) et réutiliser la logique `animer(p, temps)`.

---

## 9. Thème clair / sombre

- **Automatique par défaut** : le site suit le réglage de l'appareil (`prefers-color-scheme`), et change tout seul si le téléphone passe en mode sombre le soir.
- Le visiteur peut choisir **Auto / Clair / Sombre** : bouton dans l'en-tête, et sélecteur détaillé dans le menu mobile. Le choix est mémorisé dans son navigateur (`localStorage`, clé `ae-theme`).
- Un petit script dans `<head>` (`src/lib/theme.ts`) pose le thème avant l'affichage : aucun flash.
- Les couleurs des deux thèmes sont dans `src/app/globals.css` (`[data-theme='dark']` / `[data-theme='light']`). Un élément peut garder l'ambiance sombre avec `data-theme="dark"` : c'est le cas de la scène 3D, du pied de page, de l'avant/après et des emplacements photo.
- `text-encre` / `bg-papier` : couleurs fixes, pour le texte sur fond jaune ou les éléments qui ne doivent pas s'inverser.

---

## 10. Accessibilité, performances, RGPD

- Navigation clavier complète, lien d'évitement, focus visibles, `aria-pressed` / `aria-current`, messages d'erreur reliés aux champs.
- Animations désactivées avec « mouvement réduit » (Lenis, GSAP, 3D).
- Polices auto-hébergées par Next (aucune requête vers Google), aucun cookie, aucun traceur → pas de bandeau cookies nécessaire.
  Les boutons d'avis ouvrent Google dans un nouvel onglet : rien n'est chargé depuis Google tant qu'on ne clique pas.
- SEO local : métadonnées par page, données structurées `Plumber` / `Electrician`, sitemap, Open Graph.
- En-têtes de sécurité dans `next.config.ts`.
