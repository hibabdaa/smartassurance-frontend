# SmartAssurance - Frontend

Interface web de gestion des demandes de remboursement avec détection de fraude (React + Vite).

## Technologies
- React 18
- Vite
- React Router DOM
- Axios
- CSS / Glassmorphism
- Déploiement sur Vercel

// a)

## Lancement local
1. Cloner le dépôt
2. Installer les dépendances : npm install
3. Lancer le serveur : npm run dev
4. Site accessible sur http://localhost:5173

## Connexion au backend
- Production : https://smartassurance-backend-production.up.railway.app
- Local : http://localhost:8080

## Déploiement
- Frontend : Vercel (automatique à chaque push)
- CI/CD : GitHub Actions

## Comptes de test
- Admin : admin / admin123
- Gestionnaire : gestionnaire / gestion123
- Client : client / client123

## Docker
docker build -t smartassurance-frontend .
docker run -p 3000:80 smartassurance-frontend
