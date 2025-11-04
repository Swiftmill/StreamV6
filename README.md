# StreamV6

Plateforme de streaming "Netflix-like" full-stack reposant uniquement sur des fichiers (JSON + assets).

## Fonctionnalités principales

- API Express avec sessions fichier, CSRF, rate de vues et journal d'audit (`data/audit.log`).
- Authentification par sessions, mot de passe bcrypté, gestion complète des utilisateurs depuis le panneau admin.
- Catalogue 100% fichier : catégories, films, séries/saisons/épisodes (fusion idempotente, tri automatique).
- Incrémentation de vues avec TTL 24h par session.
- Front-end React + Vite avec thème sombre haute lisibilité, hero dynamique, carrousels, lecteur vidéo (HLS/mp4, sous-titres, historique et "continuer la lecture").
- Panneau d'administration protégé (CRUD films, séries, épisodes, catégories, utilisateurs).
- Scripts utilitaires : `seed` (catalogue démo), `backup` (archive `data`), `lint:catalog` (validation schémas JSON).
- Docker multi-stage et volume `./data:/app/data`.

## Arborescence des données

```
data/
  catalog/
    categories.json
    movies.json
    series/<slug>.json
  users/
    admin.json (créé automatiquement au démarrage si absent)
    users.json
  audit.log
```

Le script `npm run seed` réécrit le catalogue de démonstration (3 catégories système + 3 personnalisées, 8 films, 2 séries × 6 épisodes avec sources publiques HLS/mp4).

## Installation

```bash
# installer les dépendances back + scripts
npm install

# installer les dépendances front
cd frontend && npm install && cd ..

# (optionnel) générer les données de démonstration
npm run seed
```

## Développement

```bash
# démarrer l'API + servir le build frontend (nécessite `frontend/dist`)
npm run dev

# en parallèle lancer le front en mode dev (proxy API)
cd frontend && npm run dev
```

Le serveur démarre sur `http://localhost:3000`. Le front Vite (si lancé) écoute par défaut sur `http://localhost:5173`.

Au premier démarrage, un compte administrateur est créé automatiquement avec un mot de passe aléatoire (affiché dans la console). Changez-le depuis le panneau Admin.

## Tests & lint

```bash
# valider les schémas JSON
npm run lint:catalog

# effectuer une sauvegarde tar.gz de data/
npm run backup
```

## Docker

```bash
docker compose up --build
```

L'application écoute sur `http://localhost:3000` et persiste les fichiers `data/` via un volume local. La commande de sauvegarde s'appuie sur `tar` (disponible nativement sur Linux/macOS).

## Sécurité

- Sessions `express-session` + `session-file-store`, cookie `httpOnly` + `sameSite`.
- CSRF token obligatoire pour toutes les requêtes POST/PUT/DELETE.
- Validation stricte via `zod` côté serveur.
- Journalisation des actions sensibles (`data/audit.log`).
- Incrémentation de vues limitée à une par contenu toutes les 24h par session.

## Accessibilité & UX

- Palette sombre contrastée (#0A0A0A / #EAEAEA) conforme WCAG AA.
- Navigation clavier complète (focus visible, boutons accessibles).
- Hero, carrousels et cartes responsive avec Framer Motion.
- Lecteur vidéo HTML5/HLS (play/pause, PIP/plein écran natif, sous-titres VTT/SRT, historique de lecture).
