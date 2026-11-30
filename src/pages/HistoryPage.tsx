import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Play, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { WatchHistoryEntry } from '../types/cinema';

export const HistoryPage: React.FC = () => {
  const { user, recordWatchProgress, removeHistoryItem } = useAuth();
  const [items, setItems] = useState<WatchHistoryEntry[]>([]);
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
      const res = await api.get('/history');
      setItems(res.data.items || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load watch history.'));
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
          title="Sign in to view Watch History"
          message="Track playback progress, resume films, and sharpen your recommendations."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  const inProgress = items.filter((i) => !i.completed);
  const completed = items.filter((i) => i.completed);

  const handleMarkComplete = async (movieId: string) => {
    await recordWatchProgress(movieId, 100, true);
    await load();
  };

  const handleRemove = async (movieId: string) => {
    await removeHistoryItem(movieId);
    setItems((prev) => prev.filter((i) => i.movieId !== movieId));
  };

  return (
    <AppLayout>
      <div className="space-y-10">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Watch History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your recently watched titles, playback progress, and completed screenings.
          </p>
        </div>

        {loading ? (
          <CinematicBootLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <h2 className="font-display text-lg font-semibold text-slate-900">No watch history yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Start watching trailers or mark films watched to populate your timeline.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {inProgress.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  Continue Watching ({inProgress.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {inProgress.map((entry) => {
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
                            className="h-24 w-16 rounded-xl object-cover shadow-xs"
                          />
                        </Link>
                        <div className="min-w-0 flex-1 space-y-2">
                          <Link
                            to={`/movie/${m.movieId}`}
                            className="block truncate font-display text-base font-semibold text-slate-900 hover:text-violet-700"
                          >
                            {m.title}
                          </Link>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full bg-cyan-600"
                              style={{ width: `${entry.progress}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="font-mono-tabular">{entry.progress}% watched</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleMarkComplete(m.movieId)}
                                className="inline-flex items-center gap-1 font-medium text-cyan-700 hover:underline cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark Completed
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemove(m.movieId)}
                                aria-label={`Remove ${m.title}`}
                                className="text-rose-600 hover:text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Recently Completed ({completed.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completed.map((entry) => {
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
                          className="h-24 w-16 rounded-xl object-cover shadow-xs"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/movie/${m.movieId}`}
                          className="block truncate font-display text-base font-semibold text-slate-900 hover:text-violet-700"
                        >
                          {m.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {m.releaseYear} · {m.runtime}m
                        </p>
                        <p className="mt-1 font-mono-tabular text-[11px] text-slate-500">
                          {new Date(entry.watchedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Link
                          to={`/movie/${m.movieId}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          aria-label={`View ${m.title}`}
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(m.movieId)}
                          aria-label={`Remove ${m.title} from history`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
