const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const sqlite3 = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de la base de données
const db = new sqlite3('database.db');

// Charger le schema et les seeds
// Note: Dans un environnement de production, utiliser migrations
// require('./db/schema.sql');
// require('./db/seed.sql');

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: false
}));

// Configuration EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Route d'accueil - doit être AVANT les routes protégées
app.get('/', (req, res) => {
    res.render('index', { user: req.session.user });
});

// Route de login
app.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/');
    }
    res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    // Rechercher l'utilisateur en base
    const user = db.prepare('SELECT * FROM utilisateurs WHERE username = ?').get(username);
    
    if (!user) {
        return res.render('login', { error: 'Identifiants invalides' });
    }
    
    // Vérifier le mot de passe avec bcrypt
    const passwordValid = bcrypt.compareSync(password, user.mot_de_passe);
    
    if (!passwordValid) {
        return res.render('login', { error: 'Identifiants invalides' });
    }
    
    // Créer la session
    req.session.user = {
        id: user.id,
        username: user.username,
        role: user.role
    };
    
    res.redirect('/');
});

// Route de logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Middleware requireAuth
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).render('access-denied', { reason: 'Non authentifié' });
    }
    next();
}

// Middleware requireRole
function requireRole(roleRequired) {
    return function(req, res, next) {
        if (!req.session.user) {
            return res.status(401).render('access-denied', { reason: 'Non authentifié' });
        }
        if (req.session.user.role !== roleRequired && req.session.user.role !== 'admin') {
            return res.status(403).render('access-denied', { reason: 'Accès non autorisé' });
        }
        next();
    }
}

// Route protégée - accessible à tous les utilisateurs connectés
app.get('/tableau-bord', requireAuth, (req, res) => {
    const equipements = db.prepare('SELECT * FROM equipements').all();
    res.render('tableau-bord', { user: req.session.user, equipements });
});

// Route admin uniquement
app.get('/admin', requireAuth, requireRole('admin'), (req, res) => {
    const utilisateurs = db.prepare('SELECT id, username, email, role, created_at FROM utilisateurs').all();
    const equipements = db.prepare('SELECT * FROM equipements').all();
    res.render('admin', { user: req.session.user, utilisateurs, equipements });
});

// Route pour créer un équipement (admin seulement)
app.post('/admin/equipements', requireAuth, requireRole('admin'), (req, res) => {
    const { nom, description, type } = req.body;
    const stmt = db.prepare('INSERT INTO equipements (nom, description, type) VALUES (?, ?, ?)');
    stmt.run(nom, description || '', type || 'autre');
    res.redirect('/admin');
});

// Route pour traiter une demande de prêt
app.post('/demande', requireAuth, (req, res) => {
    const { equipement_id } = req.body;
    const utilisateur_id = req.session.user.id;
    const date_demande = new Date().toISOString().split('T')[0];
    const date_retour_prevue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const stmt = db.prepare(
        'INSERT INTO demandes (utilisateur_id, equipement_id, date_demande, date_retour_prevue, statut) VALUES (?, ?, ?, ?, ?)'
    );
    stmt.run(utilisateur_id, equipement_id, date_demande, date_retour_prevue, 'en_attente');
    
    res.redirect('/tableau-bord');
});

// Middleware de gestion d'erreur 404
app.use((req, res) => {
    res.status(404).render('404');
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`🌟 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📊 Environnement: ${process.env.NODE_ENV || 'development'}`);
});