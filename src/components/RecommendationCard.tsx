import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Star } from 'lucide-react';
import { Movie } from '../types/cinema';
import { WatchlistButton } from './WatchlistButton';

interface RecommendationCardProps {
  movie: Movie;
  onPlayTrailer?: (movie: Movie) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  movie,
  onPlayTrailer,
}) => {
  return (
    <article className="glass-panel flex flex-col gap-5 rounded-2xl p-4 sm:flex-row sm:p-5">
      <Link
        to={`/movie/${movie.movieId}`}
        className="block w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 sm:w-36"
      >
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-[3/4] w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              to={`/movie/${movie.movieId}`}
              className="font-display text-xl font-semibold text-slate-900 hover:text-violet-700 transition-colors"
            >
              {movie.title}
            </Link>
            <span className="font-mono-tabular text-sm font-semibold text-cyan-700">
              {movie.matchPercentage}% Match
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono-tabular">{movie.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{movie.runtime}m</span>
            <span aria-hidden="true">·</span>
            <span>{movie.genres.join(' / ')}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-slate-900 font-medium font-mono-tabular">
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
              {movie.voteAverage.toFixed(1)}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
            {movie.overview}
          </p>

          <div className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <Sparkles className="h-3.5 w-3.5 text-violet-700" />
              Why you’ll like this
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
              {movie.reasons.slice(0, 3).map((reason, idx) => (
                <li key={idx}>• {reason}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onPlayTrailer && (
            <button
              type="button"
              onClick={() => onPlayTrailer(movie)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              Watch Trailer
            </button>
          )}
          <WatchlistButton movieId={movie.movieId} />
          <Link
            to={`/movie/${movie.movieId}`}
            className="text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            Explore Details →
          </Link>
        </div>
      </div>
    </article>
  );
};
