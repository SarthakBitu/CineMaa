import React, { useCallback, useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { WatchlistEntry } from '../types/cinema';

type Tab = 'all' | 'want' | 'watching' | 'watched';

export const WatchlistPage: React.FC = () => {
  const { user, toggleWatchlist, removeFromWatchlist } = useAuth();
  const [items, setItems] = useState<WatchlistEntry[]>([]);
  const [tab, setTab] = useState<Tab>('all');
  const [sort, setSort] = useState<'recent' | 'rating' | 'match'>('recent');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/watchlist');
      setItems(res.data.items || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load watchlist.'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user) {
    return (
      <AppLayout>
        <ErrorState
          title="Sign in to view your Watchlist"
          message="Save films across Want to Watch, Watching, and Watched."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  const handleStatusChange = async (movieId: string, status: 'want' | 'watching' | 'watched') => {
    await toggleWatchlist(movieId, status);
    await load();
  };

  const handleRemove = async (movieId: string) => {
    await removeFromWatchlist(movieId);
    setItems((prev) => prev.filter((i) => i.movieId !== movieId));
  };

  const filtered = items
    .filter((i) => (tab === 'all' ? true : i.status === tab))
    .sort((a, b) => {
      if (sort === 'rating') return (b.movie?.voteAverage || 0) - (a.movie?.voteAverage || 0);
      if (sort === 'match') return (b.movie?.matchPercentage || 0) - (a.movie?.matchPercentage || 0);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Your Watchlist
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Organize films across Want to Watch, Watching, and Watched.
            </p>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'rating' | 'match')}
            aria-label="Sort watchlist"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-2xs focus:border-violet-600 focus:outline-none"
          >
            <option value="recent">Sort: Recently Added</option>
            <option value="match">Sort: Best Match</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>
        </div>

        {/* Category Filter Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5">
          {(
            [
              { id: 'all', label: `All (${items.length})` },
              { id: 'want', label: `Want to Watch (${items.filter((i) => i.status === 'want').length})` },
              { id: 'watching', label: `Watching (${items.filter((i) => i.status === 'watching').length})` },
              { id: 'watched', label: `Watched (${items.filter((i) => i.status === 'watched').length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <CinematicBootLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Your queue is empty here
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Explore films and save the ones you want to experience next.
            </p>
            <Link
              to="/discover"
              className="mt-5 inline-block rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Discover Movies
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((entry) => {
              const m = entry.movie;
              if (!m) return null;
              return (
                <div
                  key={entry.movieId}
                  className="glass-panel flex items-center gap-4 rounded-2xl p-4"
                >
                  <Link to={`/movie/${m.movieId}`} className="shrink-0">
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      className="h-28 w-20 rounded-xl object-cover shadow-xs"
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/movie/${m.movieId}`}
                        className="truncate font-display text-base font-semibold text-slate-900 hover:text-violet-700"
                      >
                        {m.title}
                      </Link>
                      <span className="font-mono-tabular text-xs font-semibold text-cyan-700 shrink-0">
                        {m.matchPercentage}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {m.releaseYear} · {m.runtime}m · {m.genres.slice(0, 2).join(', ')}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(['want', 'watching', 'watched'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(m.movieId, st)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                            entry.status === st
                              ? 'border-cyan-600/50 bg-cyan-50 text-cyan-800'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {entry.status === st && <Check className="h-3 w-3" />}
                          {st === 'want' ? 'Want' : st === 'watching' ? 'Watching' : 'Watched'}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleRemove(m.movieId)}
                        aria-label={`Remove ${m.title}`}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};
