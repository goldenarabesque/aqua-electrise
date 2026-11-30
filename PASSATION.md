# Passation complète du site à Ramo

Ce guide sert le jour où **Ramo devient seul propriétaire du site** : le dépôt GitHub et l'hébergement Netlify passent
à son nom. Aujourd'hui, les deux sont sur les comptes de Hasan.

> **Pour Claude** : si Ramo demande de « tout récupérer », de « reprendre le site à son nom » ou de faire la
> passation, suis ce guide **une étape à la fois** et attends qu'il confirme avant de passer à la suivante.
> Tu ne peux pas cliquer à leur place sur GitHub, Netlify, OVH ou Google : tu les guides. Ne lance rien sans
> l'accord de **Hasan et de Ramo** : les étapes 2 et 5 se font à deux.

**Durée** : environ 1 heure, idéalement ensemble (en appel ou côte à côte).
**Coupure du site** : quelques minutes au maximum, à l'étape 5.
**Crédits** : environ 30 crédits sur le nouveau compte Netlify de Ramo (2 mises en ligne), 0 sur celui de Hasan.

---

## Ce qui change, ce qui ne change pas

| Élément | Aujourd'hui | Après la passation |
| --- | --- | --- |
| Code du site (GitHub) | `goldenarabesque/aqua-electrise` (Hasan) | `Ramoow/aqua-electrise` (Ramo) |
| Hébergement (Netlify) | compte de Hasan, projet `aqua-electrise-annecy` | compte de Ramo, nouveau projet |
| Domaine aqua-electrise.fr (OVH) | compte de Ramo | **inchangé**, seule la ligne `www` change |
| Réception des devis (Gmail) | kocak.electrique@gmail.com | **inchangé**, avec un nouveau mot de passe d'application |
| Avis Google, fiche Google | M. Kocak | **inchangé** |
| Accès du Claude de Ramo | jeton GitHub créé par Hasan | accès direct par le compte GitHub de Ramo, plus de jeton |

---

## Avant de commencer

- [ ] Hasan et Ramo sont d'accord et disponibles en même temps.
- [ ] M. Kocak est joignable 5 minutes pour l'étape 3 (Gmail).
- [ ] Sur le compte GitHub de Ramo, il n'existe **aucun dépôt nommé `aqua-electrise`** (ni copie, ni « fork »).
      Sinon GitHub refuse le transfert : le supprimer ou le renommer d'abord.
- [ ] Personne ne met le site en ligne pendant la passation (de l'étape 2 à la fin de l'étape 5).
- [ ] **On ne supprime rien avant l'étape 7** : l'ancien projet Netlify de Hasan sert de roue de secours.

---

## Étape 1 : Ramo crée son compte Netlify (Ramo, 5 min)

1. Aller sur **netlify.com** → **Sign up** → **Sign up with GitHub**, avec le compte **Ramoow**.
2. Choisir l'offre gratuite (**Free**).

---

## Étape 2 : transférer le dépôt GitHub (Hasan, puis Ramo, 5 min)

**Hasan :**
1. Ouvrir **github.com/goldenarabesque/aqua-electrise** → onglet **Settings**.
2. Tout en bas de la page, zone rouge **Danger Zone** → **Transfer**.
3. Nouveau propriétaire : **`Ramoow`**. Recopier le nom du dépôt pour confirmer, puis valider.

**Ramo :**
4. Ouvrir l'e-mail de GitHub et **accepter le transfert dans les 24 heures**. Passé ce délai, l'invitation expire et
   Hasan doit recommencer.

**Résultat :** le dépôt devient **`Ramoow/aqua-electrise`**. Les anciens liens redirigent automatiquement vers le
nouveau. Le site reste en ligne, mais il ne se met plus à jour tant que l'étape 4 n'est pas finie : c'est normal.

> Hasan ne doit **jamais recréer** de dépôt `aqua-electrise` sur son compte : ça casserait les redirections.

---

## Étape 3 : nouveau mot de passe Gmail pour les devis (M. Kocak, 5 min)

Le mot de passe actuel est enregistré en secret dans le Netlify de Hasan : personne ne peut le relire. Il en faut un
nouveau pour le Netlify de Ramo.

1. M. Kocak va sur **myaccount.google.com** → **Sécurité**. La validation en deux étapes est déjà activée.
2. Il cherche **« Mots de passe des applications »** (en haut de la page, avec la loupe).
3. Il crée un mot de passe nommé **`Netlify Ramo`** et copie le code de **16 lettres**.
4. Il le donne à Ramo **en privé** (message écrit ou de vive voix). **Jamais en capture d'écran ni dans un groupe.**

---

## Étape 4 : recréer le site dans le Netlify de Ramo (Ramo, 15 min)

1. Netlify → **Add new project** → **Import an existing project** → **GitHub**.
   Autoriser l'app Netlify sur le compte **Ramoow** si c'est demandé, puis choisir **`aqua-electrise`**.
2. **Nom du projet** : en choisir un libre, par exemple `aqua-electrise-ramo`. **Le noter : il sert à l'étape 5.**
   (`aqua-electrise-annecy` est encore pris par l'ancien projet de Hasan.)
3. **Réglages de build** : ne rien changer. Netlify les lit tout seul dans `netlify.toml` (`npm run build`, Node 22).
4. Lancer le premier déploiement (**Deploy**).
5. Réglages du projet → **Environment variables** (parfois appelées **Keys and secrets**) → ajouter ces deux clés,
   et seulement celles-là :

   | Clé | Valeur |
   | --- | --- |
   | `SMTP_UTILISATEUR` | `kocak.electrique@gmail.com` |
   | `SMTP_MOT_DE_PASSE` | le code de 16 lettres de l'étape 3, **coché comme secret** |

6. **Deploys** → **Trigger deploy** → **Deploy project**, pour que le site prenne en compte les clés.
7. Dans les réglages du projet, vérifier que **Project visibility** est sur **Public**. Sinon, les visiteurs
   tombent sur une page de connexion Netlify.
8. **Tester** sur `https://<nom-du-projet>.netlify.app` :
   - [ ] le site s'affiche (accueil, scène 3D, pages Plomberie et Électricité) ;
   - [ ] une demande de test envoyée depuis la page **Devis** affiche « Merci, c'est reçu » ;
   - [ ] M. Kocak la reçoit sur son Gmail. Sinon, regarder dans « Messages envoyés » ou « Tous les messages ».

**On ne passe pas à l'étape 5 tant que ces trois cases ne sont pas cochées.**

---

## Étape 5 : basculer le domaine (Hasan et Ramo ensemble, 10 min)

C'est le seul moment où le site peut être coupé, quelques minutes.

1. **Hasan** : dans son Netlify, projet `aqua-electrise-annecy` → **Domain management** → retirer
   **aqua-electrise.fr** et **www.aqua-electrise.fr** (menu **Options** → **Remove domain**).
2. **Ramo** : dans son Netlify, son projet → **Domain management** → **Add a domain** → `aqua-electrise.fr`.
   Accepter l'ajout de `www`. Si Netlify propose de gérer le DNS chez lui, **refuser** : le DNS reste chez OVH.
   Si Netlify demande de prouver qu'il possède le domaine (ligne **TXT** `netlify-challenge`), ajouter cette ligne
   dans OVH comme indiqué, puis la supprimer une fois validé.
3. **Ramo, sur OVH** : Domaines → aqua-electrise.fr → **Zone DNS** → modifier **uniquement** la ligne `www` :

   | Sous-domaine | Type | Cible (avant) | Cible (après) |
   | --- | --- | --- | --- |
   | `www` | CNAME | `aqua-electrise-annecy.netlify.app.` | `<nom-du-projet>.netlify.app.` (avec le point final) |

   **Ne pas toucher** au reste : `@ A 75.2.60.5`, les trois MX, le SPF.
   **Aucune ligne AAAA** : si OVH en a remis une, la supprimer. Sinon, les visiteurs en IPv6 tombent sur la page
   « Site en construction » d'OVH.
4. Netlify → **Domain management** → **HTTPS** → **Verify DNS configuration**, puis **Provision certificate**.
   Le certificat arrive en quelques minutes (parfois jusqu'à une heure). Laisser **Force HTTPS** activé.
5. **Tester**, de préférence en navigation privée et sur un téléphone en 4G :
   - [ ] **https://aqua-electrise.fr** s'ouvre sans alerte de sécurité ;
   - [ ] **https://www.aqua-electrise.fr** redirige vers aqua-electrise.fr ;
   - [ ] la page **Devis** fonctionne.

**En cas de problème** : Hasan rajoute le domaine dans son ancien projet, et Ramo remet la ligne `www` sur
`aqua-electrise-annecy.netlify.app.`. Le site revient comme avant, et on cherche la cause à tête reposée.

---

## Étape 6 : donner l'accès au Claude de Ramo (Ramo, 5 min)

Le dépôt étant à lui, son Claude n'a plus besoin du jeton de Hasan.

1. Sur **github.com/settings/installations** (compte Ramoow) → app **Claude** → **Configure** →
   **Repository access** → ajouter **aqua-electrise** → **Save**.
   Si l'app Claude n'apparaît pas, la connecter depuis Claude (réglages, partie GitHub) en choisissant le dépôt.
2. Dans une nouvelle conversation, il demande à son Claude :
   > Ajoute le dépôt Ramoow/aqua-electrise, crée une branche test/ramo avec un fichier TEST-RAMO.md, envoie-la avec
   > [skip netlify] dans le message de commit, puis supprime la branche.
3. Si ça refuse encore, il crée son **propre** jeton : **github.com/settings/personal-access-tokens** →
   **Generate new token** → propriétaire **Ramoow**, dépôt **aqua-electrise** uniquement, permission
   **Contents : Read and write**, expiration 90 jours. Il le garde pour lui et ne le met jamais dans un fichier
   du dépôt.

---

## Étape 7 : nettoyage (seulement quand tout marche)

- [ ] **Hasan, Netlify** : supprimer l'ancien projet `aqua-electrise-annecy` (réglages du projet → tout en bas,
      **Delete project**).
- [ ] **Hasan, GitHub** : supprimer le jeton créé pour Ramo (**github.com/settings/personal-access-tokens** →
      `aqua-electrise-ramo` → **Delete**).
- [ ] **M. Kocak, Google** : dans « Mots de passe des applications », **révoquer l'ancien** mot de passe, celui du
      Netlify de Hasan. Garder `Netlify Ramo`.
- [ ] **Ramo, GitHub** : s'il veut que Hasan puisse encore aider, vérifier qu'il est dans **Settings →
      Collaborators**, et l'ajouter sinon.
- [ ] **Hasan, GitHub Desktop** : sa copie locale suit la redirection, mais pour être propre, il peut la supprimer
      ou la recloner depuis `Ramoow/aqua-electrise`.

---

## Étape 8 : mettre la documentation à jour (Claude de Ramo)

Ramo demande à son Claude :

> La passation est terminée. Mets à jour CLAUDE.md, HISTORIQUE.md, MISE-EN-LIGNE.md et README.md : le dépôt est
> Ramoow/aqua-electrise, Netlify est sur le compte de Ramo (projet `<nom-du-projet>`), la ligne www pointe vers
> `<nom-du-projet>.netlify.app`, il n'y a plus de jeton, et c'est Ramo qu'il faut contacter pour Netlify.
> Retire l'encadré « Ramo n'a pas besoin d'accès à Netlify ». Envoie avec [skip netlify] dans le message de commit.

---

## Récapitulatif

| # | Qui | Quoi | Fait |
| --- | --- | --- | --- |
| 1 | Ramo | Compte Netlify (Sign up with GitHub) | ☐ |
| 2 | Hasan → Ramo | Transfert du dépôt GitHub, accepté sous 24 h | ☐ |
| 3 | M. Kocak | Nouveau mot de passe d'application Gmail | ☐ |
| 4 | Ramo | Nouveau projet Netlify, 2 clés SMTP, visibilité Public, tests | ☐ |
| 5 | Hasan + Ramo | Domaine retiré puis ajouté, `www` changé sur OVH, HTTPS, tests | ☐ |
| 6 | Ramo | Accès de son Claude au dépôt | ☐ |
| 7 | Hasan, M. Kocak | Suppression de l'ancien projet, du jeton et de l'ancien mot de passe | ☐ |
| 8 | Claude de Ramo | Documentation à jour | ☐ |
