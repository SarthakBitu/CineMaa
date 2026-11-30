import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';

export interface SearchFilterState {
  genre: string;
  year: string;
  minRating: string;
  language: string;
  maxRuntime: string;
  minPopularity: string;
  sort: string;
}

interface FilterPanelProps {
  filters: SearchFilterState;
  onChange: (next: SearchFilterState) => void;
  onReset: () => void;
}

const GENRES = [
  'All',
  'Sci-Fi',
  'Thriller',
  'Drama',
  'Mystery',
  'Crime',
  'Action',
  'Comedy',
  'Romance',
  'Animation',
  'Horror',
  'Adventure',
  'Fantasy',
  'Documentary',
  'History',
];

const YEARS = ['All', '2024', '2023', '2022', '2020s', '2010s', '2000s', '1990s', '1970s'];
const LANGUAGES = ['All', 'English', 'Korean', 'Japanese', 'French', 'Italian', 'Russian', 'German', 'Norwegian', 'Telugu'];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  const update = (key: keyof SearchFilterState, val: string) => {
    onChange({ ...filters, [key]: val });
  };

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-cyan-700" />
          <span>Refine Discovery</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <label className="space-y-1 text-xs text-slate-600">
          <span>Genre</span>
          <select
            value={filters.genre}
            onChange={(e) => update('genre', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Year / Era</span>
          <select
            value={filters.year}
            onChange={(e) => update('year', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Min Rating</span>
          <select
            value={filters.minRating}
            onChange={(e) => update('minRating', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            <option value="">Any Rating</option>
            <option value="7.0">7.0+</option>
            <option value="7.5">7.5+</option>
            <option value="8.0">8.0+</option>
            <option value="8.5">8.5+</option>
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Language</span>
          <select
            value={filters.language}
            onChange={(e) => update('language', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Runtime</span>
          <select
            value={filters.maxRuntime}
            onChange={(e) => update('maxRuntime', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            <option value="">Any Length</option>
            <option value="95">Short (≤ 95m)</option>
            <option value="120">Under 2 hrs</option>
            <option value="150">Under 2.5 hrs</option>
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Popularity</span>
          <select
            value={filters.minPopularity}
            onChange={(e) => update('minPopularity', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            <option value="">All Films</option>
            <option value="75">Mainstream (75+)</option>
            <option value="50">Popular (50+)</option>
          </select>
        </label>

        <label className="space-y-1 text-xs text-slate-600">
          <span>Sort By</span>
          <select
            value={filters.sort}
            onChange={(e) => update('sort', e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
          >
            <option value="relevant">Most Relevant</option>
            <option value="rated">Highest Rated</option>
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
          </select>
        </label>
      </div>
    </div>
  );
};
