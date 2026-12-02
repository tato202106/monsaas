# Tunnel de vente — SaaS clé en main

Next.js 16 (App Router) · Supabase (Postgres) · Stripe Checkout · déploiement Vercel.

```
Landing animée (/)  →  /commencer : e-mail → 5 questions → offre conseillée + 3 offres
        →  Stripe Checkout  →  Merci (/merci, n° de commande)  →  Suivi (/suivi)
Admin : /admin — commandes, réponses au questionnaire, avancement, export CSV, /admin/configuration
```

Le client **paie d'abord**, puis vous lui livrez son site par e-mail. Une commande
abandonnée reste « en attente de paiement » : son e-mail est visible dans `/admin` pour le relancer.

## Le questionnaire

5 questions avant de proposer les offres : l'idée de SaaS, la cible (B2B / B2C), la façon de
vendre, le style visuel imaginé, les besoins au lancement. Selon les réponses, une offre est
**conseillée** (badge « Recommandée pour toi ») mais les 3 restent proposées.
L'e-mail et les réponses ne sont enregistrés **que si le client choisit une offre** ; vous les
retrouvez dans `/admin` → **Gérer** (et dans l'export CSV). Questions et règle de
recommandation : `lib/questionnaire.ts`.

Base existante : exécutez `supabase/migration-003-questionnaire.sql` dans Supabase.

## Personnaliser l'offre

Tout le contenu est dans **`lib/offres.ts`** : nom, titre, accroche, délai, avantages, étapes, sécurité, les 3 offres
(prix en centimes, fonctionnalités, badge « La plus populaire »), la FAQ, la garantie
et le message de la page de remerciement. Les prix ne sont lus que côté serveur :
un client ne peut pas les modifier.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/page.tsx` | Landing page (hero, offres, FAQ, garantie) |
| `app/commande/` | Étape 2 : récap de l'offre + champ e-mail |
| `app/api/commande/route.ts` | Enregistre la commande puis crée la session Stripe |
| `app/api/webhooks/stripe/route.ts` | Passe la commande à « payé » |
| `app/merci/page.tsx` | Page de remerciement |
| `app/admin/` + `app/api/admin/export` | Espace admin et export CSV |
| `supabase/schema.sql` | Table `commandes` |

---

## 1. Configurer la base de données (Supabase)

1. Créez un projet sur [supabase.com](https://supabase.com) (région Europe conseillée).
2. **SQL Editor → New query** : collez le contenu de `supabase/schema.sql` puis **Run**.
   Si vous aviez déjà créé la table avant l'ajout du suivi de commande, exécutez aussi
   `supabase/migration-002-suivi.sql` (sans danger si exécuté plusieurs fois).
   La table `commandes` est créée avec la sécurité RLS activée : personne ne peut la lire
   avec la clé publique, seul votre serveur y accède.
3. **Project Settings → API** (ou **API Keys**), notez :
   - l'URL du projet → `SUPABASE_URL`
   - la clé **service_role** (ou **secret**) → `SUPABASE_SERVICE_ROLE_KEY`
     ⚠️ Cette clé donne tous les droits : uniquement dans les variables d'environnement, jamais dans le code.

Vous pouvez aussi consulter les commandes dans **Table Editor → commandes**.

## 2. Configurer Stripe

### Clés
1. Créez un compte sur [stripe.com](https://stripe.com) et restez en **mode Test** pour commencer.
2. **Développeurs → Clés API** : copiez la **clé secrète** (`sk_test_…`) → `STRIPE_SECRET_KEY`.
   (La clé publiable n'est pas nécessaire : on utilise Stripe Checkout hébergé.)

### Produits
Deux possibilités :
- **Utiliser vos produits Stripe** (recommandé si vous les avez créés). Dans **Catalogue de
  produits**, créez un produit par offre avec un tarif **Ponctuel** en EUR. Copiez ensuite
  l'ID du tarif (`price_…`) dans `STRIPE_PRICE_ESSENTIEL`, `STRIPE_PRICE_PRO` et
  `STRIPE_PRICE_PREMIUM`. Le montant payé et enregistré est alors celui de Stripe :
  gardez le même prix dans `lib/offres.ts`, car c'est celui affiché sur le site.
- **Ne rien créer** : laissez ces variables vides. Le nom et le prix sont alors envoyés
  depuis `lib/offres.ts`.

⚠️ Les ID sont différents en mode Test et en mode Live.

### Webhook (indispensable pour passer les commandes à « payé »)
**En production :**
1. **Développeurs → Webhooks → Ajouter une destination / un endpoint**.
2. URL : `https://VOTRE-DOMAINE/api/webhooks/stripe`
3. Événements : `checkout.session.completed` et `checkout.session.async_payment_succeeded`.
4. Copiez le **secret de signature** (`whsec_…`) → `STRIPE_WEBHOOK_SECRET`.

**En local**, avec la [Stripe CLI](https://docs.stripe.com/stripe-cli) :
```bash
stripe login
```
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
La commande affiche un `whsec_…` à mettre dans `.env.local` (il est différent de celui de production).

### Reçu envoyé au client
**Paramètres → E-mails clients** : activez « Paiements réussis ». Stripe envoie alors
automatiquement un reçu à l'adresse saisie par le client.

### Tester un paiement
Carte `4242 4242 4242 4242`, date future quelconque, CVC quelconque.
Pour simuler un abandon : cliquez sur « ← » dans la page Stripe ; la commande reste « en attente ».

### Passer en réel
Activez votre compte Stripe, basculez en **mode Live**, remplacez `STRIPE_SECRET_KEY` par la
clé `sk_live_…`, créez le webhook en mode Live et mettez à jour `STRIPE_WEBHOOK_SECRET`.

## 3. Variables d'environnement

Copiez `.env.example` en `.env.local` et remplissez-le :

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` en local, `https://votre-domaine.fr` en production |
| `STRIPE_SECRET_KEY` | `sk_test_…` puis `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` |
| `STRIPE_PRICE_ESSENTIEL` | ID du tarif Stripe de l'offre Essentiel (`price_…`) — facultatif |
| `STRIPE_PRICE_PRO` | ID du tarif Stripe de l'offre Pro (`price_…`) — facultatif |
| `STRIPE_PRICE_PREMIUM` | ID du tarif Stripe de l'offre Premium (`price_…`) — facultatif |
| `SUPABASE_URL` | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | clé service_role |
| `ADMIN_PASSWORD` | mot de passe de `/admin` (long et unique) |
| `ADMIN_SESSION_SECRET` | chaîne aléatoire, ex. sortie de `openssl rand -hex 32` |

`.env.local` est ignoré par git : aucune clé n'est jamais commitée.

## 4. Lancer en local

```bash
npm install
```
```bash
npm run dev
```
Ouvrez http://localhost:3000 (et lancez `stripe listen` en parallèle).

## 5. Déployer sur Vercel

1. Importez le dépôt GitHub sur [vercel.com](https://vercel.com) (framework détecté : Next.js).
2. **Settings → Environment Variables** : ajoutez toutes les variables ci-dessus.
3. Déployez, puis créez le webhook Stripe de production avec l'URL Vercel (ou votre domaine)
   et mettez à jour `STRIPE_WEBHOOK_SECRET` + `NEXT_PUBLIC_SITE_URL`, puis redéployez.

## Suivi de commande

- Après le paiement, la page de remerciement affiche le **numéro de commande** (`CMD-XXXXXXXX`)
  et un bouton « Suivre ma commande ».
- Le client peut aussi cliquer sur l'onglet **« Suivre ma commande »** du site et saisir son numéro et son e-mail.
- Étapes : Commande reçue → En traitement → En cours de réalisation → Livrée.
  Libellés modifiables dans `ETAPES` (`lib/offres.ts`).
- Dans `/admin`, cliquez sur **Gérer** sur une commande pour changer l'étape et écrire un message
  au client. Le client le voit immédiatement. La page affiche aussi le lien de suivi à lui envoyer.

## Espace admin

`/admin` → mot de passe `ADMIN_PASSWORD`. Session de 12 h (cookie sécurisé, signé).
Tableau des commandes, filtres par statut, par offre et par avancement, total encaissé, export CSV
(séparateur `;`, s'ouvre directement dans Excel).
