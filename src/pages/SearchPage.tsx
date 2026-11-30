import React, { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { FilterPanel, SearchFilterState } from '../components/FilterPanel';
import { MovieCardSkeleton } from '../components/LoadingSkeleton';
import { MovieGrid } from '../components/MovieGrid';
import { SearchBar } from '../components/SearchBar';
import { TrailerModal } from '../components/TrailerModal';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { Movie, ParsedSmartQuery, SearchSuggestion } from '../types/cinema';

const DEFAULT_FILTERS: SearchFilterState = {
  genre: 'All',
  year: 'All',
  minRating: '',
  language: 'All',
  maxRuntime: '',
  minPopularity: '',
  sort: 'relevant',
};

const SMART_PRESETS = [
  'dark sci-fi movies',
  'funny movies under 2 hours',
  'best thriller movies',
  'movies like Interstellar',
];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [filters, setFilters] = useState<SearchFilterState>(DEFAULT_FILTERS);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [parsedSmart, setParsedSmart] = useState<ParsedSmartQuery | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 260);
    return () => clearTimeout(timer);
  }, [query]);

  const loadSearchMeta = useCallback(async () => {
    try {
      const res = await api.get('/search');
      setRecentSearches(res.data.recentSearches || []);
      setTrendingSearches(res.data.trendingSearches || []);
    } catch {
      // ignore non-critical search history load errors
    }
  }, []);

  useEffect(() => {
    void loadSearchMeta();
  }, [loadSearchMeta]);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/movies/search', {
        params: {
          q: debouncedQuery,
          ...filters,
        },
      });
      setMovies(res.data.movies || []);
      setSuggestions(res.data.suggestions || []);
      setParsedSmart(res.data.parsedSmart || null);
    } catch (err) {
      setError(extractApiError(err, 'Search failed. Please retry.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, filters]);

  useEffect(() => {
    void runSearch();
  }, [runSearch]);

  const handleSearchSubmit = async (val: string) => {
    setQuery(val);
    setDebouncedQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() });
      try {
        await api.post('/search/history', { query: val.trim(), resultCount: movies.length });
        void loadSearchMeta();
      } catch {
        // non-blocking
      }
    } else {
      setSearchParams({});
    }
  };

  const activeSearchGenre =
    filters.genre !== 'All' ? filters.genre : parsedSmart?.genres?.[0];

  return (
    <AppLayout bgVariant="ambient" activeGenre={activeSearchGenre}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Discover & Smart Search
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Search by title, actor, director, genre, or natural phrases like “movies like Interstellar”.
          </p>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSearchSubmit}
          suggestions={suggestions}
          recentSearches={recentSearches}
          trendingSearches={trendingSearches}
        />

        {/* Smart Search Quick Phrases */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Search:
          </span>
          {SMART_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => void handleSearchSubmit(preset)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs transition-colors hover:border-violet-400 hover:text-slate-900 cursor-pointer"
            >
              “{preset}”
            </button>
          ))}
        </div>

        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={() => {
            setFilters(DEFAULT_FILTERS);
            setQuery('');
            setSearchParams({});
          }}
        />

        {/* Parsed NLP Interpretation Banner */}
        {parsedSmart && debouncedQuery.trim() && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-700" />
              <span>
                Interpreted query <strong className="text-slate-900">“{debouncedQuery}”</strong>
                {parsedSmart.likeMovieTitle && ` → Films similar to ${parsedSmart.likeMovieTitle}`}
                {parsedSmart.genres.length > 0 && ` · Genres: ${parsedSmart.genres.join(', ')}`}
                {parsedSmart.maxRuntime && ` · Under ${parsedSmart.maxRuntime} min`}
                {parsedSmart.minRating && ` · Rating ≥ ${parsedSmart.minRating}`}
              </span>
            </div>
            <span className="font-mono-tabular font-semibold text-cyan-700">
              {movies.length} result{movies.length === 1 ? '' : 's'}
            </span>
          </div>
        )}

        {error ? (
          <ErrorState message={error} onRetry={runSearch} />
        ) : loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <MovieCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <MovieGrid
            movies={movies}
            onPlayTrailer={setTrailerMovie}
            emptyTitle="No matching films found"
            emptyMessage={`We couldn’t find matches for "${debouncedQuery || 'current filters'}". Try resetting filters or searching another title.`}
          />
        )}
      </div>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </AppLayout>
  );
};
