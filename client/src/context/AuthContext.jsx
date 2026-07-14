import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios.js';

// ─── Auth Context ─────────────────────────────────────────────
// Manages authentication state for the entire application.
//
// Provides:
//   user     — the authenticated user object (or null)
//   token    — the JWT string (or null)
//   loading  — true while the app is checking localStorage on startup
//   login()  — sends credentials, stores token, sets user
//   register() — sends registration data, stores token, sets user
//   logout() — clears token and user state

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true); // true until startup check completes

  // ─── Startup: Restore Auth from localStorage ──────────────
  // When the app first loads, check whether a token exists.
  // If it does, validate it with the server before trusting it.
  useEffect(() => {
    async function restoreAuth() {
      const savedToken = localStorage.getItem('token');

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        // Validate the token with the server
        // The Axios interceptor in api/axios.js automatically sends the
        // Authorization: Bearer <token> header.
        const response = await api.get('/api/auth/me');
        setUser(response.data.user);
        setToken(savedToken);
      } catch {
        // Token is invalid or expired — clear it
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    }

    restoreAuth();
  }, []);

  // ─── Register ─────────────────────────────────────────────
  async function register({ name, businessName, email, password }) {
    const response = await api.post('/api/auth/register', {
      name,
      businessName,
      email,
      password,
    });

    const { token: newToken, user: newUser } = response.data;

    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);

    return response.data;
  }

  // ─── Login ────────────────────────────────────────────────
  async function login({ email, password }) {
    const response = await api.post('/api/auth/login', { email, password });

    const { token: newToken, user: newUser } = response.data;

    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);

    return response.data;
  }

  // ─── Logout ───────────────────────────────────────────────
  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── useAuth Hook ────────────────────────────────────────────
// Convenience hook so components don't need to import useContext + AuthContext.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
