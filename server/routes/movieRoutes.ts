import { Router } from 'express';
import { AuthRequest, optionalAuth } from '../middleware/auth.js';
import {
  getBecauseYouWatched,
  ParsedSmartQuery,
  parseSmartSearchQuery,
  scoreMoviesForUser,
} from '../services/recommendationService.js';
import { store } from '../services/storeService.js';
import { fetchTmdbMovieDetails, isTmdbEnabled, searchTmdbMovies } from '../services/tmdbService.js';

const router = Router();

async function getScoredCatalog(req: AuthRequest) {
  const allMovies = await store.getAllMovies();
  const user = req.user || null;
  const [ratings, history] = user
    ? await Promise.all([store.getUserRatings(user._id), store.getUserHistory(user._id)])
    : [[], []];
  return {
    allMovies,
    user,
    ratings,
    history,
    scored: scoreMoviesForUser(allMovies, user, ratings, history, false),
  };
}

// GET /api/movies
router.get('/', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const {
    genre,
    year,
    minRating,
    language,
    maxRuntime,
    sort = 'popular',
  } = req.query as Record<string, string | undefined>;

  let list = scored;
  if (genre && genre !== 'All') {
    list = list.filter((m) => m.genres.some((g) => g.toLowerCase() === genre.toLowerCase()));
  }
  if (year && year !== 'All') {
    if (year.endsWith('s')) {
      const decadeStart = Number(year.slice(0, 4));
      list = list.filter((m) => m.releaseYear >= decadeStart && m.releaseYear < decadeStart + 10);
    } else {
      list = list.filter((m) => m.releaseYear === Number(year));
    }
  }
  if (minRating) {
    list = list.filter((m) => m.voteAverage >= Number(minRating));
  }
  if (language && language !== 'All') {
    list = list.filter((m) => m.language.toLowerCase() === language.toLowerCase());
  }
  if (maxRuntime) {
    list = list.filter((m) => m.runtime <= Number(maxRuntime));
  }

  if (sort === 'rated') list = [...list].sort((a, b) => b.voteAverage - a.voteAverage);
  else if (sort === 'newest') list = [...list].sort((a, b) => b.releaseYear - a.releaseYear);
  else if (sort === 'relevant') list = [...list].sort((a, b) => b.matchPercentage - a.matchPercentage);
  else list = [...list].sort((a, b) => b.popularity - a.popularity);

  res.json({ movies: list, total: list.length });
});

// GET /api/movies/trending
router.get('/trending', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const trending = [...scored].sort((a, b) => b.popularity - a.popularity).slice(0, 16);
  res.json({ movies: trending });
});

// GET /api/movies/popular
router.get('/popular', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const popular = [...scored].sort((a, b) => b.popularity * 0.7 + b.voteAverage * 3 - (a.popularity * 0.7 + a.voteAverage * 3)).slice(0, 16);
  res.json({ movies: popular });
});

// GET /api/movies/top-rated
router.get('/top-rated', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const topRated = [...scored].sort((a, b) => b.voteAverage - a.voteAverage).slice(0, 16);
  res.json({ movies: topRated });
});

// GET /api/movies/new-releases
router.get('/new-releases', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const newest = [...scored]
    .filter((m) => m.releaseYear >= 2022)
    .sort((a, b) => b.releaseYear - a.releaseYear || b.popularity - a.popularity)
    .slice(0, 16);
  res.json({ movies: newest });
});

// GET /api/movies/hidden-gems
router.get('/hidden-gems', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const gems = scored
    .filter((m) => m.voteAverage >= 7.4 && m.popularity <= 56)
    .sort((a, b) => b.voteAverage - a.voteAverage)
    .slice(0, 14);
  res.json({ movies: gems });
});

// GET /api/movies/mood/:mood
router.get('/mood/:mood', optionalAuth, async (req: AuthRequest, res) => {
  const mood = String(req.params.mood || '').toLowerCase();
  const { scored } = await getScoredCatalog(req);
  const matched = scored.filter((m) => m.moods.includes(mood));
  res.json({ mood, movies: matched.length ? matched : scored.slice(0, 12) });
});

// GET /api/movies/roulette
router.get('/roulette', optionalAuth, async (req: AuthRequest, res) => {
  const { scored } = await getScoredCatalog(req);
  const topPool = scored.slice(0, Math.min(18, scored.length));
  const pick = topPool[Math.floor(Math.random() * topPool.length)] || scored[0];
  res.json({ movie: pick });
});

// GET /api/movies/search
router.get('/search', optionalAuth, async (req: AuthRequest, res) => {
  const {
    q = '',
    genre,
    year,
    minRating,
    language,
    maxRuntime,
    minPopularity,
    sort = 'relevant',
    smart = 'true',
  } = req.query as Record<string, string | undefined>;

  const { allMovies, scored, user, ratings, history } = await getScoredCatalog(req);
  const rawQuery = (q || '').trim();

  let parsedSmart: ParsedSmartQuery | null = null;
  let results = scored;

  if (rawQuery) {
    if (smart !== 'false') {
      parsedSmart = await parseSmartSearchQuery(rawQuery, allMovies);
    }

    if (parsedSmart?.likeMovieTitle) {
      const target = allMovies.find((m) =>
        m.title.toLowerCase().includes(parsedSmart!.likeMovieTitle!.toLowerCase())
      );
      if (target) {
        results = getBecauseYouWatched(target, allMovies, user, ratings, history);
      }
    } else {
      const kw = (parsedSmart?.keywords ?? rawQuery).toLowerCase();
      results = scored.filter((m) => {
        if (parsedSmart?.genres.length) {
          const hasAllGenres = parsedSmart.genres.some((g) => m.genres.includes(g));
          if (!hasAllGenres) return false;
        }
        if (parsedSmart?.maxRuntime && m.runtime > parsedSmart.maxRuntime) return false;
        if (parsedSmart?.minRating && m.voteAverage < parsedSmart.minRating) return false;
        if (parsedSmart?.mood && !m.moods.includes(parsedSmart.mood) && !kw) return false;

        if (!kw) return true;
        return (
          m.title.toLowerCase().includes(kw) ||
          m.director.toLowerCase().includes(kw) ||
          m.overview.toLowerCase().includes(kw) ||
          m.genres.some((g) => g.toLowerCase().includes(kw)) ||
          m.themes.some((t) => t.toLowerCase().includes(kw)) ||
          m.cast.some((c) => c.name.toLowerCase().includes(kw)) ||
          m.language.toLowerCase().includes(kw) ||
          String(m.releaseYear) === kw
        );
      });

      // Optionally enrich with live TMDB results if TMDB_API_KEY is configured and query is specific
      if (isTmdbEnabled() && rawQuery.length >= 3 && results.length < 6) {
        const tmdbHits = await searchTmdbMovies(rawQuery);
        const existingTitles = new Set(results.map((r) => r.title.toLowerCase()));
        const extra = scoreMoviesForUser(
          tmdbHits.filter((t) => !existingTitles.has(t.title.toLowerCase())),
          user,
          ratings,
          history
        );
        results = [...results, ...extra];
      }
    }
  }

  // Apply explicit UI filters
  if (genre && genre !== 'All') {
    results = results.filter((m) => m.genres.some((g) => g.toLowerCase() === genre.toLowerCase()));
  }
  if (year && year !== 'All') {
    if (year.endsWith('s')) {
      const dec = Number(year.slice(0, 4));
      results = results.filter((m) => m.releaseYear >= dec && m.releaseYear < dec + 10);
    } else {
      results = results.filter((m) => m.releaseYear === Number(year));
    }
  }
  if (minRating && Number(minRating) > 0) {
    results = results.filter((m) => m.voteAverage >= Number(minRating));
  }
  if (language && language !== 'All') {
    results = results.filter((m) => m.language.toLowerCase() === language.toLowerCase());
  }
  if (maxRuntime && Number(maxRuntime) > 0) {
    results = results.filter((m) => m.runtime <= Number(maxRuntime));
  }
  if (minPopularity && Number(minPopularity) > 0) {
    results = results.filter((m) => m.popularity >= Number(minPopularity));
  }

  // Sorting
  const effectiveSort = parsedSmart?.sortBy || sort;
  if (effectiveSort === 'rated') results = [...results].sort((a, b) => b.voteAverage - a.voteAverage);
  else if (effectiveSort === 'newest') results = [...results].sort((a, b) => b.releaseYear - a.releaseYear);
  else if (effectiveSort === 'popular') results = [...results].sort((a, b) => b.popularity - a.popularity);
  else results = [...results].sort((a, b) => b.matchPercentage - a.matchPercentage);

  // Autocomplete suggestions (movies, directors, actors, genres)
  const suggestions: { type: 'movie' | 'director' | 'actor' | 'genre'; label: string; movieId?: string }[] = [];
  if (rawQuery.length >= 2) {
    const qLower = rawQuery.toLowerCase();
    for (const m of allMovies) {
      if (m.title.toLowerCase().includes(qLower)) {
        suggestions.push({ type: 'movie', label: m.title, movieId: m.movieId });
      }
      if (suggestions.length >= 5) break;
    }
    const seenPeople = new Set<string>();
    for (const m of allMovies) {
      if (m.director.toLowerCase().includes(qLower) && !seenPeople.has(m.director)) {
        seenPeople.add(m.director);
        suggestions.push({ type: 'director', label: m.director });
      }
      for (const c of m.cast) {
        if (c.name.toLowerCase().includes(qLower) && !seenPeople.has(c.name)) {
          seenPeople.add(c.name);
          suggestions.push({ type: 'actor', label: c.name });
        }
      }
      if (suggestions.length >= 8) break;
    }
  }

  res.json({
    movies: results,
    total: results.length,
    suggestions,
    parsedSmart,
    tmdbEnabled: isTmdbEnabled(),
  });
});

// GET /api/movies/:id
router.get('/:id', optionalAuth, async (req: AuthRequest, res) => {
  const movieId = String(req.params.id);
  const { allMovies, scored, user, ratings, history } = await getScoredCatalog(req);
  let movie = scored.find((m) => m.movieId === movieId);

  if (!movie && movieId.startsWith('tmdb-')) {
    const tmdbId = Number(movieId.replace('tmdb-', ''));
    const tmdbDetail = await fetchTmdbMovieDetails(tmdbId);
    if (tmdbDetail) {
      const synthetic = {
        movieId,
        tmdbId,
        title: 'TMDB Discovery Film',
        tagline: tmdbDetail.tagline || '',
        overview: 'Discovered via TMDB integration.',
        releaseYear: 2024,
        releaseDate: '2024-01-01',
        runtime: tmdbDetail.runtime || 120,
        genres: ['Drama'],
        language: 'English',
        ageRating: 'PG-13',
        voteAverage: 7.5,
        popularity: 70,
        posterUrl: tmdbDetail.posterUrl || '/src/assets/images/poster_orbital_horizon_1795499385515.jpg',
        backdropUrl: tmdbDetail.backdropUrl || '/src/assets/images/hero_cinema_cosmos_1795499384689.jpg',
        accentColor: '#8B5CF6',
        director: tmdbDetail.director || 'Featured Director',
        cast: tmdbDetail.cast || [],
        trailerYoutubeId: tmdbDetail.trailerYoutubeId || '',
        moods: ['think'],
        awards: [],
        themes: [],
        featured: false,
        similarIds: [],
      };
      movie = scoreMoviesForUser([synthetic], user, ratings, history)[0];
    }
  }

  if (!movie) {
    res.status(404).json({ error: 'Movie not found in the CineMaa archive.' });
    return;
  }

  // Optional live TMDB enrichment when TMDB_API_KEY is configured
  if (movie.tmdbId && isTmdbEnabled()) {
    const tmdbExtra = await fetchTmdbMovieDetails(movie.tmdbId);
    if (tmdbExtra) {
      movie = {
        ...movie,
        posterUrl: tmdbExtra.posterUrl || movie.posterUrl,
        backdropUrl: tmdbExtra.backdropUrl || movie.backdropUrl,
        trailerYoutubeId: tmdbExtra.trailerYoutubeId || movie.trailerYoutubeId,
        cast: tmdbExtra.cast?.length ? tmdbExtra.cast : movie.cast,
      };
    }
  }

  const similar = getBecauseYouWatched(movie, allMovies, user, ratings, history);
  const userRating = ratings.find((r) => r.movieId === movie!.movieId) || null;
  const watchlistEntry = user
    ? (await store.getUserWatchlist(user._id)).find((w) => w.movieId === movie!.movieId) || null
    : null;
  const historyEntry = history.find((h) => h.movieId === movie!.movieId) || null;

  res.json({
    movie,
    similar,
    userState: {
      rating: userRating?.score || null,
      review: userRating?.review || '',
      watchlistStatus: watchlistEntry?.status || null,
      liked: user ? user.likedMovies.includes(movie.movieId) : false,
      disliked: user ? user.dislikedMovies.includes(movie.movieId) : false,
      progress: historyEntry?.progress || 0,
      completed: historyEntry?.completed || false,
    },
  });
});

export default router;
