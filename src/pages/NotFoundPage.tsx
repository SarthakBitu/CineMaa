import React from 'react';
import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';

export const NotFoundPage: React.FC = () => {
  return (
    <AppLayout bgVariant="hero">
      <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <Film className="h-7 w-7" />
        </div>
        <p className="font-mono-tabular text-sm font-semibold text-cyan-700">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Reel Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page or screening room you requested does not exist in our archive.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/home"
            className="rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/discover"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Explore Movies
          </Link>
        </div>
      </div>
    </AppLayout>
  );
};
