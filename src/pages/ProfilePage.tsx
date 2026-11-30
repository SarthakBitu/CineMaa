import React, { useEffect, useState } from 'react';
import { Bookmark, Dna, History, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { ProfileCard } from '../components/ProfileCard';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api } from '../services/api';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    watchlistCount: 0,
    watchedCount: 0,
    ratingsCount: 0,
    likedCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get('/profile')
      .then((res) => {
        if (res.data.stats) setStats(res.data.stats);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <AppLayout>
        <ErrorState
          title="Sign in to view your Profile"
          message="Manage your cinema preferences, Movie DNA, and watch history."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {loading ? (
        <CinematicBootLoader />
      ) : (
        <div className="space-y-8">
          <ProfileCard user={user} stats={stats} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/taste-profile"
              className="glass-panel rounded-2xl p-6 transition-colors hover:border-cyan-500/60"
            >
              <Dna className="h-6 w-6 text-cyan-700" />
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Movie DNA
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Inspect your genre weights, decades, and Cinema Taste Score.
              </p>
            </Link>

            <Link
              to="/watchlist"
              className="glass-panel rounded-2xl p-6 transition-colors hover:border-violet-500/60"
            >
              <Bookmark className="h-6 w-6 text-violet-700" />
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Watchlist
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Manage Want to Watch, Watching, and Watched films.
              </p>
            </Link>

            <Link
              to="/ratings"
              className="glass-panel rounded-2xl p-6 transition-colors hover:border-amber-500/60"
            >
              <Star className="h-6 w-6 text-[#F59E0B]" />
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                My Ratings
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Review your 1–10 film scores and liked titles.
              </p>
            </Link>

            <Link
              to="/history"
              className="glass-panel rounded-2xl p-6 transition-colors hover:border-slate-300"
            >
              <History className="h-6 w-6 text-slate-600" />
              <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Watch History
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Continue unfinished screenings or revisit completed ones.
              </p>
            </Link>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
