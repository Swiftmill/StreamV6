import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useMemo } from 'react';

export default function Header() {
  const { user, logout } = useAuth();
  const navItems = useMemo(
    () => [
      { to: '/app', label: 'Accueil' },
      { to: '/app/movies', label: 'Films' },
      { to: '/app/series', label: 'Séries' },
      { to: '/app/anime', label: 'Animés' }
    ],
    []
  );

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-b from-black/80 to-transparent backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/app" className="flex items-center gap-2">
          <span className="text-2xl font-bold uppercase tracking-tight text-accent">StreamV6</span>
        </Link>
        <nav className="hidden gap-6 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition hover:text-accent ${isActive ? 'text-accent' : 'text-neutral-200'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-full border border-accent px-4 py-1 text-sm font-semibold text-accent transition hover:bg-accent hover:text-white"
            >
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="rounded-full bg-accent px-4 py-1 text-sm font-semibold text-white transition hover:bg-accent/90"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </header>
  );
}
