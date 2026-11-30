import React from 'react';

export const CinematicBootLoader: React.FC<{ label?: string }> = ({ label = 'CINEMAA' }) => {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-6">
      <div className="relative flex flex-col items-center">
        <div className="h-24 w-48 rounded-full bg-violet-500/15 blur-3xl" />
        <p className="font-display text-3xl font-bold tracking-[0.28em] text-slate-900 sm:text-4xl">
          {label}
        </p>
        <div className="mt-4 h-0.5 w-40 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-600 to-cyan-600" />
        </div>
      </div>
    </div>
  );
};

export const MovieCardSkeleton: React.FC = () => (
  <div className="w-[175px] shrink-0 sm:w-[195px]">
    <div className="aspect-[3/4] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
    <div className="mt-2.5 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
    <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
  </div>
);

export const MovieRowSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="h-6 w-52 animate-pulse rounded bg-slate-200" />
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: 6 }).map((_, idx) => (
        <MovieCardSkeleton key={idx} />
      ))}
    </div>
  </div>
);

export const HeroSkeleton: React.FC = () => (
  <div className="h-[440px] w-full animate-pulse rounded-3xl border border-slate-200 bg-slate-100" />
);
