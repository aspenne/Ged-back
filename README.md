# GED Backend - AdonisJS

API Backend pour l'application de Gestion Électronique de Documents (GED).

## 🚀 Technologies

- **AdonisJS 6** - Framework Node.js moderne
- **MySQL** - Base de données relationnelle
- **Lucid ORM** - ORM pour la gestion de la base de données
- **Auth avec Access Tokens** - Authentification par tokens

## 📋 Prérequis

- Node.js >= 18
- MySQL >= 5.7
- npm ou yarn

## ⚙️ Installation

1. Installer les dépendances :

```bash
npm install
```

2. Configurer la base de données dans `.env` :

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_DATABASE=ged_database
```

3. Créer la base de données MySQL :

```bash
mysql -u root -p
CREATE DATABASE ged_database;
```

4. Exécuter les migrations :

```bash
npm run migrate
```

5. Lancer le serveur de développement :

```bash
npm run dev
```

Le serveur sera accessible sur `http://localhost:3333`

## 📁 Structure du Projet

```
ged-back-2/
├── app/
│   ├── controllers/          # Contrôleurs de l'API
│   │   ├── auth_controller.ts
│   │   ├── categories_controller.ts
│   │   └── documents_controller.ts
│   ├── middleware/           # Middlewares personnalisés
│   └── models/              # Modèles de données
│       ├── user.ts
│       ├── category.ts
│       └── document.ts
├── config/                  # Fichiers de configuration
├── database/
│   └── migrations/          # Migrations de base de données
├── start/                   # Fichiers de démarrage
│   ├── routes.ts           # Définition des routes
│   └── kernel.ts           # Configuration des middlewares
└── uploads/                # Dossier pour les fichiers uploadés
```

## 🔌 API Endpoints

### Authentification

- `POST /api/register` - Créer un nouvel utilisateur

  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- `POST /api/login` - Se connecter

  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- `POST /api/logout` - Se déconnecter (authentification requise)

- `GET /api/me` - Obtenir les informations de l'utilisateur connecté (authentification requise)

### Catégories

- `GET /api/categories` - Lister toutes les catégories
- `POST /api/categories` - Créer une catégorie (authentification requise)
  ```json
  {
    "name": "Contrats"
  }
  ```
- `GET /api/categories/:id` - Obtenir une catégorie
- `PUT /api/categories/:id` - Mettre à jour une catégorie (authentification requise)
- `DELETE /api/categories/:id` - Supprimer une catégorie (authentification requise)

### Documents

- `GET /api/documents` - Lister tous les documents (avec recherche via paramètre `q`)

  ```
  GET /api/documents?q=contrat
  ```

- `POST /api/documents` - Créer un document (authentification requise)
  - Content-Type: `multipart/form-data`
  - Champs:
    - `file` (required): Le fichier à uploader
    - `title` (optional): Titre du document
    - `description` (optional): Description
    - `tags` (optional): Array de tags JSON
    - `categories` (optional): Array d'IDs de catégories JSON

- `GET /api/documents/:id` - Obtenir un document
- `PUT /api/documents/:id` - Mettre à jour un document (authentification requise)
- `DELETE /api/documents/:id` - Supprimer un document (authentification requise)

## 🔐 Authentification

L'API utilise des tokens d'accès Bearer. Après connexion ou inscription, incluez le token dans les requêtes :

```
Authorization: Bearer YOUR_TOKEN_HERE
```

## 🗄️ Schéma de Base de Données

### Table `users`

- id (primary)
- email (unique)
- password (hashed)
- created_at
- updated_at

### Table `categories`

- id (primary)
- name (unique)
- created_at
- updated_at

### Table `documents`

- id (primary)
- title
- description
- mime_type
- size
- url
- file_path
- tags (JSON)
- created_by (foreign key → users)
- created_at
- updated_at

### Table `document_categories` (pivot)

- document_id (foreign key → documents)
- category_id (foreign key → categories)

## 📝 Scripts disponibles

- `npm run dev` - Lancer le serveur en mode développement
- `npm run build` - Builder l'application pour la production
- `npm start` - Lancer le serveur en production
- `npm run migrate` - Exécuter les migrations
- `npm run migrate:fresh` - Réinitialiser et réexécuter toutes les migrations

## 🛠️ Configuration

Modifiez le fichier `.env` pour personnaliser :

- Port du serveur
- Configuration de la base de données
- APP_KEY (générer une clé aléatoire de 32 caractères)

## 📦 Dépendances principales

- `@adonisjs/core` - Framework core
- `@adonisjs/lucid` - ORM
- `@adonisjs/auth` - Système d'authentification
- `@adonisjs/cors` - Gestion CORS
- `mysql2` - Driver MySQL

## 🤝 Contribution

Ce projet est créé pour un usage éducatif dans le cadre d'un projet M2.
