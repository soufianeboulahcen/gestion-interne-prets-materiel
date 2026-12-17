const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Client } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de la base de données PostgreSQL
const pgConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'gestion_interne'
};

const db = new Client(pgConfig);

db.connect().then(() => {
    console.log('Connect PostgreSQL');
}).catch(err => {
    console.error('Erreur connexion PostgreSQL:', err.message);
    process.exit(1);
});

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', async (req, res) => {
    res.render('index', { user: req.session.user });
});

app.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/');
    }
    res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await db.query('SELECT * FROM utilisateurs WHERE username = $1', [username]);
        const user = result.rows[0];
        if (!user) {
            return res.render('login', { error: 'Identifiants invalides' });
        }
        const passwordValid = bcrypt.compareSync(password, user.mot_de_passe);
        if (!passwordValid) {
            return res.render('login', { error: 'Identifiants invalides' });
        }
        req.session.user = { id: user.id, username: user.username, role: user.role };
        res.redirect('/');
    } catch (err) {
        console.error('Erreur login:', err);
        res.status(500).send('Erreur serveur');
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).render('access-denied', { reason: 'Non authentifie' });
    }
    next();
}

function requireRole(roleRequired) {
    return function(req, res, next) {
        if (!req.session.user) {
            return res.status(401).render('access-denied', { reason: 'Non authenticate' });
        }
        if (req.session.user.role !== roleRequired && req.session.user.role !== 'admin') {
            return res.status(403).render('access-denied', { reason: 'Acces non autorise' });
        }
        next();
    };
}

app.get('/tableau-bord', requireAuth, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM equipements');
        res.render('tableau-bord', { user: req.session.user, equipements: result.rows });
    } catch (err) {
        console.error('Erreur dashboard:', err);
        res.status(500).send('Erreur serveur');
    }
});

app.get('/admin', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const usersResult = await db.query('SELECT id, username, email, role, created_at FROM utilisateurs');
        const eqResult = await db.query('SELECT * FROM equipements');
        res.render('admin', { user: req.session.user, utilisateurs: usersResult.rows, equipements: eqResult.rows });
    } catch (err) {
        console.error('Erreur admin:', err);
        res.status(500).send('Erreur serveur');
    }
});

app.post('/admin/equipements', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const { nom, description, type } = req.body;
        await db.query('INSERT INTO equipements (nom, description, type) VALUES ($1, $2, $3)', [nom, description, type || 'autre']);
        res.redirect('/admin');
    } catch (err) {
        console.error('Erreur:', err);
        res.status(500).send('Erreur serveur');
    }
});

app.post('/demande', requireAuth, async (req, res) => {
    try {
        const { equipement_id } = req.body;
        const utilisateur_id = req.session.user.id;
        const date_demande = new Date().toISOString().split('T')[0];
        const date_retour_prevue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        await db.query('INSERT INTO demandes (utilisateur_id, equipement_id, date_demande, date_retour_prevue, statut) VALUES ($1, $2, $3, $4, $5)', [utilisateur_id, equipement_id, date_demande, date_retour_prevue, 'en_attente']);
        res.redirect('/tableau-bord');
    } catch (err) {
        console.error('Erreur demande:', err);
        res.status(500).send('Erreur serveur');
    }
});

app.use((req, res) => {
    res.status(404).render('404');
});

app.listen(PORT, () => {
    console.log('Serveur demarre sur http://localhost:' + PORT);
});

module.exports = app;
