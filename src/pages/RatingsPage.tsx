import React, { useCallback, useEffect, useState } from 'react';
import { Heart, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { RatingComponent } from '../components/RatingComponent';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { Movie, RatingEntry } from '../types/cinema';

export const RatingsPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<RatingEntry[]>([]);
  const [liked, setLiked] = useState<Movie[]>([]);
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
      const res = await api.get('/ratings');
      setItems(res.data.items || []);
      setLiked(res.data.liked || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load ratings.'));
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
          title="Sign in to view My Ratings"
          message="Rate films from 1 to 10 to refine your Cinematic Intelligence profile."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  const handleDeleteRating = async (movieId: string) => {
    await api.delete(`/ratings/${movieId}`);
    setItems((prev) => prev.filter((r) => r.movieId !== movieId));
  };

  return (
    <AppLayout>
      <div className="space-y-10">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            My Ratings & Likes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every score directly trains your Movie DNA and future recommendations.
          </p>
        </div>

        {loading ? (
          <CinematicBootLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <div className="space-y-10">
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900">
                <Star className="h-5 w-5 text-[#F59E0B]" />
                Rated Films ({items.length})
              </h2>

              {items.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-sm text-slate-600">
                  You haven’t rated any films yet. Open any movie page to score it 1–10.
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {items.map((entry) => {
                    const m = entry.movie;
                    if (!m) return null;
                    return (
                      <div
                        key={entry.movieId}
                        className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
                      >
                        <Link to={`/movie/${m.movieId}`} className="shrink-0">
                          <img
                            src={m.posterUrl}
                            alt={m.title}
                            referrerPolicy="no-referrer"
                            className="h-28 w-20 rounded-xl object-cover shadow-xs"
                          />
                        </Link>
                        <div className="min-w-0 flex-1 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              to={`/movie/${m.movieId}`}
                              className="truncate font-display text-base font-semibold text-slate-900 hover:text-violet-700"
                            >
                              {m.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteRating(m.movieId)}
                              aria-label={`Delete rating for ${m.title}`}
                              className="text-rose-600 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {entry.review && (
                            <p className="text-xs italic text-slate-600">“{entry.review}”</p>
                          )}
                          <RatingComponent
                            movieId={m.movieId}
                            currentScore={entry.score}
                            onRated={() => void load()}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {liked.length > 0 && (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-slate-900">
                  <Heart className="h-5 w-5 text-rose-600" />
                  Liked Films ({liked.length})
                </h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                  {liked.map((m) => (
                    <Link
                      key={m.movieId}
                      to={`/movie/${m.movieId}`}
                      className="glass-panel overflow-hidden rounded-2xl transition-transform hover:-translate-y-1"
                    >
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="aspect-[3/4] w-full object-cover"
                      />
                      <div className="p-2.5">
                        <p className="truncate text-xs font-semibold text-slate-900">{m.title}</p>
                        <p className="text-[11px] text-slate-500">{m.releaseYear}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};
