import React, { useState } from 'react';
import { Check, Save } from 'lucide-react';
import { ErrorState } from '../components/ErrorState';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { extractApiError } from '../services/api';

const ALL_GENRES = [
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
];

const ALL_LANGUAGES = ['English', 'Korean', 'Japanese', 'French', 'Italian', 'Russian', 'German', 'Norwegian'];

export const SettingsPage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [genres, setGenres] = useState<string[]>(user?.favoriteGenres || []);
  const [languages, setLanguages] = useState<string[]>(user?.preferredLanguages || ['English']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <AppLayout>
        <ErrorState
          title="Sign in to access Settings"
          message="Customize your profile, preferred genres, and cinema languages."
          actionLink={{ to: '/login', label: 'Sign In' }}
        />
      </AppLayout>
    );
  }

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string, max: number) => {
    setSaved(false);
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else if (list.length < max) {
      setList([...list, item]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await updateProfile({
        name,
        favoriteGenres: genres,
        preferredLanguages: languages,
      });
      setSaved(true);
    } catch (err) {
      setError(extractApiError(err, 'Could not save settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Account & Taste Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Adjust your identity and recalibrate your recommendation weights.
          </p>
        </div>

        <form onSubmit={handleSave} className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {error}
            </div>
          )}
          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-xs text-cyan-800">
              <Check className="h-4 w-4 text-cyan-700" />
              Preferences saved. Your recommendation scores have been recalibrated.
            </div>
          )}

          <label className="block space-y-1.5 text-xs text-slate-600">
            <span>Display Name</span>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600">
              Favorite Genres (select up to 6)
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_GENRES.map((g) => {
                const active = genres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleItem(genres, setGenres, g, 6)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-violet-500 bg-violet-100 text-violet-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600">
              Preferred Languages (select up to 5)
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_LANGUAGES.map((l) => {
                const active = languages.includes(l);
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => toggleItem(languages, setLanguages, l, 5)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-cyan-600/50 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </form>
      </div>
    </AppLayout>
  );
};
