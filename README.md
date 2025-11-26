# 🗄️ GED API - Backend

API REST pour la Gestion Électronique de Documents (GED) développée avec AdonisJS 6 et MySQL.

## 🚀 Fonctionnalités

- 🔐 **Authentification JWT** - Connexion et inscription sécurisées
- 📄 **Gestion des documents** - CRUD complet avec upload de fichiers
- 🏷️ **Système de tags** - Relation many-to-many avec les documents
- 🔍 **Recherche avancée** - Recherche par titre et filtrage par tags
- 📁 **Stockage de fichiers** - Upload et gestion des fichiers
- 🛡️ **Sécurité** - CORS, validation des données, authentification

## �️ Technologies

- **AdonisJS** (6.18.0) - Framework Node.js
- **Lucid ORM** (21.6.1) - ORM pour base de données
- **MySQL** (3.15.3) - Base de données relationnelle
- **Vine** (3.0.1) - Validation des données
- **TypeScript** (5.8) - Typage statique

## 📋 Prérequis

- Node.js (version 20 ou supérieure)
- npm ou yarn
- MySQL (8.0 ou supérieure)
- Base de données MySQL créée

## 🔧 Installation

1. **Cloner le projet**

```bash
git clone <repository-url>
cd ged-back
```

2. **Installer les dépendances**

```bash
npm install
```

3. **Configurer l'environnement**

Créez un fichier `.env` à la racine du projet :

```env
TZ=UTC
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info
APP_KEY=<votre-clé-secrète>
NODE_ENV=development

# Base de données MySQL
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_DATABASE=ged_database
```

**Générer l'APP_KEY :**

```bash
node ace generate:key
```

4. **Créer la base de données**

Connectez-vous à MySQL et créez la base de données :

```sql
CREATE DATABASE ged_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

5. **Exécuter les migrations**

```bash
node ace migration:run
```

Cela créera les tables suivantes :

- `users` - Utilisateurs de l'application
- `tags` - Tags pour catégoriser les documents
- `documents` - Documents uploadés
- `document_tags` - Relation many-to-many entre documents et tags

## 🚀 Lancement

### Mode développement (avec HMR)

```bash
npm run dev
```

L'API sera accessible sur `http://localhost:3000`

### Mode production

1. **Build du projet**

```bash
npm run build
```

2. **Lancer le serveur**

```bash
npm start
```

## 📁 Structure du projet

```
ged-back/
├── app/
│   ├── controllers/         # Contrôleurs
│   │   ├── auth_controller.ts
│   │   ├── documents_controller.ts
│   │   └── tags_controller.ts
│   ├── models/              # Modèles Lucid
│   │   ├── user.ts
│   │   ├── document.ts
│   │   └── tag.ts
│   ├── middleware/          # Middleware
│   │   └── auth.ts
│   └── validators/          # Validation des données
├── database/
│   └── migrations/          # Migrations de base de données
│       ├── create_users_table.ts
│       ├── create_tags_table.ts
│       ├── create_documents_table.ts
│       └── create_document_tags_table.ts
├── start/
│   └── routes.ts            # Définition des routes
├── config/                  # Configuration
├── uploads/                 # Fichiers uploadés (créé automatiquement)
├── server.ts                # Point d'entrée
└── package.json
```

## 🌐 API Endpoints

### Authentification

#### Inscription

```http
POST /api/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

#### Connexion

```http
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "type": "bearer",
  "token": "oat_xxx...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

#### Déconnexion

```http
POST /api/logout
Authorization: Bearer {token}
```

#### Profil utilisateur

```http
GET /api/me
Authorization: Bearer {token}
```

### Documents

#### Lister les documents

```http
GET /api/documents?q=search_term&categoryId=1
Authorization: Bearer {token}

Response:
{
  "items": [
    {
      "id": "1",
      "title": "Document",
      "description": "Description",
      "filePath": "/uploads/file.pdf",
      "mimeType": "application/pdf",
      "tags": [
        {"id": 1, "name": "Important"}
      ],
      "createdAt": "2025-11-26T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

#### Créer un document

```http
POST /api/documents
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: [fichier]
title: Titre du document
description: Description (optionnel)
tags: [1, 2, 3]  // IDs des tags (JSON array)
```

#### Récupérer un document

```http
GET /api/documents/:id
Authorization: Bearer {token}
```

#### Mettre à jour un document

```http
PUT /api/documents/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "tags": [1, 2, 3]
}
```

#### Supprimer un document

```http
DELETE /api/documents/:id
Authorization: Bearer {token}
```

### Tags

#### Lister les tags

```http
GET /api/tags
Authorization: Bearer {token}

Response:
[
  {"id": 1, "name": "Important"},
  {"id": 2, "name": "Urgent"}
]
```

#### Créer un tag

```http
POST /api/tags
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Nouveau tag"
}
```

#### Récupérer un tag

```http
GET /api/tags/:id
Authorization: Bearer {token}
```

#### Mettre à jour un tag

```http
PUT /api/tags/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Nom modifié"
}
```

#### Supprimer un tag

```http
DELETE /api/tags/:id
Authorization: Bearer {token}
```

## 🗄️ Schéma de base de données

### Table `users`

- `id` (INT, PK, AUTO_INCREMENT)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, hashé)
- `full_name` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Table `tags`

- `id` (INT, PK, AUTO_INCREMENT)
- `name` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Table `documents`

- `id` (INT, PK, AUTO_INCREMENT)
- `user_id` (INT, FK → users)
- `title` (VARCHAR)
- `description` (TEXT, nullable)
- `file_path` (VARCHAR)
- `mime_type` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Table `document_tags` (pivot)

- `id` (INT, PK, AUTO_INCREMENT)
- `document_id` (INT, FK → documents)
- `tag_id` (INT, FK → tags)
- UNIQUE(`document_id`, `tag_id`)

## 🔐 Sécurité

- **Authentification JWT** - Tokens d'accès avec expiration
- **Hash des mots de passe** - Utilisation de bcrypt
- **CORS configuré** - Protection contre les attaques CSRF
- **Validation des données** - Validation stricte avec Vine
- **Relations de propriété** - Les utilisateurs ne peuvent accéder qu'à leurs propres documents

## �️ Scripts disponibles

- `npm run dev` - Mode développement avec HMR
- `npm start` - Lancer le serveur en production
- `npm run build` - Compiler le projet
- `npm test` - Lancer les tests
- `npm run lint` - Vérifier le code
- `npm run format` - Formater le code
- `npm run typecheck` - Vérifier les types TypeScript

## 🔧 Commandes Ace utiles

```bash
# Créer une migration
node ace make:migration create_table_name

# Exécuter les migrations
node ace migration:run

# Rollback des migrations
node ace migration:rollback

# Créer un contrôleur
node ace make:controller ControllerName

# Créer un modèle
node ace make:model ModelName

# Afficher les routes
node ace list:routes
```

## � Débogage

### Erreur de connexion à la base de données

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solutions :**

1. Vérifiez que MySQL est en cours d'exécution
2. Vérifiez les identifiants dans le fichier `.env`
3. Vérifiez que la base de données existe

### Erreur de migration

```
Migration failed
```

**Solutions :**

1. Supprimez les tables existantes
2. Relancez `node ace migration:run`
3. Vérifiez les logs pour plus de détails

### Le frontend ne peut pas se connecter

**Solutions :**

1. Vérifiez que le serveur écoute sur `0.0.0.0` et non `localhost`
2. Vérifiez que le port 3000 est ouvert
3. Désactivez temporairement le pare-feu pour tester
4. Vérifiez la configuration CORS dans `config/cors.ts`

## � Logs

Les logs sont disponibles dans la console en mode développement. En production, configurez un système de logging approprié.

## 🧪 Tests

```bash
npm test
```

Les tests utilisent Japa comme framework de test.

## 🚀 Déploiement

1. **Configurer les variables d'environnement** pour la production
2. **Build le projet** : `npm run build`
3. **Configurer MySQL** sur le serveur de production
4. **Exécuter les migrations** : `node ace migration:run --force`
5. **Démarrer le serveur** : `npm start`

## 🤝 Contribution

1. Créer une branche pour votre fonctionnalité
2. Commit vos changements
3. Push vers la branche
4. Ouvrir une Pull Request

## 📄 Licence

Ce projet est privé.

## 👨‍💻 Auteur

Développé avec ❤️ par l'équipe GED

---

**Version:** 0.0.0  
**Port par défaut:** 3000  
**Base de données:** MySQL 8.0+
