import React from 'react';
import { Movie } from '../types/cinema';
import { MovieCard } from './MovieCard';

interface MovieGridProps {
  movies: Movie[];
  onPlayTrailer?: (movie: Movie) => void;
  emptyTitle?: string;
  emptyMessage?: string;
}

export const MovieGrid: React.FC<MovieGridProps> = ({
  movies,
  onPlayTrailer,
  emptyTitle = 'No matching films found',
  emptyMessage = 'Try adjusting your filters or searching a different title, actor, or mood.',
}) => {
  if (!movies || movies.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center">
        <h3 className="font-display text-lg font-semibold text-slate-900">{emptyTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {movies.map((movie) => (
        <MovieCard
          key={movie.movieId}
          movie={movie}
          onPlayTrailer={onPlayTrailer}
          fluid
        />
      ))}
    </div>
  );
};
