import axios from 'axios';

// ─── Axios Instance ───────────────────────────────────────────
// A single configured Axios instance used throughout the app.
// - Base URL comes from the VITE_API_URL environment variable.
// - Authorization header is automatically added when a JWT token
//   is present in localStorage.

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ──────────────────────────────────────
// Before every request, check if a JWT token is stored and add
// the Authorization header automatically.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
