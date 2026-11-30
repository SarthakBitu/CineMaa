import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Dna, Search, Sparkles, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DynamicMovieStrip, SHOWCASE_ORIGINAL_MOVIES } from '../components/DynamicMovieStrip';
import { Footer } from '../components/Footer';
import { MobileNavbar } from '../components/MobileNavbar';
import { Navbar } from '../components/Navbar';
import { QuantumGalaxyBackground } from '../components/QuantumGalaxyBackground';
import { TrailerModal } from '../components/TrailerModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Movie } from '../types/cinema';

const HERO_IMG = 'https://image.tmdb.org/t/p/w1280/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg';
const FLOATING_SHOWCASE = [
  {
    id: 'interstellar',
    title: 'Interstellar',
    meta: '2014 · Sci-Fi · 169m',
    match: '98% Match',
    rating: '8.7',
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    reason: 'Because you enjoy cosmic scale & relativistic tension',
  },
  {
    id: 'obsession',
    title: 'Obsession',
    meta: '1976 · Mystery · 98m',
    match: '94% Match',
    rating: '7.3',
    poster: 'https://upload.wikimedia.org/wikipedia/en/5/5a/Obsesson_1976_poster.jpg',
    reason: 'Haunting psychological thriller scored by Bernard Herrmann',
  },
  {
    id: 'blade-runner-2049',
    title: 'Blade Runner 2049',
    meta: '2017 · Neo-Noir · 164m',
    match: '95% Match',
    rating: '8.0',
    poster: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    reason: 'Matches your visual mystery & synth-noir profile',
  },
];

export const LandingPage: React.FC = () => {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  const [stripMovies, setStripMovies] = useState<Movie[]>(SHOWCASE_ORIGINAL_MOVIES);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  React.useEffect(() => {
    api
      .get('/movies/trending')
      .then((res) => {
        if (Array.isArray(res.data?.movies) && res.data.movies.length >= 6) {
          setStripMovies(res.data.movies);
        }
      })
      .catch(() => {
        // fallback to SHOWCASE_ORIGINAL_MOVIES
      });
  }, []);

  const handleLaunchDemo = async () => {
    setDemoLoading(true);
    try {
      await loginDemo('elena@cineverse.ai');
      navigate('/home');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col text-slate-900">
      <QuantumGalaxyBackground
        backdropVariant="hero"
        backdropUrl={HERO_IMG}
      />
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-10">
        {/* Hero Split */}
        <section className="grid items-center gap-12 py-8 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-6"
          >
            <p className="text-sm font-semibold tracking-wide text-cyan-700">
              CineMaa · Don’t just watch. Discover what comes next.
            </p>

            <h1 className="font-display text-5xl font-extrabold leading-[1.03] tracking-tight text-slate-950 sm:text-6xl lg:text-[64px] text-balance">
              CINEMA,
              <br />
              REIMAGINED.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Discover movies that match your taste, not just the algorithm. Explore transparent Movie DNA, mood-guided curation, and natural-language film search.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={user ? '/home' : '/discover'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0"
              >
                <span>Explore Movies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              {user ? (
                <Link
                  to="/taste-profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-xs transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Dna className="h-4 w-4 text-cyan-700" />
                  <span>Open Your Movie DNA</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-xs transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <span>Create Your Profile</span>
                  </Link>
                  <button
                    type="button"
                    disabled={demoLoading}
                    onClick={handleLaunchDemo}
                    className="text-sm font-semibold text-cyan-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {demoLoading ? 'Entering Demo...' : 'Try Instant Demo Profile →'}
                  </button>
                </>
              )}
            </div>
          </motion.div>

          {/* Floating Discovery Interface Preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="font-display text-sm font-semibold text-slate-900">
                    Live Taste Matching Preview
                  </p>
                  <p className="text-xs text-slate-500">
                    Transparent reasoning behind every film pick
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-cyan-700">
                  Taste Score 87/100
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {FLOATING_SHOWCASE.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: 0.15 + idx * 0.1 }}
                    onClick={() => navigate(`/movie/${item.id}`)}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-violet-400 hover:bg-violet-50/40 cursor-pointer"
                  >
                    <img
                      src={item.poster}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-20 w-14 rounded-xl object-cover shrink-0 shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate font-display text-base font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <span className="font-mono-tabular text-xs font-semibold text-cyan-700 shrink-0">
                          {item.match}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                        <span>{item.meta}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-slate-900 font-medium font-mono-tabular">
                          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                          {item.rating}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-xs text-slate-600">
                        {item.reason}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Moving Side-by-Side Original Movie Poster Icons with Cursor Hover Trailer & Rating */}
        <div className="mt-4">
          <DynamicMovieStrip
            movies={stripMovies}
            title="Now Playing Across Popular Cinema"
            subtitle="Hover any moving movie icon to preview its live trailer, rating & match score"
            onPlayTrailer={setTrailerMovie}
          />
        </div>

        {/* Core Capabilities Bento */}
        <section className="mt-16 grid gap-6 lg:grid-cols-3">
          <div className="glass-panel rounded-3xl p-7 lg:col-span-2">
            <p className="text-xs font-semibold text-cyan-700">01. Cinematic Intelligence</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
              Know why a film belongs in your queue
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Every recommendation weighs your genre affinity, rating history, watch completions, director resonance, and hidden-gem quality—and prints the exact reasoning directly beside each poster.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3 border-t border-slate-200 pt-5">
              <div>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">Sci-Fi · 92%</p>
                <p className="text-xs text-slate-500">Dynamic Movie DNA bars</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">7 Moods</p>
                <p className="text-xs text-slate-500">Emotional & pacing filters</p>
              </div>
              <div>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">55+ Films</p>
                <p className="text-xs text-slate-500">Curated + live TMDB sync</p>
              </div>
            </div>
          </div>

          <div className="glass-panel flex flex-col justify-between rounded-3xl p-7">
            <div>
              <p className="text-xs font-semibold text-violet-700">02. Smart Natural Search</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                Search how you think
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Try queries like “dark sci-fi movies”, “funny movies under 2 hours”, or “movies like Interstellar”.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                to="/discover?q=movies%20like%20Interstellar"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                <Search className="h-3.5 w-3.5 text-cyan-700" />
                movies like Interstellar
              </Link>
              <Link
                to="/discover?q=funny%20movies%20under%202%20hours"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                <Compass className="h-3.5 w-3.5 text-violet-700" />
                funny under 2 hours
              </Link>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-700" />
                Movie Roulette
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileNavbar />
      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </div>
  );
};
