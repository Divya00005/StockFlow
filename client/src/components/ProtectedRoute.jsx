import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// ─── ProtectedRoute ───────────────────────────────────────────
// Wraps routes that require authentication.
//
// Behaviour:
//   - While auth is loading (startup check) → show a spinner
//   - Not authenticated → redirect to /login
//   - Authenticated → render children (or Outlet via AppLayout)

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Auth restore is still in progress — show a neutral loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  // No authenticated user — redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated — render children (which may be AppLayout with <Outlet>)
  return children;
}
