import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Info, Play, Star, ThumbsDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Movie } from '../types/cinema';
import { CinemaPosterArtwork } from './CinemaPosterArtwork';
import { WatchlistButton } from './WatchlistButton';

interface MovieCardProps {
  movie: Movie;
  onPlayTrailer?: (movie: Movie) => void;
  showProgress?: number;
  fluid?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  onPlayTrailer,
  showProgress,
  fluid = false,
}) => {
  const { user, reactToMovie, recordWatchProgress } = useAuth();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  const isLiked = Boolean(user?.likedMovies.includes(movie.movieId));
  const isDisliked = Boolean(user?.dislikedMovies.includes(movie.movieId));

  const handleOpenDetails = () => {
    navigate(`/movie/${movie.movieId}`);
  };

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (user) {
      void recordWatchProgress(movie.movieId, Math.max(25, showProgress || 25));
    }
    if (onPlayTrailer) {
      onPlayTrailer(movie);
    } else {
      navigate(`/movie/${movie.movieId}`);
    }
  };

  const handleReaction = async (e: React.MouseEvent, type: 'like' | 'dislike') => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    await reactToMovie(movie.movieId, type);
  };

  return (
    <motion.article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleOpenDetails}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.18 }}
      className={`group relative cursor-pointer rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-violet-400 hover:shadow-md ${
        fluid ? 'w-full' : 'w-[180px] shrink-0 sm:w-[205px]'
      }`}
    >
      {/* Poster / Hover Backdrop Stage */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-2xl">
        <CinemaPosterArtwork
          src={hovered && movie.backdropUrl ? movie.backdropUrl : movie.posterUrl}
          title={movie.title}
          director={movie.director}
          year={movie.releaseYear}
          accentColor={movie.accentColor}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#090205] via-[#090205]/25 to-transparent" />

        {/* Top Match & Rating line */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between text-xs font-mono-tabular">
          <span className="font-semibold text-[#22D3EE] drop-shadow">
            {movie.matchPercentage}% Match
          </span>
          <span className="inline-flex items-center gap-1 text-[#F8FAFC] drop-shadow">
            <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
            {movie.voteAverage.toFixed(1)}
          </span>
        </div>

        {/* Hover Quick Actions */}
        <div
          className={`absolute inset-x-3 bottom-3 flex items-center justify-between gap-1.5 transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0 sm:group-focus-within:opacity-100'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePlay}
              aria-label={`Play trailer for ${movie.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
            </button>
            <WatchlistButton movieId={movie.movieId} compact />
            <button
              type="button"
              onClick={(e) => handleReaction(e, 'like')}
              aria-label={`Like ${movie.title}`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isLiked
                  ? 'border-rose-400/60 bg-rose-500/25 text-rose-300'
                  : 'border-white/15 bg-black/50 text-white hover:bg-white/15'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
            </button>
            <button
              type="button"
              onClick={(e) => handleReaction(e, 'dislike')}
              aria-label={`Not interested in ${movie.title}`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isDisliked
                  ? 'border-amber-400/60 bg-amber-500/25 text-amber-300'
                  : 'border-white/15 bg-black/50 text-white hover:bg-white/15'
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDetails();
            }}
            aria-label={`Details for ${movie.title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-white hover:bg-white/15 cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Watch Progress Bar */}
        {typeof showProgress === 'number' && showProgress > 0 && showProgress < 100 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#22D3EE]"
              style={{ width: `${showProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Body with clean unboxed metadata */}
      <div className="p-3.5">
        <h3 className="truncate font-display text-sm font-semibold text-slate-900">
          {movie.title}
        </h3>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <span className="font-mono-tabular">{movie.releaseYear}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{movie.genres[0] || 'Cinema'}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{movie.runtime}m</span>
        </div>
      </div>
    </motion.article>
  );
};
