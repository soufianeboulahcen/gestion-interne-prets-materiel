const { Client } = require('pg');
const BetterSqlite3 = require('better-sqlite3');

const sqlite = new BetterSqlite3('database.db');
const pg = new Client({ host: 'localhost', port: 5432, user: 'postgres', database: 'gestion_interne' });

async function migrate() {
    await pg.connect();

    // Migrer les utilisateurs
    const users = sqlite.prepare('SELECT * FROM utilisateurs').all();
    const userValues = users.map(u => [u.username, u.email, u.mot_de_passe, u.role]);
    for (const values of userValues) {
        await pg.query('INSERT INTO utilisateurs (username, email, mot_de_passe, role) VALUES ($1, $2, $3, $4)', values);
    }
    console.log('Utilisateurs migrés:', users.length);

    // Migrer les equipements
    const equipements = sqlite.prepare('SELECT * FROM equipements').all();
    const eqValues = equipements.map(e => [e.nom, e.description, e.type, e.etat]);
    for (const values of eqValues) {
        await pg.query('INSERT INTO equipements (nom, description, type, etat) VALUES ($1, $2, $3, $4)', values);
    }
    console.log('Équipements migrés:', equipements.length);

    // Migrer les demandes
    const demandes = sqlite.prepare('SELECT * FROM demandes').all();
    const demValues = demandes.map(d => [d.utilisateur_id, d.equipement_id, d.date_demande, d.date_retour_prevue, d.statut]);
    for (const values of demValues) {
        await pg.query('INSERT INTO demandes (utilisateur_id, equipement_id, date_demande, date_retour_prevue, statut) VALUES ($1, $2, $3, $4, $5)', values);
    }
    console.log('Demandes migrées:', demandes.length);

    await pg.end();
    console.log('\n✅ Migration SQLite → PostgreSQL terminée avec succès');
}
migrate().catch(err => { console.error('Erreur migration:', err); process.exit(1); });
