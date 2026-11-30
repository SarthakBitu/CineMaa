import React from 'react';
import { Film, Search, Sparkles, User } from 'lucide-react';
import { SearchSuggestion } from '../types/cinema';

interface SearchSuggestionsProps {
  query: string;
  suggestions: SearchSuggestion[];
  recentSearches: string[];
  trendingSearches: string[];
  onSelectMovie: (movieId: string) => void;
  onSelectQuery: (q: string) => void;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  query,
  suggestions,
  recentSearches,
  trendingSearches,
  onSelectMovie,
  onSelectQuery,
}) => {
  const showLive = query.trim().length >= 2 && suggestions.length > 0;

  return (
    <div className="glass-panel-elevated absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl p-3 shadow-2xl">
      {showLive ? (
        <div className="space-y-1">
          <p className="px-2.5 py-1 text-xs font-medium text-slate-500">
            Instant Matches
          </p>
          {suggestions.map((item, idx) => (
            <button
              key={`${item.type}-${item.label}-${idx}`}
              type="button"
              onClick={() =>
                item.movieId ? onSelectMovie(item.movieId) : onSelectQuery(item.label)
              }
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-900 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {item.type === 'movie' ? (
                  <Film className="h-4 w-4 text-violet-600" />
                ) : (
                  <User className="h-4 w-4 text-cyan-700" />
                )}
                <span>{item.label}</span>
              </span>
              <span className="text-xs capitalize text-slate-500">{item.type}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 p-1">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-violet-600" />
              Trending & Smart Queries
            </p>
            <div className="space-y-1">
              {trendingSearches.slice(0, 5).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSelectQuery(q)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{q}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">Recent Searches</p>
            {recentSearches.length > 0 ? (
              <div className="space-y-1">
                {recentSearches.slice(0, 5).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSelectQuery(q)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5 text-cyan-700" />
                    <span className="truncate">{q}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Try natural phrases like “dark sci-fi movies” or “funny movies under 2 hours”.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
