// config.js — URL de base de l'API backend
// Modifiez VITE_API_BASE dans votre .env.local pour changer l'URL
// Exemple .env.local : VITE_API_BASE=http://localhost/MapAI/backend/api
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost/MapAI/backend/api";

export default API_BASE;
