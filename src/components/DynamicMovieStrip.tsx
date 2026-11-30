import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Play, Sparkles, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Movie } from '../types/cinema';

interface DynamicMovieStripProps {
  movies?: Movie[];
  title?: string;
  subtitle?: string;
  onPlayTrailer?: (movie: Movie) => void;
}

export const SHOWCASE_ORIGINAL_MOVIES: Movie[] = [
  {
    movieId: 'interstellar',
    tmdbId: 157336,
    title: 'Interstellar',
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    overview: 'A former NASA pilot leads a crew through a wormhole near Saturn to find a new home for humanity across relativistic time.',
    releaseYear: 2014,
    releaseDate: '2014-11-05',
    runtime: 169,
    genres: ['Sci-Fi', 'Drama', 'Adventure'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 8.7,
    popularity: 96,
    posterUrl: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w1280/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg',
    accentColor: '#9F1239',
    director: 'Christopher Nolan',
    cast: [
      { name: 'Matthew McConaughey', character: 'Cooper' },
      { name: 'Anne Hathaway', character: 'Brand' },
    ],
    trailerYoutubeId: 'zSWdZVtXT7E',
    moods: ['think', 'escape', 'emotional'],
    awards: ['Academy Award — Best Visual Effects'],
    themes: ['Relativity & Time', 'Cosmic Survival'],
    featured: true,
    similarIds: [],
    matchPercentage: 98,
    explanation: 'Cosmic scale, emotional gravity, and visionary Sci-Fi storytelling.',
    reasons: ['Matches your Sci-Fi & Mystery DNA'],
  },
  {
    movieId: 'obsession',
    tmdbId: 39344,
    title: 'Obsession',
    tagline: 'A haunting spiral of memory, devotion, and shadowed identity.',
    overview: 'A bereaved New Orleans businessman encounters a woman in Florence who bears an uncanny resemblance to his late wife, drawing him into a hypnotic psychological mystery.',
    releaseYear: 1976,
    releaseDate: '1976-08-01',
    runtime: 98,
    genres: ['Thriller', 'Mystery', 'Drama'],
    language: 'English',
    ageRating: 'PG',
    voteAverage: 7.3,
    popularity: 82,
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/5/5a/Obsesson_1976_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/5/5a/Obsesson_1976_poster.jpg',
    accentColor: '#881337',
    director: 'Brian De Palma',
    cast: [
      { name: 'Cliff Robertson', character: 'Michael Courtland' },
      { name: 'Geneviève Bujold', character: 'Elizabeth / Sandra' },
    ],
    trailerYoutubeId: 'oS0zJ8tS7xE',
    moods: ['think', 'thrilled', 'emotional'],
    awards: ['Academy Award Nominee — Best Original Score'],
    themes: ['Psychological Mystery', 'Obsession'],
    featured: true,
    similarIds: [],
    matchPercentage: 94,
    explanation: 'Lush noir suspense scored by Bernard Herrmann with gripping twists.',
    reasons: ['High Psychological Thriller resonance'],
  },
  {
    movieId: 'inception',
    tmdbId: 27205,
    title: 'Inception',
    tagline: 'Your mind is the scene of the crime.',
    overview: 'A skilled thief who steals corporate secrets through dream-sharing technology takes on an impossible inverse job: planting an idea in a target’s subconscious.',
    releaseYear: 2010,
    releaseDate: '2010-07-16',
    runtime: 148,
    genres: ['Sci-Fi', 'Action', 'Thriller'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 8.8,
    popularity: 95,
    posterUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    accentColor: '#9F1239',
    director: 'Christopher Nolan',
    cast: [{ name: 'Leonardo DiCaprio', character: 'Dom Cobb' }],
    trailerYoutubeId: 'YoHD9XEInc0',
    moods: ['think', 'excited', 'thrilled'],
    awards: ['4 Academy Awards'],
    themes: ['Lucid Architecture', 'Heist'],
    featured: true,
    similarIds: [],
    matchPercentage: 97,
    explanation: 'Layered dream architecture with relentless thriller pacing.',
    reasons: ['Directed by Christopher Nolan'],
  },
  {
    movieId: 'the-dark-knight',
    tmdbId: 155,
    title: 'The Dark Knight',
    tagline: 'Why so serious?',
    overview: 'When the Joker wreaks chaos on Gotham, Batman confronts the ultimate psychological and moral test of his crusade.',
    releaseYear: 2008,
    releaseDate: '2008-07-18',
    runtime: 152,
    genres: ['Action', 'Crime', 'Thriller'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 9.0,
    popularity: 95,
    posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    accentColor: '#BE123C',
    director: 'Christopher Nolan',
    cast: [{ name: 'Christian Bale', character: 'Bruce Wayne' }],
    trailerYoutubeId: 'EXeTwQWrcwY',
    moods: ['excited', 'thrilled'],
    awards: ['2 Academy Awards'],
    themes: ['Order vs Chaos'],
    featured: true,
    similarIds: [],
    matchPercentage: 96,
    explanation: 'Landmark crime thriller anchored by iconic tension and score.',
    reasons: ['Top-rated Crime Thriller'],
  },
  {
    movieId: 'oppenheimer',
    tmdbId: 872585,
    title: 'Oppenheimer',
    tagline: 'The world forever changes.',
    overview: 'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
    releaseYear: 2023,
    releaseDate: '2023-07-21',
    runtime: 180,
    genres: ['Drama', 'History', 'Thriller'],
    language: 'English',
    ageRating: 'R',
    voteAverage: 8.4,
    popularity: 95,
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    accentColor: '#9F1239',
    director: 'Christopher Nolan',
    cast: [{ name: 'Cillian Murphy', character: 'J. Robert Oppenheimer' }],
    trailerYoutubeId: 'uYPbbksJxIg',
    moods: ['think', 'thrilled'],
    awards: ['7 Academy Awards — Best Picture'],
    themes: ['Scientific Consequence'],
    featured: true,
    similarIds: [],
    matchPercentage: 95,
    explanation: 'Relentless biographical thriller with monumental IMAX craft.',
    reasons: ['Best Picture winner'],
  },
  {
    movieId: 'dune-part-two',
    tmdbId: 693134,
    title: 'Dune: Part Two',
    tagline: 'Long live the fighters.',
    overview: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    releaseYear: 2024,
    releaseDate: '2024-03-01',
    runtime: 166,
    genres: ['Sci-Fi', 'Adventure', 'Action'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 8.5,
    popularity: 98,
    posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    accentColor: '#B45309',
    director: 'Denis Villeneuve',
    cast: [{ name: 'Timothée Chalamet', character: 'Paul Atreides' }],
    trailerYoutubeId: 'Way9Dexny3w',
    moods: ['excited', 'escape'],
    awards: ['Academy Award Nominee — Best Picture'],
    themes: ['Desert Mythology'],
    featured: true,
    similarIds: [],
    matchPercentage: 95,
    explanation: 'Operatic Sci-Fi spectacle directed by Denis Villeneuve.',
    reasons: ['Matches your epic Sci-Fi appetite'],
  },
  {
    movieId: 'blade-runner-2049',
    tmdbId: 335984,
    title: 'Blade Runner 2049',
    tagline: 'The key to the future is finally unearthed.',
    overview: 'Young Blade Runner K unearths a long-buried biological secret that leads him on a quest to find Rick Deckard.',
    releaseYear: 2017,
    releaseDate: '2017-10-06',
    runtime: 164,
    genres: ['Sci-Fi', 'Mystery', 'Drama'],
    language: 'English',
    ageRating: 'R',
    voteAverage: 8.0,
    popularity: 85,
    posterUrl: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    accentColor: '#BE123C',
    director: 'Denis Villeneuve',
    cast: [{ name: 'Ryan Gosling', character: 'K' }],
    trailerYoutubeId: 'gCcx85zbxz4',
    moods: ['think', 'escape'],
    awards: ['2 Academy Awards'],
    themes: ['Neo-Noir Dystopia'],
    featured: true,
    similarIds: [],
    matchPercentage: 94,
    explanation: 'Hypnotic neo-noir mystery with Roger Deakins cinematography.',
    reasons: ['Matches your visual mystery profile'],
  },
  {
    movieId: 'parasite',
    tmdbId: 496243,
    title: 'Parasite',
    tagline: 'Act like you own the place.',
    overview: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the Kim family and the wealthy Park household.',
    releaseYear: 2019,
    releaseDate: '2019-05-30',
    runtime: 132,
    genres: ['Thriller', 'Drama', 'Comedy'],
    language: 'Korean',
    ageRating: 'R',
    voteAverage: 8.6,
    popularity: 91,
    posterUrl: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    accentColor: '#9F1239',
    director: 'Bong Joon-ho',
    cast: [{ name: 'Song Kang-ho', character: 'Ki-taek' }],
    trailerYoutubeId: '5xH0HfJHsaY',
    moods: ['think', 'thrilled'],
    awards: ['Academy Award — Best Picture'],
    themes: ['Class Divide'],
    featured: true,
    similarIds: [],
    matchPercentage: 96,
    explanation: 'Razor-sharp thriller satire packed with unforgettable turns.',
    reasons: ['Palme d’Or & Best Picture Winner'],
  },
  {
    movieId: 'whiplash',
    tmdbId: 244786,
    title: 'Whiplash',
    tagline: 'The road to greatness can take you to the edge.',
    overview: 'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an obsessive instructor.',
    releaseYear: 2014,
    releaseDate: '2014-10-10',
    runtime: 107,
    genres: ['Drama', 'Music', 'Thriller'],
    language: 'English',
    ageRating: 'R',
    voteAverage: 8.5,
    popularity: 88,
    posterUrl: 'https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg',
    accentColor: '#9F1239',
    director: 'Damien Chazelle',
    cast: [{ name: 'Miles Teller', character: 'Andrew Neiman' }],
    trailerYoutubeId: '7d_jQycdQGo',
    moods: ['excited', 'thrilled'],
    awards: ['3 Academy Awards'],
    themes: ['Creative Obsession'],
    featured: true,
    similarIds: [],
    matchPercentage: 95,
    explanation: 'Electrifying study of artistic obsession and perfection.',
    reasons: ['Intense dramatic pacing'],
  },
  {
    movieId: 'across-the-spider-verse',
    tmdbId: 569094,
    title: 'Spider-Man: Across the Spider-Verse',
    tagline: 'It’s how you wear the mask that matters.',
    overview: 'Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence.',
    releaseYear: 2023,
    releaseDate: '2023-06-02',
    runtime: 140,
    genres: ['Animation', 'Action', 'Adventure'],
    language: 'English',
    ageRating: 'PG',
    voteAverage: 8.4,
    popularity: 92,
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    accentColor: '#E11D48',
    director: 'Joaquim Dos Santos',
    cast: [{ name: 'Shameik Moore', character: 'Miles Morales' }],
    trailerYoutubeId: 'cqGjhVJWtEg',
    moods: ['excited', 'escape'],
    awards: ['Oscar Nominee — Best Animated Feature'],
    themes: ['Multiverse Destiny'],
    featured: true,
    similarIds: [],
    matchPercentage: 94,
    explanation: 'Kinetic visual artistry and kinetic multiverse storytelling.',
    reasons: ['Visually groundbreaking animation'],
  },
  {
    movieId: 'the-batman',
    tmdbId: 414906,
    title: 'The Batman',
    tagline: 'Unmask the truth.',
    overview: 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city’s hidden corruption.',
    releaseYear: 2022,
    releaseDate: '2022-03-04',
    runtime: 176,
    genres: ['Crime', 'Mystery', 'Action'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 7.7,
    popularity: 90,
    posterUrl: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    accentColor: '#991B1B',
    director: 'Matt Reeves',
    cast: [{ name: 'Robert Pattinson', character: 'Bruce Wayne' }],
    trailerYoutubeId: 'mqqft2x_Aa4',
    moods: ['thrilled', 'think'],
    awards: ['3 Oscar Nominations'],
    themes: ['Noir Detective'],
    featured: true,
    similarIds: [],
    matchPercentage: 92,
    explanation: 'Rain-soaked detective noir steeped in mystery.',
    reasons: ['Dark atmospheric crime mystery'],
  },
  {
    movieId: 'john-wick-4',
    tmdbId: 603692,
    title: 'John Wick: Chapter 4',
    tagline: 'No way back, one way out.',
    overview: 'John Wick uncovers a path to defeating The High Table, facing off against a new enemy with powerful alliances across the globe.',
    releaseYear: 2023,
    releaseDate: '2023-03-24',
    runtime: 169,
    genres: ['Action', 'Thriller', 'Crime'],
    language: 'English',
    ageRating: 'R',
    voteAverage: 7.8,
    popularity: 91,
    posterUrl: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
    accentColor: '#BE123C',
    director: 'Chad Stahelski',
    cast: [{ name: 'Keanu Reeves', character: 'John Wick' }],
    trailerYoutubeId: 'qEVUtrk8_B4',
    moods: ['excited', 'thrilled'],
    awards: ['Critics Choice Super Award'],
    themes: ['Neon Action Choreography'],
    featured: true,
    similarIds: [],
    matchPercentage: 91,
    explanation: 'Choreographed neon action with relentless momentum.',
    reasons: ['High-octane action spectacle'],
  },
  {
    movieId: 'se7en',
    tmdbId: 807,
    title: 'Se7en',
    tagline: 'Seven deadly sins. Seven ways to die.',
    overview: 'Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.',
    releaseYear: 1995,
    releaseDate: '1995-09-22',
    runtime: 127,
    genres: ['Crime', 'Mystery', 'Thriller'],
    language: 'English',
    ageRating: 'R',
    voteAverage: 8.4,
    popularity: 88,
    posterUrl: 'https://image.tmdb.org/t/p/w500/628Dep6AxEtDxjZoGP78TsOxYbK.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/628Dep6AxEtDxjZoGP78TsOxYbK.jpg',
    accentColor: '#881337',
    director: 'David Fincher',
    cast: [{ name: 'Brad Pitt', character: 'David Mills' }],
    trailerYoutubeId: 'znmZoVkCjpI',
    moods: ['thrilled', 'think'],
    awards: ['Oscar Nominee'],
    themes: ['Psychological Noir'],
    featured: true,
    similarIds: [],
    matchPercentage: 95,
    explanation: 'Masterclass in dread, atmospheric shadows, and mystery.',
    reasons: ['Fincher signature thriller'],
  },
  {
    movieId: 'la-la-land',
    tmdbId: 313369,
    title: 'La La Land',
    tagline: 'Here’s to the fools who dream.',
    overview: 'While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations.',
    releaseYear: 2016,
    releaseDate: '2016-12-09',
    runtime: 128,
    genres: ['Romance', 'Drama', 'Music'],
    language: 'English',
    ageRating: 'PG-13',
    voteAverage: 7.9,
    popularity: 86,
    posterUrl: 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg',
    accentColor: '#9F1239',
    director: 'Damien Chazelle',
    cast: [{ name: 'Emma Stone', character: 'Mia' }],
    trailerYoutubeId: '0pdqf4P9MB8',
    moods: ['emotional', 'relax'],
    awards: ['6 Academy Awards'],
    themes: ['Ambition & Love'],
    featured: true,
    similarIds: [],
    matchPercentage: 92,
    explanation: 'Dreamlike musical romance bathed in twilight cinema.',
    reasons: ['6-time Academy Award winner'],
  },
];

interface HoveredState {
  movie: Movie;
  rect: DOMRect;
}

export const DynamicMovieStrip: React.FC<DynamicMovieStripProps> = ({
  movies,
  title = 'Live Popular Cinema Reel',
  subtitle = 'Hover any moving poster icon to preview its trailer, rating & match score',
  onPlayTrailer,
}) => {
  const navigate = useNavigate();
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const speedRef = useRef(0.65);
  const isPausedRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [embedReady, setEmbedReady] = useState(false);

  const items = useMemo(() => {
    const base = movies && movies.length >= 6 ? movies.slice(0, 16) : SHOWCASE_ORIGINAL_MOVIES;
    return base;
  }, [movies]);

  // Duplicate list for seamless infinite horizontal conveyor motion
  const loopedItems = useMemo(() => [...items, ...items], [items]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const animate = () => {
      const targetSpeed = isPausedRef.current ? 0 : 0.65;
      speedRef.current += (targetSpeed - speedRef.current) * 0.12;

      if (trackRef.current && speedRef.current > 0.005) {
        const halfWidth = trackRef.current.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current = (offsetRef.current + speedRef.current) % halfWidth;
          trackRef.current.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [loopedItems.length]);

  useEffect(() => {
    if (!hovered) {
      setEmbedReady(false);
      return;
    }
    const timer = window.setTimeout(() => setEmbedReady(true), 220);
    return () => window.clearTimeout(timer);
  }, [hovered?.movie.movieId]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      isPausedRef.current = false;
      setHovered(null);
    }, 140);
  };

  const handleIconEnter = (movie: Movie, el: HTMLElement) => {
    clearCloseTimer();
    isPausedRef.current = true;
    setHovered({
      movie,
      rect: el.getBoundingClientRect(),
    });
  };

  // Keep popup clamped inside viewport horizontally and vertically
  const popupCoords = useMemo(() => {
    if (!hovered || typeof window === 'undefined') return null;
    const width = 320;
    const height = 310;
    const margin = 14;
    const rawLeft = hovered.rect.left + hovered.rect.width / 2 - width / 2;
    const left = Math.max(margin, Math.min(window.innerWidth - width - margin, rawLeft));
    const preferTop = hovered.rect.top - height - 10;
    const top = preferTop > 72 ? preferTop : Math.min(window.innerHeight - height - margin, hovered.rect.bottom + 10);
    return { left, top, width };
  }, [hovered]);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/95 px-4 py-4 shadow-sm backdrop-blur-xl sm:px-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-rose-600" />
          <h2 className="font-display text-sm font-semibold text-slate-900 sm:text-base">
            {title}
          </h2>
        </div>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      {/* Edge fade masks */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent" />

        <div
          ref={trackRef}
          className="flex w-max items-center gap-3 py-1.5 will-change-transform"
        >
          {loopedItems.map((movie, idx) => {
            const isActive = hovered?.movie.movieId === movie.movieId;
            return (
              <button
                key={`${movie.movieId}-${idx}`}
                type="button"
                onMouseEnter={(e) => handleIconEnter(movie, e.currentTarget)}
                onMouseLeave={scheduleClose}
                onFocus={(e) => handleIconEnter(movie, e.currentTarget)}
                onBlur={scheduleClose}
                onClick={() => navigate(`/movie/${movie.movieId}`)}
                aria-label={`${movie.title} (${movie.releaseYear}) — Rating ${movie.voteAverage.toFixed(1)}`}
                className={`group relative h-[112px] w-[76px] shrink-0 overflow-hidden rounded-xl border transition-all duration-200 sm:h-[128px] sm:w-[88px] cursor-pointer ${
                  isActive
                    ? 'scale-110 border-rose-500 shadow-[0_12px_28px_rgba(225,29,72,0.28)] z-20'
                    : 'border-slate-200 hover:border-rose-400'
                }`}
              >
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute inset-x-1.5 bottom-1.5 text-left">
                  <p className="truncate text-[10px] font-semibold leading-tight text-white">
                    {movie.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-0.5 font-mono-tabular text-[10px] text-amber-300">
                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                    {movie.voteAverage.toFixed(1)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Cursor Pop-Up Card with Live Trailer Preview, Rating & Quick Actions */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {hovered && popupCoords && (
              <motion.div
                key={hovered.movie.movieId}
                initial={{ opacity: 0, scale: 0.92, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 4 }}
                transition={{ duration: 0.16 }}
                onMouseEnter={() => {
                  clearCloseTimer();
                  isPausedRef.current = true;
                }}
                onMouseLeave={scheduleClose}
                style={{
                  position: 'fixed',
                  left: popupCoords.left,
                  top: popupCoords.top,
                  width: popupCoords.width,
                  zIndex: 60,
                }}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.2)]"
              >
                {/* Live Muted Trailer Preview + Backdrop Fallback */}
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <img
                    src={hovered.movie.backdropUrl || hovered.movie.posterUrl}
                    alt={hovered.movie.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-85"
                  />
                  {embedReady && hovered.movie.trailerYoutubeId && (
                    <iframe
                      title={`${hovered.movie.title} Trailer Preview`}
                      src={`https://www.youtube-nocookie.com/embed/${hovered.movie.trailerYoutubeId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1`}
                      allow="autoplay; encrypted-media"
                      className="pointer-events-none absolute inset-0 h-full w-full border-0"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/35" />

                  <div className="absolute left-3 right-3 top-2.5 flex items-center justify-between font-mono-tabular text-xs">
                    <span className="rounded-md bg-black/65 px-2 py-0.5 font-semibold text-rose-300">
                      {hovered.movie.matchPercentage || 94}% Match
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-white">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {hovered.movie.voteAverage.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Metadata + Actions */}
                <div className="space-y-2.5 p-3.5">
                  <div>
                    <h3 className="truncate font-display text-base font-bold text-slate-900">
                      {hovered.movie.title}
                    </h3>
                    <p className="mt-0.5 truncate font-mono-tabular text-xs text-slate-500">
                      {hovered.movie.releaseYear} · {hovered.movie.runtime}m ·{' '}
                      {hovered.movie.genres.slice(0, 2).join(' / ')}
                    </p>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {hovered.movie.overview}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        const target = hovered.movie;
                        setHovered(null);
                        isPausedRef.current = false;
                        if (onPlayTrailer) {
                          onPlayTrailer(target);
                        } else {
                          navigate(`/movie/${target.movieId}`);
                        }
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-600 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>Watch Trailer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const id = hovered.movie.movieId;
                        setHovered(null);
                        isPausedRef.current = false;
                        navigate(`/movie/${id}`);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer"
                    >
                      <Info className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
