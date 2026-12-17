const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    port: 5432,
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || '',
    database: process.env.POSTGRES_DB || 'gestion_interne'
});

client.connect();

const queries = [
    `-- Table des utilisateurs`,
    `CREATE TABLE IF NOT EXISTS utilisateurs (\n        id SERIAL PRIMARY KEY,\n        username VARCHAR(50) NOT NULL UNIQUE,\n        email VARCHAR(100) NOT NULL UNIQUE,\n        mot_de_passe TEXT NOT NULL,\n        role VARCHAR(20) NOT NULL DEFAULT 'utilisateur',\n        created_at TIMESTAMP DEFAULT NOW()\n    );`,
    ``,
    `-- Table des équipements`,
    `CREATE TABLE IF NOT EXISTS equipements (\n        id SERIAL PRIMARY KEY,\n        nom VARCHAR(100) NOT NULL,\n        description TEXT,\n        type VARCHAR(50),\n        etat VARCHAR(20) DEFAULT 'disponible',\n        created_at TIMESTAMP DEFAULT NOW()\n    );`,
    ``,
    `-- Table des demandes de prêt`,
    `CREATE TABLE IF NOT EXISTS demandes (\n        id SERIAL PRIMARY KEY,\n        utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,\n        equipement_id INTEGER NOT NULL REFERENCES equipements(id) ON DELETE CASCADE,\n        date_demande DATE NOT NULL,\n        date_retour_prevue DATE NOT NULL,\n        date_retour_effectuee DATE,\n        statut VARCHAR(20) DEFAULT 'en_attente',\n        created_at TIMESTAMP DEFAULT NOW()\n    );`,
    ``,
    `-- Index pour performances`,
    `CREATE INDEX IF NOT EXISTS idx_utilisateurs_username ON utilisateurs(username);`,
    `CREATE INDEX IF NOT EXISTS idx_utilisateurs_email ON utilisateurs(email);`,
    `CREATE INDEX IF NOT EXISTS idx_demandes_equipement ON demandes(equipement_id);`,
    `CREATE INDEX IF NOT EXISTS idx_demandes_utilisateur ON demandes(utilisateur_id);`,
    `CREATE INDEX IF NOT EXISTS idx_demandes_statut ON demandes(statut);`
];

client.query(queries.join('\n'), (err, res) => {
    if (err) {
        console.error('Erreur setup BD:', err);
        process.exit(1);
    }
    console.log('✅ Base de données PostgreSQL configurée avec succès');
    console.log('Tables créées :');
    res.rows.forEach(r => console.log('  - Table vérifiée'));
    client.end();
});
