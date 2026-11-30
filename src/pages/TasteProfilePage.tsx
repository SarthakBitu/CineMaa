import React, { useCallback, useEffect, useState } from 'react';
import { Dna } from 'lucide-react';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { TasteChart } from '../components/TasteChart';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { TasteProfile } from '../types/cinema';

export const TasteProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<TasteProfile | null>(null);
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
      const res = await api.get('/recommendations/taste-profile');
      setProfile(res.data.tasteProfile);
    } catch (err) {
      setError(extractApiError(err, 'Could not analyze your Movie DNA.'));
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
          title="Sign in to unlock Your Movie DNA"
          message="Create a profile or sign in with a demo account to visualize your cinema taste."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout bgVariant="hero">
      {loading ? (
        <CinematicBootLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : profile ? (
        <div className="space-y-8">
          {/* Header & Taste Score Hero */}
          <section className="glass-panel-elevated rounded-3xl p-7 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-8">
                <p className="flex items-center gap-2 text-xs font-semibold text-cyan-700">
                  <Dna className="h-4 w-4" />
                  Your Movie DNA
                </p>
                <h1 className="font-display text-3xl font-bold text-slate-950 sm:text-5xl">
                  {profile.archetype}
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                  {profile.summary}
                </p>
              </div>

              <div className="flex flex-col items-start rounded-2xl border border-violet-200 bg-violet-50/75 p-6 lg:col-span-4 lg:items-end">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  YOUR CINEMA TASTE SCORE
                </p>
                <p className="mt-2 font-mono-tabular text-4xl font-bold text-slate-900 sm:text-5xl">
                  {profile.tasteScore}
                  <span className="text-xl text-slate-500"> / 100</span>
                </p>
                <p className="mt-2 text-xs font-semibold text-cyan-700 font-mono-tabular">
                  {profile.totalWatched} watched · {profile.totalRatings} rated
                </p>
              </div>
            </div>

            {/* Key Metrics Strip */}
            <div className="mt-8 grid grid-cols-2 gap-5 border-t border-slate-200 pt-6 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Most Watched Genre</p>
                <p className="mt-1 font-display text-lg font-semibold text-slate-900">
                  {profile.mostWatchedGenre}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Average Rating Given</p>
                <p className="mt-1 font-mono-tabular text-lg font-semibold text-slate-900">
                  {profile.averageRatingGiven} / 10
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Preferred Runtime</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {profile.preferredRuntime}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Top Era</p>
                <p className="mt-1 font-mono-tabular text-lg font-semibold text-slate-900">
                  {profile.favoriteDecades[0]?.decade || '2010s'}
                </p>
              </div>
            </div>
          </section>

          {/* Animated Taste Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <TasteChart
              title="Genre Affinity"
              items={profile.genreBreakdown.map((g) => ({
                label: g.genre,
                percentage: g.percentage,
              }))}
              accent="violet"
            />
            <TasteChart
              title="Favorite Decades"
              items={profile.favoriteDecades.map((d) => ({
                label: d.decade,
                percentage: d.percentage,
                sublabel: `${d.count} films`,
              }))}
              accent="cyan"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <TasteChart
              title="Language Spectrum"
              items={profile.favoriteLanguages.map((l) => ({
                label: l.language,
                percentage: l.percentage,
              }))}
              accent="violet"
            />

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Favorite Directors
              </h3>
              <div className="mt-4 space-y-3">
                {profile.favoriteDirectors.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-sm last:border-0"
                  >
                    <span className="font-medium text-slate-900">{d.name}</span>
                    <span className="font-mono-tabular text-xs font-semibold text-cyan-700">
                      {d.count} film{d.count === 1 ? '' : 's'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Favorite Actors
              </h3>
              <div className="mt-4 space-y-3">
                {profile.favoriteActors.map((a) => (
                  <div
                    key={a.name}
                    className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-sm last:border-0"
                  >
                    <span className="font-medium text-slate-900">{a.name}</span>
                    <span className="font-mono-tabular text-xs font-semibold text-violet-700">
                      {a.count} appearance{a.count === 1 ? '' : 's'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AppLayout>
  );
};
