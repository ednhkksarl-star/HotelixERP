# HÔTELIX ERP

**ERP Hôtelier Premium – Exploitation Totale**

HÔTELIX ERP est une solution complète de gestion hôtelière conçue pour les hôtels 3–5 étoiles. Elle intègre la gestion des réservations (PMS), des chambres, du housekeeping, des actifs, des stocks, des ressources humaines, de la maintenance et des finances.

## Fonctionnalités Principales

-   **PMS (Property Management System)** : Gestion des réservations, check-in/out, facturation.
-   **Gestion des Chambres** : Statut en temps réel, tarifs, historique.
-   **Housekeeping** : Planning de nettoyage, checklists, validation.
-   **Actifs & Inventaire** : Suivi du mobilier et des équipements par chambre.
-   **Stock Central** : Gestion des stocks (linge, produits, restaurant).
-   **POS Restaurant** : Point de vente intégré pour le restaurant/bar.
-   **Maintenance** : Gestion des tickets d'incidents et maintenance préventive.
-   **Ressources Humaines** : Gestion des employés, plannings, paie.
-   **Finance** : Rapports financiers, clôture de caisse, audit.

## Stack Technique

-   **Frontend** : Next.js (App Router), React, Tailwind CSS
-   **Backend** : Next.js API Routes / Server Actions
-   **Base de Données** : PostgreSQL (via Supabase)
-   **ORM** : Prisma
-   **Authentification** : NextAuth.js
-   **Déploiement** : Vercel

## Installation & Démarrage

1.  **Cloner le projet**
2.  **Installer les dépendances**
    ```bash
    npm install
    ```
3.  **Configurer l'environnement**
    Copiez `.env.example` vers `.env.local` et configurez votre URL de base de données Supabase.
    ```bash
    cp .env.example .env.local
    ```
4.  **Synchroniser la base de données**
    ```bash
    npx prisma generate
    npx prisma db push
    ```
5.  **Lancer le serveur de développement**
    ```bash
    npm run dev
    ```

## Structure du Projet

-   `src/app` : Pages et API routes (Next.js App Router)
-   `src/components` : Composants React réutilisables
-   `src/lib` : Utilitaires et configuration (Prisma, Auth, etc.)
-   `prisma` : Schéma de base de données

## Déploiement sur Vercel

1.  Poussez le code sur GitHub/GitLab.
2.  Importez le projet dans Vercel.
3.  Configurez les variables d'environnement (`DATABASE_URL`, `NEXTAUTH_SECRET`, etc.).
4.  Déployez.

---
*Solution ERP Hôtelière Professionnelle – DRC*
