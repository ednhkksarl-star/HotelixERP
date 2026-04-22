# Prisma + Supabase + Vercel – Guide de déploiement

Ce guide décrit comment connecter Mellia POS à **Supabase** (PostgreSQL) et déployer sur **Vercel**, en gardant **Prisma** comme ORM.

---

## 1. Supabase – Récupérer l’URL de connexion

1. Ouvre ton projet sur [Supabase Dashboard](https://supabase.com/dashboard) (ex. **EDN'HKK**).
2. Va dans **Project Settings** (icône engrenage) → **Database**.
3. Dans **Connection string**, choisis l’onglet **URI**.
4. Sélectionne **Session mode** (port **5432**) — recommandé pour Prisma (transactions, migrations).
5. Copie l’URL et remplace `[YOUR-PASSWORD]` par le mot de passe de la base (celui affiché une seule fois à la création du projet, ou réinitialisable dans **Database** → **Reset database password** si besoin).

**Important :** utilise **Session pooler**, pas "Direct connection". La connexion directe n’est souvent pas compatible IPv4 (erreur "Can't reach database server"). Le Session pooler utilise un host du type `aws-0-eu-west-1.pooler.supabase.com`.

Exemple (à adapter avec ton projet) :
```txt
postgresql://postgres.vmmxgotspykkewfbxhiy:[YOUR-PASSWORD]@aws-0-eu-west-1.pooler.supabase.com:5432/postgres
```

---

## 2. Configuration locale

1. À la racine du projet, crée un fichier **`.env.local`** (ou `.env`) à partir de `.env.example` :
   ```bash
   cp .env.example .env.local
   ```

2. Renseigne les variables :
   - **`DATABASE_URL`** : l’URL Supabase obtenue à l’étape 1.
   - **`NEXTAUTH_SECRET`** : une clé secrète (ex. `openssl rand -base64 32`).
   - **`NEXTAUTH_URL`** : `http://localhost:3000` en dev.

3. Appliquer le schéma Prisma sur Supabase (première fois) :
   ```bash
   npx prisma db push
   ```
   Ou, si tu utilises des migrations :
   ```bash
   npx prisma migrate deploy
   ```

4. (Optionnel) Peupler la base :
   ```bash
   npm run db:seed
   ```

5. Lancer l’app en local :
   ```bash
   npm run dev
   ```

---

## 3. Déploiement sur Vercel

### 3.1 Importer le projet

1. Va sur [vercel.com](https://vercel.com) et connecte ton dépôt Git (GitHub/GitLab/Bitbucket).
2. Importe le projet **mellia-pos**.
3. Vercel détecte Next.js ; garde les paramètres par défaut (Build Command : `npm run build`, Output : Next.js).

### 3.2 Variables d’environnement

Dans **Vercel** → ton projet → **Settings** → **Environment Variables**, ajoute :

| Variable           | Valeur                                                                 | Environnement   |
|--------------------|------------------------------------------------------------------------|-----------------|
| `DATABASE_URL`     | L’URL de connexion Supabase (Session mode, avec le vrai mot de passe)  | Production, Preview |
| `NEXTAUTH_SECRET`  | Même secret que en local (ou un nouveau, 32+ caractères)              | Production, Preview |
| `NEXTAUTH_URL`     | L’URL de ton app Vercel, ex. `https://mellia-pos.vercel.app`          | Production      |

Pour **Preview** (déploiements de branches), tu peux utiliser la même `DATABASE_URL` ou une base Supabase dédiée, et mettre `NEXTAUTH_URL` sur l’URL du preview (ex. `https://mellia-pos-xxx.vercel.app`).

### 3.3 Migrations avant le premier déploiement

La base Supabase doit déjà avoir le schéma (tables) avant que l’app tourne en prod. Deux options :

- **Option A** : exécuter une fois en local (avec `DATABASE_URL` pointant vers Supabase) :
  ```bash
  npx prisma db push
  # ou
  npx prisma migrate deploy
  ```
- **Option B** : ajouter un script de build qui applique les migrations sur Vercel (à utiliser avec précaution). Dans `package.json` :
  ```json
  "build": "prisma generate && prisma migrate deploy && next build"
  ```
  Cela nécessite que les migrations soient commitées dans le repo.

Après le premier déploiement, les builds suivants n’ont besoin que de `prisma generate` (déjà dans le script `build` actuel).

### 3.4 Déployer

- **Push sur la branche connectée** (souvent `main`) pour déclencher un déploiement.
- Ou **Redeploy** depuis le dashboard Vercel.

---

## 4. Vérifications

- **Supabase** : Table Editor ou SQL Editor pour confirmer que les tables existent.
- **Vercel** : onglet **Logs** / **Functions** en cas d’erreur (ex. timeout, erreur Prisma).
- **Auth** : se connecter avec un utilisateur seed sur l’URL de prod pour valider NextAuth.

---

## 5. Dépannage

| Problème | Piste de solution |
|----------|-------------------|
| `Can't reach database server` | Vérifier `DATABASE_URL`, mot de passe, et que tu utilises bien **Session mode** (5432). |
| Timeouts sur Vercel | Supabase (plan gratuit) peut avoir un cold start ; réessayer ou vérifier les limites du plan. |
| `PrismaClientInitializationError` | Vérifier que `prisma generate` est bien exécuté pendant le build (script `build` dans `package.json`). |
| NextAuth ne fonctionne pas en prod | Vérifier `NEXTAUTH_URL` (exactement l’URL du site Vercel) et `NEXTAUTH_SECRET` définis en variables d’env. |

---

En résumé : **Prisma** reste l’unique accès à la base ; **Supabase** fournit le PostgreSQL ; **Vercel** héberge l’app Next.js. Aucun changement de logique métier n’est nécessaire.
