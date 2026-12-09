# Initialisation

Créer un redame

- Initialiser un frontend
  - 'npm vite@latest frontend'
  - nettoyer le repo
- Initialiser le backend
  - supprimer le .git (rm -rf .git)
  - créer le .env
  - nettoyer index.ts
    - retirer la route GET/pokemon
    - créer une route GET/simple
- Envoyer les sous dossiers sur github
  - git remote add origin https://github.com/S-techno-IA/ligue1_dashboard.git
  - git push -u origin main
- Initialiser le git workflow (main - dev - feature)
- Initialiser une bdd
  - CREATE table
  - lier le backend et la bdd
    - installer package 'pg' & '@types/pg'
    - environnement ('dotenv')
    - créer la connexion
    - créer une première requête
  - lier le frontend au backend
    - useEffet, useState
    - créer un type TS custom
    - fetch
    - .map
  - afficher un seul tuple de ma base
    - [bdd] une requête SQL
    - [backend] une nouvelle route GET/scorers/:id
    - [frontend]
      - une nouvelle page
      - un composant Scorer
      - react-router
  - Ajouter bouton supprimer avec confirmation
    - Ajout toastify
  - Ajouter header
  - Ajouter le footer
