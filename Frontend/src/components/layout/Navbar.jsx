import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const isDashboard = location.pathname.startsWith("/dashboard");

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 px-5 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between">

        <Link
          to={user ? "/dashboard" : "/"}
          className="text-2xl font-bold text-white"
          onClick={closeMenu}
        >
          ResumeIQ<span className="text-blue-500">.</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm text-slate-300 transition hover:text-white"
              >
                Dashboard
              </Link>

              <span className="text-sm text-slate-400">
                {user.name}
              </span>

              <button
                onClick={logout}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm text-slate-300 hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}

        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl text-white md:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="mt-4 flex flex-col gap-4 border-t border-slate-800 pt-4 md:hidden">

          {user ? (
            <>
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className="text-sm text-slate-300"
              >
                Dashboard
              </Link>

              <span className="text-sm text-slate-500">
                Signed in as {user.name}
              </span>

              <button
                onClick={() => {
                  closeMenu();
                  logout();
                }}
                className="text-left text-sm text-red-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className="text-sm text-slate-300"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="text-sm text-blue-400"
              >
                Create account
              </Link>
            </>
          )}

        </div>
      )}
    </nav>
  );
}

export default Navbar;