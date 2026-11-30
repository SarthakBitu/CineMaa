import React from 'react';
import { Link } from 'react-router-dom';
import { Info, Play, Sparkles, Star } from 'lucide-react';
import { Movie } from '../types/cinema';
import { WatchlistButton } from './WatchlistButton';

interface HeroMovieProps {
  movie: Movie;
  greeting?: string;
  onPlayTrailer: (movie: Movie) => void;
}

export const HeroMovie: React.FC<HeroMovieProps> = ({
  movie,
  greeting,
  onPlayTrailer,
}) => {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-xl">
      <div className="absolute inset-0">
        <img
          src={movie.backdropUrl || movie.posterUrl}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0205] via-[#0a0205]/85 to-[#0a0205]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0205] via-transparent to-transparent" />
      </div>

      <div className="relative z-10 grid items-end gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
        <div className="space-y-4 lg:col-span-8">
          {greeting && (
            <p className="text-sm font-medium text-[#22D3EE]">{greeting}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
            <span className="font-mono-tabular font-semibold text-[#22D3EE]">
              {movie.matchPercentage}% Match
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-white font-mono-tabular">
              <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              {movie.voteAverage.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{movie.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{movie.runtime} min</span>
            <span aria-hidden="true">·</span>
            <span>{movie.genres.join(' / ')}</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl text-balance">
            {movie.title}
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            {movie.overview}
          </p>

          <div className="inline-flex max-w-2xl items-start gap-2.5 rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-xs text-slate-100 backdrop-blur-md">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <span>{movie.explanation}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPlayTrailer(movie)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-white" />
              Watch Trailer
            </button>

            <WatchlistButton movieId={movie.movieId} onDark />

            <Link
              to={`/movie/${movie.movieId}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <Info className="h-4 w-4" />
              Full Details
            </Link>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 lg:justify-end">
          <Link
            to={`/movie/${movie.movieId}`}
            className="block w-48 overflow-hidden rounded-2xl border border-white/15 shadow-2xl transition-transform hover:scale-[1.03]"
          >
            <img
              src={movie.posterUrl}
              alt={movie.title}
              referrerPolicy="no-referrer"
              className="aspect-[3/4] w-full object-cover"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};
