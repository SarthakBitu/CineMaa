import React, { useEffect, useState } from 'react';
import { Dices, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DynamicMovieStrip } from '../components/DynamicMovieStrip';
import { ErrorState } from '../components/ErrorState';
import { HeroMovie } from '../components/HeroMovie';
import { HeroSkeleton, MovieRowSkeleton } from '../components/LoadingSkeleton';
import { MovieRow } from '../components/MovieRow';
import { TrailerModal } from '../components/TrailerModal';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { DashboardRecommendations, Movie } from '../types/cinema';

const MOODS = [
  { id: 'relax', emoji: '😌', label: 'Relax' },
  { id: 'excited', emoji: '🔥', label: 'Excited' },
  { id: 'think', emoji: '🧠', label: 'Think' },
  { id: 'emotional', emoji: '❤️', label: 'Emotional' },
  { id: 'laugh', emoji: '😂', label: 'Laugh' },
  { id: 'thrilled', emoji: '😱', label: 'Thrilled' },
  { id: 'escape', emoji: '🌌', label: 'Escape' },
];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const HomeDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardRecommendations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodMovies, setMoodMovies] = useState<Movie[]>([]);
  const [moodLoading, setMoodLoading] = useState(false);

  const [rouletteMovie, setRouletteMovie] = useState<Movie | null>(null);
  const [rouletteBusy, setRouletteBusy] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/recommendations');
      setData(res.data);
    } catch (err) {
      setError(extractApiError(err, 'Could not load your cinema dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard();
  }, [user?._id]);

  const handleMoodSelect = async (moodId: string) => {
    if (selectedMood === moodId) {
      setSelectedMood(null);
      setMoodMovies([]);
      return;
    }
    setSelectedMood(moodId);
    setMoodLoading(true);
    try {
      const res = await api.get(`/movies/mood/${moodId}`);
      setMoodMovies(res.data.movies || []);
    } finally {
      setMoodLoading(false);
    }
  };

  const handleRoulette = async () => {
    setRouletteBusy(true);
    try {
      const res = await api.get('/movies/roulette');
      setRouletteMovie(res.data.movie || null);
    } finally {
      setRouletteBusy(false);
    }
  };

  const greetingName = user?.username || 'cinephile';

  const moodGenreMap: Record<string, string> = {
    relax: 'Animation',
    excited: 'Action',
    think: 'Sci-Fi',
    emotional: 'Drama',
    laugh: 'Comedy',
    thrilled: 'Thriller',
    escape: 'Fantasy',
  };
  const activeHomeGenre = selectedMood
    ? moodGenreMap[selectedMood]
    : data?.hero?.genres?.[0];

  return (
    <AppLayout
      bgVariant="ambient"
      backdropUrl={data?.hero?.backdropUrl}
      accentColor={data?.hero?.accentColor}
      activeGenre={activeHomeGenre}
    >
      {loading ? (
        <div className="space-y-10">
          <HeroSkeleton />
          <MovieRowSkeleton />
          <MovieRowSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDashboard} />
      ) : data ? (
        <div className="space-y-12">
          {/* Dynamic Personalized Hero */}
          <HeroMovie
            movie={data.hero}
            greeting={`${getTimeGreeting()}, ${greetingName}. Your next obsession is waiting.`}
            onPlayTrailer={setTrailerMovie}
          />

          {/* Moving Side-by-Side Poster Icons with Cursor Hover Trailer & Rating */}
          <DynamicMovieStrip
            movies={data.trendingTonight}
            title="Live Trending Reel"
            subtitle="Hover any moving poster icon to preview its trailer, rating & quick details"
            onPlayTrailer={setTrailerMovie}
          />

          {/* Mood Discovery + Movie Roulette Bar */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  What are you in the mood for?
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MOODS.map((m) => {
                    const active = selectedMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleMoodSelect(m.id)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-violet-600 bg-violet-100 text-violet-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        <span aria-hidden="true">{m.emoji}</span>
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  disabled={rouletteBusy}
                  onClick={handleRoulette}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Dices className="h-4 w-4" />
                  <span>{rouletteBusy ? 'Spinning...' : 'Surprise Me'}</span>
                </button>
              </div>
            </div>

            {/* Roulette Reveal */}
            {rouletteMovie && (
              <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <img
                    src={rouletteMovie.posterUrl}
                    alt={rouletteMovie.title}
                    referrerPolicy="no-referrer"
                    className="h-20 w-14 rounded-xl object-cover shrink-0 shadow-xs"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      Movie Roulette Pick · {rouletteMovie.matchPercentage}% Match
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                      {rouletteMovie.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {rouletteMovie.releaseYear} · {rouletteMovie.runtime}m · {rouletteMovie.explanation}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/movie/${rouletteMovie.movieId}`}
                    className="rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    Open Film
                  </Link>
                  <button
                    type="button"
                    onClick={() => setRouletteMovie(null)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Mood Filtered Results */}
            {selectedMood && (
              <div className="mt-6 border-t border-slate-200 pt-5">
                {moodLoading ? (
                  <MovieRowSkeleton />
                ) : (
                  <MovieRow
                    title={`Matched to your “${MOODS.find((x) => x.id === selectedMood)?.label}” mood`}
                    movies={moodMovies}
                    onPlayTrailer={setTrailerMovie}
                  />
                )}
              </div>
            )}
          </section>

          {/* All Intelligent Discovery Rows */}
          <MovieRow
            title="Continue Watching"
            subtitle="Pick up right where you left off"
            movies={data.continueWatching}
            onPlayTrailer={setTrailerMovie}
            showProgressBar
          />

          <MovieRow
            title={`Because You Watched ${data.becauseYouWatchedAnchor}`}
            subtitle="Thematic, tonal, and directorial resonance"
            movies={data.becauseYouWatched}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Perfect For You"
            subtitle="Top ranked by your Cinematic Intelligence score"
            movies={data.perfectForYou}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Trending Tonight"
            subtitle="Most explored across CineMaa right now"
            movies={data.trendingTonight}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Hidden Gems"
            subtitle="High critical acclaim with under-the-radar popularity"
            movies={data.hiddenGems}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Your Watchlist"
            subtitle="Films saved to your personal queue"
            movies={data.yourWatchlist}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title={`Popular in ${data.topGenreLabel}`}
            subtitle="Standouts from your primary taste DNA genre"
            movies={data.popularInYourGenres}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Top Rated"
            subtitle="Highest scoring films in the archive"
            movies={data.topRated}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="New Releases"
            subtitle="Contemporary cinema from 2022–2024"
            movies={data.newReleases}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Short Movies"
            subtitle="Complete stories in 105 minutes or less"
            movies={data.shortMovies}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Award Winners"
            subtitle="Oscar, Palme d’Or, and festival laureates"
            movies={data.awardWinners}
            onPlayTrailer={setTrailerMovie}
          />

          <MovieRow
            title="Underrated Movies"
            subtitle="Cult classics and overlooked masterworks"
            movies={data.underratedMovies}
            onPlayTrailer={setTrailerMovie}
          />
        </div>
      ) : null}

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </AppLayout>
  );
};
