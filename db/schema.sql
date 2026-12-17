-- Schéma de base de données pour Gestion Interne des Prêts de Matériel
-- Wonderful & Co - Jour 1

-- Table des utilisateurs
CREATE TABLE utilisateurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    mot_de_passe TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'utilisateur',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table des équipements (matériel)
CREATE TABLE equipements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    description TEXT,
    type TEXT,
    etat TEXT DEFAULT 'disponible',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table des demandes de prêt
CREATE TABLE demandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    utilisateur_id INTEGER NOT NULL,
    equipement_id INTEGER NOT NULL,
    date_demande DATE NOT NULL,
    date_retour_prevue DATE NOT NULL,
    date_retour_effectuee DATE,
    statut TEXT DEFAULT 'en_attente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    FOREIGN KEY (equipement_id) REFERENCES equipements(id) ON DELETE CASCADE
);

-- Index pour optimiser les recherches
CREATE INDEX idx_utilisateurs_username ON utilisateurs(username);
CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);
CREATE INDEX idx_demandes_equipement ON demandes(equipement_id);
CREATE INDEX idx_demandes_utilisateur ON demandes(utilisateur_id);
CREATE INDEX idx_demandes_statut ON demandes(statut);