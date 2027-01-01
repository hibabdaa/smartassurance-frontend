import axios from 'axios';

// URL du backend : VITE_API_URL en production (Vercel), localhost en développement.
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Envoie le cookie de session JSESSIONID avec chaque appel. Réglé sur l'instance par défaut :
// toutes les pages qui appellent l'API importent ce fichier.
axios.defaults.withCredentials = true;
