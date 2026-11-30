import React from 'react';
import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50/80 pb-20 lg:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <Film className="h-4 w-4 text-violet-700" />
            <span>CineMaa</span>
          </div>
          <p className="mt-2 max-w-md text-sm text-slate-600">
            Don’t just watch. Discover what comes next. Built around Cinematic Intelligence and transparent taste matching.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
          <Link to="/discover" className="hover:text-slate-900 transition-colors">
            Smart Search
          </Link>
          <Link to="/genres" className="hover:text-slate-900 transition-colors">
            Genre Explorer
          </Link>
          <Link to="/recommendations" className="hover:text-slate-900 transition-colors">
            Recommendation Hub
          </Link>
          <Link to="/taste-profile" className="hover:text-slate-900 transition-colors">
            Movie DNA
          </Link>
          <Link to="/watchlist" className="hover:text-slate-900 transition-colors">
            Watchlist
          </Link>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} CineMaa
        </p>
      </div>
    </footer>
  );
};
