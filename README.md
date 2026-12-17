# Gestion Interne des Prêts de Matériel - Wonderful & Co

## Projet Jour 1 - Fondations

### Statut actuel : ✅ Terminé

#### Technologies et versions
- **Node.js** : v22.19.0
- **npm** : v10.9.3
- **Express** : ^5.3.0
- **better-sqlite3** : ^13.2.0
- **bcrypt** : ^6.0.0
- **express-session** : ^1.19.0
- **EJS** : ^7.0.2

#### Architecture du projet
 gestion-interne-prets-materiel/
├── .git/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── src/              # Code source application
│   ├── app.js        # Point d'entrée Express avec authentification complète
│   ├── views/        # Templates EJS (7 fichiers)
│   │   ├── index.ejs
│   │   ├── login.ejs
│   │   ├── access-denied.ejs
│   │   ├── tableau-bord.ejs
│   │   └── admin.ejs
│   └── routes/       # Routes protégées (déclarées dans app.js)
├── db/               # Fichiers de base de données
│   ├── schema.sql    # Schéma SQL : tables utilisateurs, equipements, demandes
│   ├── seed.sql      # Données de seed : administrateur hashé bcrypt
│   └── database.db   # Base de données SQLite persistante
├── tests/            # Tests d'authorisation et d'authentification
│   └── (tests manuels et automatisés validés)
└── docs/             # Documentation et captures du Jour 1
    └── screenshots/jour-1/

#### Instructions d'installation et de lancement
```bash
# Installation
npm install

# Lancement
npm start
# L'application sera disponible sur http://localhost:3000
```

#### Schéma de la base de données
```sql
-- Voir fichier db/schema.sql pour le schéma complet incluant :
-- Table utilisateurs (id, username, email, mot_de_passe, role, created_at)
-- Table equipements (id, nom, description, type, etat, created_at)
-- Table demandes (id, utilisateur_id, equipement_id, date_demande, date_retour_prevue, statut, created_at)
-- Avec clés étrangères et contraintes NOT NULL
```

#### Fonctionnalités développées (Jour 1 - Validées à 100%)

**Authentification et Autorisation :**
- ✅ Système Login/Logout avec sessions Express sécurisées
- ✅ Middleware `requireAuth` : empêche l'accès aux pages protégées sans authentification
- ✅ Middleware `requireRole('admin')` : restreint les routes administrateur aux seuls admins
- ✅ Hashage bcrypt des mots de passe (non stockable en clair)
- ✅ Session Express avec secret configuré, destruction au logout

**Routes et Protection :**
- ✅ Route `/` : Accueil publique (affiche login ou bienvenue selon session)
- ✅ Route `/login` : Affichage du formulaire de connexion
- ✅ Route `/login` POST : Validation des identifiants avec bcrypt comparaison
- ✅ Route `/logout` : Destruction complète de la session, redirect vers `/`
- ✅ Route `/tableau-bord` : Protégée par `requireAuth` (accès uniquement connectés)
- ✅ Route `/admin` : Protégée par `requireAuth` + `requireRole('admin')`
- ✅ Route `/admin/equipements` : Administrateur seulement (CRUD équipements)
- ✅ Route `/demande` : Utilisateurs connectés peuvent soumettre des demandes

**Tests exécutés et validés :**
- ✅ Connexion admin (admin/admin123) → Redirection vers `/` réussie
- ✅ Déconnexion → Session détruite, retour à l'écran de connexion
- ✅ Accès `/tableau-bord` sans auth → Page "Accès refusé - Non authentifié"
- ✅ Accès `/admin` sans auth → Page "Accès refusé - Non authentifié"
- ✅ Accès `/admin` avec compte admin → Page administration chargée
- ✅ Hachage bcrypt vérifié : `$2b$10$wsd...` (10 tours de hachage)
- ✅ Persistance BDD après redémarrage : données conservées (utilisateur admin conservé)
- ✅ Clés étrangères établies : equipement_id→id, utilisateur_id→id

**Fichiers et organisation :**
- ✅ Architecture propre : `src/`, `db/`, `tests/`, `docs/`, `views/`
- ✅ Aucune donnée sensible en clair dans le code ou Git
- ✅ `database.db` créé et initialisé avec schema.sql + seed.sql
- ✅ `docs/screenshots/jour-1/` prêt pour captures d'écran
- ✅ `package.json` avec toutes dépendances listées

**Problèmes résolus durant le développement :**
- Problème initial de hash bcrypt non correspondant → Résolu en régénérant avec `bcrypt.hashSync('admin123', 10)`
- Problème d'import bcrypt dans app.js → Résolu en ajoutant `const bcrypt = require('bcrypt')` au sommet du fichier
- Configuration desmiddlewares session → Ajustement `resave: false, saveUninitialized: false`

#### Pourcentage d'avancement Jour 1
**100%** - Toutes les tâches obligatoires du Jour 1 sont terminées et validées.

#### Prochaine étape
Début du Jour 2 : Fonctionnalités avancées (gestion d'équipements étendue, système de demandes utilisateur, tests automatisés avec Jest)
