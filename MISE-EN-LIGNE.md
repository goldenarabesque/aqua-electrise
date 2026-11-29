# Mise en ligne de aqua-electrise.fr

```
 Hasan (code)  ──push──▶  GitHub (dépôt privé)  ──▶  Netlify (héberge, gratuit)  ◀──  OVH (domaine aqua-electrise.fr)
                                                     se met à jour à chaque push       2 lignes DNS pointent vers Netlify
```

| Qui | Fait quoi | Durée |
| --- | --- | --- |
| **Hasan** (web maker) | Partie 1 : met le code sur GitHub · Partie 2 : crée le site sur Netlify | 15 min |
| **L'associé** (propriétaire du domaine) | Partie 3 : ajoute les lignes DNS chez OVH | 10 min |
| Les deux | Partie 4 : e-mails des devis · Partie 5 : vérifications | 20 min |

> **Dépôt public, compte Netlify de Hasan.** Le dépôt `goldenarabesque/aqua-electrise` est **public** : sur l'offre gratuite
> de Netlify, les envois de tous les collaborateurs (Hasan et Ramo) sont alors mis en ligne. Avec un dépôt privé, seuls les
> envois du propriétaire du compte Netlify le seraient. L'associé garde la main sur le domaine (OVH).

---

## Partie 1 — Hasan : mettre le code sur GitHub

1. Installer **GitHub Desktop** (desktop.github.com) et se connecter avec son compte GitHub.
2. **File → Add local repository…** → choisir le dossier du projet
   (`Téléchargements\aqua-electrise\aqua-electrise`, celui qui contient `package.json`).
3. GitHub Desktop répond que ce n'est pas encore un dépôt : cliquer sur **create a repository**.
   - Name : `aqua-electrise`
   - Git ignore : **None** (le projet a déjà son fichier `.gitignore`)
   - License : None → **Create repository**
4. Vérifier la liste des fichiers : **il ne doit y avoir ni `node_modules`, ni `.next`, ni `.data`, ni `.env.local`**
   (ils sont exclus automatiquement par `.gitignore`). `package-lock.json` doit, lui, être présent.
5. **Publish repository** → **Publish**.
6. Rendre le dépôt **public** : github.com → dépôt → **Settings → General → Danger Zone → Change visibility → Public**.
7. Inviter l'associé : **Settings → Collaborators → Add people** → son pseudo GitHub. Il pourra alors modifier et mettre en ligne.

Équivalent en ligne de commande :

```bash
git init
git add .
git commit -m "Première version du site"
git branch -M main
git remote add origin https://github.com/<ton-pseudo>/aqua-electrise.git
git push -u origin main
```

---

## Partie 2 — Hasan : créer le site sur Netlify

1. Aller sur **app.netlify.com** → **Sign up with GitHub** (offre **Free** : l'usage commercial est autorisé).
2. **Add new project → Import an existing project → GitHub** → autoriser Netlify → choisir le dépôt `aqua-electrise`.
3. Netlify lit `netlify.toml` : commande `npm run build`, Node 22, adresse du site et plafond des pièces jointes
   sont déjà réglés. **Ne rien changer** → **Deploy**.
4. Après 2 à 4 minutes, le site est en ligne sur une adresse provisoire (`quelque-chose.netlify.app`).
   Adresse retenue : **aqua-electrise-annecy.netlify.app** (`aqua-electrise.netlify.app` était déjà pris).
5. **Domain management → Add a domain** → saisir `aqua-electrise.fr` → **Verify** → **Add domain**.
   Netlify ajoute aussi `www.aqua-electrise.fr` et propose de gérer les DNS : **refuser**, les DNS restent chez OVH (Partie 3).
   Netlify affiche alors « Awaiting External DNS » : c'est normal tant que la Partie 3 n'est pas faite.

---

## Partie 3 — L'associé : relier le domaine chez OVH

Espace client OVH → **Web Cloud → Noms de domaine → aqua-electrise.fr → onglet « Zone DNS »**.

1. **Ligne du domaine nu** (sous-domaine vide) de type **A** : la **modifier** pour mettre la cible **`75.2.60.5`**
   (adresse du répartiteur de Netlify). Supprimer toute autre ligne **A** ou **AAAA** du domaine nu.
2. **Ligne `www`** de type **A** (cible `213.186.33.5`, la page d'attente OVH) : la **supprimer**, puis
   **Ajouter une entrée → CNAME** : sous-domaine `www`, cible `aqua-electrise-annecy.netlify.app.`
   (vérifier dans le récapitulatif que la cible est exactement `aqua-electrise-annecy.netlify.app.`, avec le point final).
3. **Ne pas toucher** aux lignes **MX**, **TXT** (SPF) et autres : elles servent aux e-mails.

| Type | Sous-domaine | Cible |
| --- | --- | --- |
| A | *(vide)* | `75.2.60.5` |
| CNAME | `www` | `aqua-electrise-annecy.netlify.app.` |

Ensuite : la prise en compte prend de quelques minutes à quelques heures. Dans Netlify (**Domain management**), les deux
domaines passent au vert et **le HTTPS (cadenas) est activé automatiquement**. Si le certificat tarde, cliquer sur
**HTTPS → Verify DNS configuration**.

---

## Partie 4 — Recevoir les demandes de devis par e-mail

Sans canal configuré, le formulaire de devis répond « service indisponible » (pour ne jamais perdre une demande en silence).
Le plus simple : **Resend** (offre gratuite), qui envoie chaque demande par e-mail avec les photos jointes.

1. Créer un compte sur **resend.com** → **Domains → Add domain** → `aqua-electrise.fr` (région Europe).
2. Resend affiche 2 à 4 lignes DNS (TXT et MX sur des sous-domaines du type `resend._domainkey` et `send`) :
   **l'associé les ajoute dans la zone DNS OVH**, telles quelles, puis **Verify** dans Resend.
3. Resend → **API Keys → Create API key** (droit « Sending access ») → copier la clé.
4. Netlify → **Project configuration → Environment variables → Add a variable** :

| Variable | Valeur |
| --- | --- |
| `RESEND_API_KEY` | la clé copiée (secrète : ne jamais la mettre dans le code ni sur GitHub) |
| `DEVIS_EMAIL_FROM` | `Site Aqua Electrise <devis@aqua-electrise.fr>` |
| `DEVIS_EMAIL_TO` | l'adresse de l'entreprise qui doit recevoir les demandes |
| `DEVIS_WEBHOOK_URL` | *(facultatif)* un webhook Discord pour être notifié sur le téléphone |

5. Netlify → **Deploys → Trigger deploy → Deploy project** pour prendre en compte les variables.

---

## Partie 5 — Vérifications après la mise en ligne

- [ ] `https://aqua-electrise.fr` et `https://www.aqua-electrise.fr` s'ouvrent, avec le cadenas
- [ ] La scène 3D se construit au défilement (et la coupe 2D s'affiche sur un vieux téléphone)
- [ ] **Demande de devis de test** avec une photo de téléphone : l'e-mail arrive bien chez l'entreprise
- [ ] Boutons « Laisser un avis sur Google » (fenêtre de notation) et « Voir nos avis Google »
- [ ] Mentions légales et politique de confidentialité à jour (téléphone, e-mail, assurance décennale…)
- [ ] `https://aqua-electrise.fr/sitemap.xml` répond
- [ ] Ajouter le site dans **Google Search Console** et mettre le lien du site sur la fiche Google de l'entreprise

---

## Mettre le site à jour ensuite

1. Hasan modifie le projet sur son PC et vérifie en local (`npm.cmd run dev`).
2. GitHub Desktop : écrire un résumé → **Commit to main** → **Push origin**.
3. Netlify reconstruit et publie automatiquement en 2 à 4 minutes (onglet **Deploys**).
   En cas de problème : **Deploys** → choisir une version précédente → **Publish deploy** (retour arrière immédiat).

---

## Coûts et limites

- **Netlify Free** : 0 €, usage commercial autorisé, quota mensuel. Si le quota était dépassé, le site serait mis en pause
  jusqu'au mois suivant, sans facturation surprise. Pour un site vitrine d'artisan, on en est très loin.
- **Domaine OVH** : à renouveler chez OVH (échéance actuelle : 29/11/2029).
- **Resend** : offre gratuite largement suffisante pour des demandes de devis.
- Pièces jointes : 5,5 Mo par demande sur Netlify ; les photos sont allégées automatiquement dans le navigateur.

## Plus tard : tout passer chez OVH ?

Possible avec un **VPS OVH** (Node.js 22, `npm ci && npm run build && npm start` derrière Nginx + HTTPS), au prix d'un
serveur à entretenir (mises à jour, certificats, sauvegardes). Voir la section Hébergement du `README.md`.
