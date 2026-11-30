import React, { useCallback, useEffect, useState } from 'react';
import { Award, Heart, Play, Sparkles, Star, ThumbsDown } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { CinematicBootLoader } from '../components/LoadingSkeleton';
import { MovieRow } from '../components/MovieRow';
import { RatingComponent } from '../components/RatingComponent';
import { TrailerModal } from '../components/TrailerModal';
import { WatchlistButton } from '../components/WatchlistButton';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';
import { Movie } from '../types/cinema';

export const MovieDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, reactToMovie, recordWatchProgress, toggleWatchlist, watchlist } = useAuth();
  const navigate = useNavigate();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [rowTrailer, setRowTrailer] = useState<Movie | null>(null);

  const loadMovie = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/movies/${id}`);
      setMovie(res.data.movie);
      setSimilar(res.data.similar || []);
      setUserRating(res.data.userState?.rating ?? null);
    } catch (err) {
      setError(extractApiError(err, 'Movie unavailable.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadMovie();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadMovie]);

  const isLiked = movie && user ? user.likedMovies.includes(movie.movieId) : false;
  const isDisliked = movie && user ? user.dislikedMovies.includes(movie.movieId) : false;
  const currentWatchlist = movie ? watchlist.find((w) => w.movieId === movie.movieId) : null;

  const handleWatchTrailer = () => {
    if (movie && user) {
      void recordWatchProgress(movie.movieId, 45);
    }
    setTrailerOpen(true);
  };

  const handleReaction = async (type: 'like' | 'dislike') => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (movie) await reactToMovie(movie.movieId, type);
  };

  if (loading) {
    return (
      <AppLayout bgVariant="ambient">
        <CinematicBootLoader />
      </AppLayout>
    );
  }

  if (error || !movie) {
    return (
      <AppLayout bgVariant="ambient">
        <ErrorState
          title="Movie unavailable"
          message={error || 'We could not locate this title.'}
          actionLink={{ to: '/discover', label: 'Back to Discover' }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      bgVariant="movie"
      backdropUrl={movie.backdropUrl || movie.posterUrl}
      accentColor={movie.accentColor}
      activeGenre={movie.genres[0]}
    >
      <div className="space-y-14">
        {/* Main Cinematic Stage */}
        <section className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Crisp Sharp Poster */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-xl">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                referrerPolicy="no-referrer"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>

          {/* Film Details & Intelligence */}
          <div className="space-y-6 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                <span className="font-mono-tabular font-semibold text-cyan-700">
                  {movie.matchPercentage}% Match
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-slate-900">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  {movie.voteAverage.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{movie.releaseYear}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{movie.runtime} min</span>
                <span aria-hidden="true">·</span>
                <span>{movie.language}</span>
                <span aria-hidden="true">·</span>
                <span>{movie.ageRating}</span>
              </div>

              <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl text-balance">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="mt-2 text-base italic text-slate-500">“{movie.tagline}”</p>
              )}

              <p className="mt-3 text-sm font-medium text-slate-700">
                {movie.genres.join(' · ')}
              </p>
            </div>

            <p className="max-w-3xl text-base leading-relaxed text-slate-700">
              {movie.overview}
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleWatchTrailer}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-white" />
                Watch Trailer
              </button>

              <WatchlistButton movieId={movie.movieId} />

              <button
                type="button"
                onClick={() => handleReaction('like')}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isLiked
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                <span>{isLiked ? 'Liked' : 'Like'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleReaction('dislike')}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isDisliked
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <ThumbsDown className="h-4 w-4" />
                <span>Not Interested</span>
              </button>
            </div>

            {/* Watchlist Status & Interactive Rating */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="glass-panel rounded-2xl p-5">
                <RatingComponent
                  movieId={movie.movieId}
                  currentScore={userRating}
                  onRated={(s) => setUserRating(s)}
                />
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-2.5">
                <p className="text-xs text-slate-500">Watch Status</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['want', 'watching', 'watched'] as const).map((status) => {
                    const active = currentWatchlist?.status === status;
                    const labels = {
                      want: 'Want to Watch',
                      watching: 'Watching',
                      watched: 'Watched',
                    };
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          if (!user) return navigate('/login');
                          void toggleWatchlist(movie.movieId, status);
                        }}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-cyan-600/50 bg-cyan-50 text-cyan-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        {labels[status]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Why You'll Like This */}
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                <Sparkles className="h-4 w-4 text-cyan-700" />
                Why you’ll like this
              </h2>
              <p className="mt-2 text-sm text-slate-700">{movie.explanation}</p>
              <ul className="mt-3 grid gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                {movie.reasons.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>

            {/* Credits & Awards */}
            <div className="grid gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500">Director</p>
                <p className="mt-1 font-display text-base font-semibold text-slate-900">
                  {movie.director}
                </p>
                {movie.awards.length > 0 && (
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Award className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Recognition
                    </p>
                    <p className="mt-1 text-xs text-slate-700">{movie.awards.join(' · ')}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">Principal Cast</p>
                <div className="mt-2 space-y-1.5">
                  {movie.cast.map((member) => (
                    <div
                      key={member.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-medium text-slate-900">{member.name}</span>
                      <span className="text-xs text-slate-500">{member.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Similar Movies */}
        <MovieRow
          title={`Because You Looked At ${movie.title}`}
          subtitle="Intelligent matches sharing genre, themes, or directorial DNA"
          movies={similar}
          onPlayTrailer={setRowTrailer}
        />
      </div>

      <TrailerModal
        movie={trailerOpen ? movie : rowTrailer}
        onClose={() => {
          setTrailerOpen(false);
          setRowTrailer(null);
        }}
      />
    </AppLayout>
  );
};
