-- Seed données pour le compte administrateur
-- Mot de passe : admin123 (hashé avec bcrypt)
INSERT INTO utilisateurs (username, email, mot_de_passe, role) VALUES (
    'admin',
    'admin@wonderful-co.com',
    '$2b$10$wsdU26vH6QTTlzua3.AHruJP4/kt9EFUi7RXp8yDCuRhpoyZfKDQq',
    'admin'
);

-- Équipements de test (optionnel - à débloquer)
-- INSERT INTO equipements (nom, description, type) VALUES (
--     'Ordinateur portable',
--     'PC portable pour présentations',
--     'informatique'
-- );
--
-- INSERT INTO equipements (nom, description, type) VALUES (
--     'Projecteur',
--     'Projecteur vidéo HD',
--     'audio-visuel'
-- );