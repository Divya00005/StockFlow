import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// ─── Home Page ────────────────────────────────────────────────
// Temporary Phase 2 home page.
// Displays the StockFlow brand and links to Register / Login.
// The real animated landing page is planned for a later phase.

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4">
      {/* Brand */}
      <div className="text-center mb-10">
        <h1 className="text-6xl font-bold text-white tracking-tight">
          Stock<span className="text-indigo-400">Flow</span>
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          Inventory &amp; Order Management for growing businesses.
        </p>
      </div>

      {/* CTA buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        {user ? (
          <Link
            to="/dashboard"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors duration-200"
          >
            Go to Dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-8 py-3 border border-gray-700 hover:border-indigo-500 text-gray-300 hover:text-white font-semibold rounded-xl transition-colors duration-200"
            >
              Sign In
            </Link>
          </>
        )}
      </div>

      {/* Phase label */}
      <p className="mt-16 text-xs text-gray-700 uppercase tracking-widest">
        Phase 2 — Authentication
      </p>
    </div>
  );
}
