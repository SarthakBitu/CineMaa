import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, Star } from 'lucide-react';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { TasteChart } from '../components/TasteChart';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { Movie, User } from '../types/cinema';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalMovies: number;
  totalRatings: number;
  totalSearches: number;
  featuredMoviesCount: number;
}

export const AdminDashboardPage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const [status, setStatus] = useState<{
    isAdmin: boolean;
    adminConfigured: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);

  const [passcode, setPasscode] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claiming, setClaiming] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [topGenres, setTopGenres] = useState<{ genre: string; score: number }[]>([]);
  const [searchTrends, setSearchTrends] = useState<{ query: string; count: number }[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const stRes = await api.get('/admin/status');
      setStatus(stRes.data);
      if (stRes.data.isAdmin) {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users'),
        ]);
        setStats(statsRes.data.stats);
        setTopGenres(statsRes.data.topGenres || []);
        setSearchTrends(statsRes.data.searchTrends || []);
        setPopularMovies(statsRes.data.popularMovies || []);
        setUsers(usersRes.data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError('');
    setClaiming(true);
    try {
      await api.post('/admin/claim', { passcode });
      await refreshSession();
      await loadAdminData();
    } catch (err) {
      setClaimError(extractApiError(err, 'Unable to unlock admin console.'));
    } finally {
      setClaiming(false);
    }
  };

  const handleToggleUser = async (targetId: string) => {
    try {
      const res = await api.patch(`/admin/users/${targetId}/toggle`);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetId ? { ...u, disabled: res.data.disabled } : u))
      );
    } catch {
      // handled cleanly by server guard
    }
  };

  const handleToggleFeatured = async (movieId: string) => {
    try {
      const res = await api.patch(`/admin/movies/${movieId}/feature`);
      setPopularMovies((prev) =>
        prev.map((m) => (m.movieId === movieId ? { ...m, featured: res.data.movie.featured } : m))
      );
    } catch {
      // ignore
    }
  };

  if (!user) {
    return (
      <AppLayout>
        <ErrorState
          title="Sign in required"
          message="Please sign in first before accessing the Administrator Console."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <CinematicBootLoader />
      </AppLayout>
    );
  }

  // First-run admin setup/claim or passcode verification screen
  if (!status?.isAdmin) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-md py-12">
          <div className="glass-panel-elevated rounded-3xl p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {status?.adminConfigured ? 'Unlock Admin Console' : 'First-Run Admin Setup'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {status?.adminConfigured
                ? 'Enter the administrator passcode configured for this CineMaa workspace.'
                : 'No administrator passcode is set yet. Choose a passcode (min 6 characters) to claim admin privileges for your account.'}
            </p>

            {claimError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                {claimError}
              </div>
            )}

            <form onSubmit={handleClaimAdmin} className="mt-6 space-y-4">
              <label className="block space-y-1.5 text-xs text-slate-600">
                <span>{status?.adminConfigured ? 'Admin Passcode' : 'Create Admin Passcode'}</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-violet-600 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={claiming}
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                {claiming
                  ? 'Verifying...'
                  : status?.adminConfigured
                    ? 'Unlock Admin Dashboard'
                    : 'Claim Admin Access'}
              </button>
            </form>
          </div>
        </div>
      </AppLayout>
    );
  }

  const maxGenreScore = Math.max(1, ...topGenres.map((g) => g.score));

  return (
    <AppLayout>
      <div className="space-y-10">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
            <ShieldCheck className="h-4 w-4" />
            Protected Administrator Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Platform Intelligence & Moderation
          </h1>
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">Total Users</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">{stats.totalUsers}</p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">Active Accounts</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-cyan-700">{stats.activeUsers}</p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">Catalog Films</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">{stats.totalMovies}</p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">User Ratings</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">{stats.totalRatings}</p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">Logged Searches</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">{stats.totalSearches}</p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-xs text-slate-500">Featured Picks</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-violet-700">{stats.featuredMoviesCount}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <TasteChart
            title="Most Watched & Popular Genres"
            items={topGenres.map((g) => ({
              label: g.genre,
              percentage: Math.round((g.score / maxGenreScore) * 100),
              sublabel: `${g.score} pts`,
            }))}
            accent="cyan"
          />

          <div className="glass-panel rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">Search Trends</h2>
            <div className="mt-4 space-y-2.5">
              {searchTrends.map((t) => (
                <div
                  key={t.query}
                  className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm last:border-0"
                >
                  <span className="text-slate-800">“{t.query}”</span>
                  <span className="font-mono-tabular text-xs font-semibold text-cyan-700">
                    {t.count} query{t.count === 1 ? '' : 's'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Movie Management */}
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Popular & Featured Catalog Control
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 pr-4">Genres</th>
                  <th className="py-2.5 pr-4 text-right">Rating</th>
                  <th className="py-2.5 pr-4 text-right">Popularity</th>
                  <th className="py-2.5 text-right">Featured</th>
                </tr>
              </thead>
              <tbody>
                {popularMovies.map((m) => (
                  <tr key={m.movieId} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-slate-900">{m.title}</td>
                    <td className="py-2.5 pr-4 text-xs text-slate-500">{m.genres.join(', ')}</td>
                    <td className="py-2.5 pr-4 text-right font-mono-tabular text-slate-900">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                        {m.voteAverage.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono-tabular text-slate-500">
                      {m.popularity}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(m.movieId)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          m.featured
                            ? 'border-violet-400 bg-violet-100 text-violet-900'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {m.featured ? 'Featured' : 'Feature'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* User Management */}
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            User Management ({users.length})
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {u.name} <span className="text-xs text-slate-500">@{u.username}</span>
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-slate-500">{u.email}</td>
                    <td className="py-2.5 pr-4 text-xs font-medium capitalize text-cyan-700">{u.role}</td>
                    <td className="py-2.5 pr-4 text-xs font-medium">
                      <span className={u.disabled ? 'text-rose-600' : 'text-emerald-700'}>
                        {u.disabled ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      {u._id !== user._id ? (
                        <button
                          type="button"
                          onClick={() => handleToggleUser(u._id)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                            u.disabled
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-rose-300 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.disabled ? 'Enable' : 'Disable'}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">Current Session</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
