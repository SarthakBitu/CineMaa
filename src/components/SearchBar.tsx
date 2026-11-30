import React, { useEffect, useRef, useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SearchSuggestion } from '../types/cinema';
import { SearchSuggestions } from './SearchSuggestions';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit?: (val: string) => void;
  suggestions: SearchSuggestion[];
  recentSearches: string[];
  trendingSearches: string[];
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  suggestions,
  recentSearches,
  trendingSearches,
}) => {
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    onSubmit?.(value);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={value}
          onFocus={() => setFocused(true)}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search movies, actors, genres..."
          aria-label="Search movies, actors, genres"
          className="h-13 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-28 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition-colors focus:border-violet-600 focus:outline-none sm:text-base"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-24 rounded-lg p-1.5 text-slate-400 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Search</span>
        </button>
      </form>

      {focused && (
        <SearchSuggestions
          query={value}
          suggestions={suggestions}
          recentSearches={recentSearches}
          trendingSearches={trendingSearches}
          onSelectMovie={(movieId) => {
            setFocused(false);
            navigate(`/movie/${movieId}`);
          }}
          onSelectQuery={(q) => {
            setFocused(false);
            onChange(q);
            onSubmit?.(q);
          }}
        />
      )}
    </div>
  );
};
