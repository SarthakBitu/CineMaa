import React from 'react';
import { Link } from 'react-router-dom';
import { Dna, Settings } from 'lucide-react';
import { User } from '../types/cinema';

interface ProfileCardProps {
  user: User;
  stats: {
    watchlistCount: number;
    watchedCount: number;
    ratingsCount: number;
    likedCount: number;
  };
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ user, stats }) => {
  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <img
            src={user.avatar}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="h-20 w-20 rounded-2xl border border-slate-200 object-cover bg-slate-100"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {user.name}
            </h1>
            <p className="text-sm text-slate-500">
              @{user.username} · {user.email}
            </p>
            <p className="mt-2 text-xs font-medium text-cyan-700">
              Favorite Genres: {user.favoriteGenres.join(' · ') || 'Exploring all genres'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/taste-profile"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            <Dna className="h-4 w-4" />
            View Movie DNA
          </Link>
          <Link
            to="/settings"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            <Settings className="h-4 w-4" />
            Edit Profile
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-500">Films Watched</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {stats.watchedCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">In Watchlist</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {stats.watchlistCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Ratings Logged</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {stats.ratingsCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Liked Titles</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {stats.likedCount}
          </p>
        </div>
      </div>
    </div>
  );
};
