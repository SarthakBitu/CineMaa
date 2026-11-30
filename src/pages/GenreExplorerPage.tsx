import React, { useEffect, useState } from 'react';
import { GenreCard } from '../components/GenreCard';
import { MovieGrid } from '../components/MovieGrid';
import { TrailerModal } from '../components/TrailerModal';
import { AppLayout } from '../layouts/AppLayout';
import { api } from '../services/api';
import { Movie } from '../types/cinema';

const GENRE_ACCENTS: Record<string, string> = {
  'Sci-Fi': '#22D3EE',
  Thriller: '#EF4444',
  Drama: '#8B5CF6',
  Mystery: '#6366F1',
  Crime: '#F59E0B',
  Action: '#F97316',
  Comedy: '#10B981',
  Romance: '#EC4899',
  Animation: '#38BDF8',
  Horror: '#DC2626',
  Adventure: '#14B8A6',
  Fantasy: '#A855F7',
  Documentary: '#0EA5E9',
  History: '#D97706',
  Music: '#F43F5E',
};

export const GenreExplorerPage: React.FC = () => {
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('Sci-Fi');
  const [sort, setSort] = useState<string>('relevant');
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  useEffect(() => {
    api.get('/movies', { params: { sort } }).then((res) => {
      setAllMovies(res.data.movies || []);
    });
  }, [sort]);

  const genreCounts = Object.keys(GENRE_ACCENTS)
    .map((genre) => ({
      genre,
      count: allMovies.filter((m) => m.genres.includes(genre)).length,
    }))
    .filter((g) => g.count > 0);

  const filtered =
    selectedGenre === 'All'
      ? allMovies
      : allMovies.filter((m) => m.genres.includes(selectedGenre));

  return (
    <AppLayout
      bgVariant="ambient"
      activeGenre={selectedGenre}
      accentColor={GENRE_ACCENTS[selectedGenre]}
    >
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Genre Explorer
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse every cinematic movement ranked by your personal match score.
            </p>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort genre results"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-2xs focus:border-violet-600 focus:outline-none"
          >
            <option value="relevant">Sort: Best Match</option>
            <option value="rated">Sort: Highest Rated</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {genreCounts.map((item) => (
            <GenreCard
              key={item.genre}
              name={item.genre}
              count={item.count}
              selected={selectedGenre === item.genre}
              accentColor={GENRE_ACCENTS[item.genre] || '#8B5CF6'}
              onClick={() => setSelectedGenre(item.genre)}
            />
          ))}
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {selectedGenre} Cinema
            </h2>
            <span className="font-mono-tabular text-xs font-semibold text-cyan-700">
              {filtered.length} titles
            </span>
          </div>
          <MovieGrid movies={filtered} onPlayTrailer={setTrailerMovie} />
        </section>
      </div>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </AppLayout>
  );
};
