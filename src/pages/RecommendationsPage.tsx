import React, { useEffect, useState } from 'react';
import { Dices, Gem, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { MovieRowSkeleton } from '../components/LoadingSkeleton';
import { MovieRow } from '../components/MovieRow';
import { RecommendationCard } from '../components/RecommendationCard';
import { TrailerModal } from '../components/TrailerModal';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { DashboardRecommendations, Movie } from '../types/cinema';

export const RecommendationsPage: React.FC = () => {
  const [data, setData] = useState<DashboardRecommendations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [roulette, setRoulette] = useState<Movie | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/recommendations');
      setData(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Could not compute recommendations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const spinRoulette = async () => {
    const res = await api.get('/movies/roulette');
    setRoulette(res.data.movie || null);
  };

  return (
    <AppLayout bgVariant="ambient" backdropUrl={data?.hero?.backdropUrl}>
      <div className="space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
              <Sparkles className="h-3.5 w-3.5" />
              Cinematic Intelligence Engine
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Recommendation Hub
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Weighted by genre affinity (30%), rating similarity (25%), watch history (20%), quality (10%), freshness (10%), and popularity (5%).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={spinRoulette}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
            >
              <Dices className="h-4 w-4" />
              Surprise Me
            </button>
            <Link
              to="/taste-profile"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-2xs hover:bg-slate-50"
            >
              Inspect Movie DNA
            </Link>
          </div>
        </div>

        {roulette && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-cyan-700">Movie Roulette Result</p>
            <RecommendationCard movie={roulette} onPlayTrailer={setTrailerMovie} />
          </div>
        )}

        {loading ? (
          <MovieRowSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : data ? (
          <div className="space-y-12">
            <section className="space-y-5">
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Top Personalized Matches
              </h2>
              <div className="grid gap-5 lg:grid-cols-2">
                {data.perfectForYou.slice(0, 6).map((m) => (
                  <RecommendationCard
                    key={m.movieId}
                    movie={m}
                    onPlayTrailer={setTrailerMovie}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Gem className="h-5 w-5 text-cyan-700" />
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  Hidden Gems For Your Taste
                </h2>
              </div>
              <MovieRow
                title=""
                movies={data.hiddenGems}
                onPlayTrailer={setTrailerMovie}
              />
            </section>

            <MovieRow
              title={`Because You Watched ${data.becauseYouWatchedAnchor}`}
              movies={data.becauseYouWatched}
              onPlayTrailer={setTrailerMovie}
            />
          </div>
        ) : null}
      </div>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </AppLayout>
  );
};
