
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Dna,
  Film,
  History,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Movie } from '../types/cinema';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<Movie[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    setNotifOpen((o) => !o);
    setProfileOpen(false);
    if (alerts.length === 0) {
      try {
        const res = await api.get('/recommendations');
        setAlerts((res.data.perfectForYou || []).slice(0, 4));
      } catch {
        setAlerts([]);
      }
    }
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate('/');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-slate-900 border-[#7C3AED]'
        : 'text-slate-500 border-transparent hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to={user ? '/home' : '/'}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 border border-violet-200 text-violet-700">
            <Film className="h-4 w-4" />
          </span>
          <span>CineMaa</span>
        </Link>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          <NavLink to="/home" className={navClass}>
            Home
          </NavLink>
          <NavLink to="/discover" className={navClass}>
            Discover
          </NavLink>
          <NavLink to="/genres" className={navClass}>
            Genres
          </NavLink>
          <NavLink to="/recommendations" className={navClass}>
            Recommendations
          </NavLink>
          <NavLink to="/watchlist" className={navClass}>
            Watchlist
          </NavLink>
          <NavLink to="/history" className={navClass}>
            History
          </NavLink>
        </nav>

        {/* Zone 3: Search, notifications, and profile/auth action */}
        <div ref={dropdownRef} className="relative flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/discover')}
            aria-label="Search movies"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={loadNotifications}
                aria-label="Recommendation alerts"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 transition-colors hover:border-slate-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-lg object-cover bg-slate-200"
                />
                <span className="hidden sm:inline max-w-[110px] truncate font-medium">
                  {user.username}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {notifOpen && (
                <div className="glass-panel-elevated absolute right-0 top-12 w-80 rounded-2xl p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Tonight’s Intelligence Picks
                    </h3>
                    <Link
                      to="/recommendations"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-cyan-700 hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="space-y-2.5">
                    {alerts.map((m) => (
                      <Link
                        key={m.movieId}
                        to={`/movie/${m.movieId}`}
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-slate-100"
                      >
                        <img
                          src={m.posterUrl}
                          alt={m.title}
                          referrerPolicy="no-referrer"
                          className="h-12 w-9 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">{m.title}</p>
                          <p className="text-xs font-medium text-cyan-700 font-mono-tabular">
                            {m.matchPercentage}% Match
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {m.explanation}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {profileOpen && (
                <div className="glass-panel-elevated absolute right-0 top-12 w-60 rounded-2xl p-2 shadow-2xl">
                  <div className="border-b border-slate-200 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to="/taste-profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Dna className="h-4 w-4 text-cyan-700" />
                      Movie DNA
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <UserIcon className="h-4 w-4 text-slate-500" />
                      Profile
                    </Link>
                    <Link
                      to="/ratings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Star className="h-4 w-4 text-slate-500" />
                      My Ratings
                    </Link>
                    <Link
                      to="/history"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <History className="h-4 w-4 text-slate-500" />
                      Watch History
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Settings className="h-4 w-4 text-slate-500" />
                      Settings
                    </Link>
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <ShieldCheck className="h-4 w-4 text-violet-600" />
                      Admin Console
                    </Link>
                  </div>
                  <div className="border-t border-slate-200 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
