import { Router } from 'express';
import { authenticate, AuthRequest, optionalAuth } from '../middleware/auth.js';
import {
  buildTasteProfile,
  getBecauseYouWatched,
  scoreMoviesForUser,
} from '../services/recommendationService.js';
import { store } from '../services/storeService.js';

const router = Router();

// GET /api/recommendations
router.get('/', optionalAuth, async (req: AuthRequest, res) => {
  const allMovies = await store.getAllMovies();
  const user = req.user || null;
  const [ratings, history, watchlist] = user
    ? await Promise.all([
        store.getUserRatings(user._id),
        store.getUserHistory(user._id),
        store.getUserWatchlist(user._id),
      ])
    : [[], [], []];

  const personalized = scoreMoviesForUser(allMovies, user, ratings, history, false);
  const unwatchedTop = scoreMoviesForUser(allMovies, user, ratings, history, true);

  const heroPick = unwatchedTop[0] || personalized[0];

  // Anchor "Because You Watched" around most recent highly rated or watched film
  const anchorId =
    ratings.find((r) => r.score >= 8)?.movieId ||
    history[0]?.movieId ||
    user?.likedMovies[0] ||
    'interstellar';
  const anchorMovie = allMovies.find((m) => m.movieId === anchorId) || allMovies[0];
  const becauseYouWatched = getBecauseYouWatched(anchorMovie, allMovies, user, ratings, history);

  // Curated shelves for dashboard
  const continueWatchingIds = history.filter((h) => !h.completed).map((h) => h.movieId);
  const continueWatching = continueWatchingIds
    .map((id) => {
      const m = personalized.find((x) => x.movieId === id);
      const h = history.find((x) => x.movieId === id);
      return m ? { ...m, progress: h?.progress || 0 } : null;
    })
    .filter(Boolean);

  const watchlistIds = new Set(watchlist.map((w) => w.movieId));
  const yourWatchlist = personalized.filter((m) => watchlistIds.has(m.movieId));

  const trendingTonight = [...personalized].sort((a, b) => b.popularity - a.popularity).slice(0, 14);
  const hiddenGems = personalized
    .filter((m) => m.voteAverage >= 7.4 && m.popularity <= 56)
    .sort((a, b) => b.voteAverage - a.voteAverage)
    .slice(0, 14);
  const topRated = [...personalized].sort((a, b) => b.voteAverage - a.voteAverage).slice(0, 14);
  const newReleases = personalized
    .filter((m) => m.releaseYear >= 2022)
    .sort((a, b) => b.releaseYear - a.releaseYear)
    .slice(0, 14);

  const topGenre = user?.favoriteGenres[0] || 'Sci-Fi';
  const popularInYourGenres = personalized
    .filter((m) => m.genres.includes(topGenre))
    .slice(0, 14);
  const shortMovies = personalized.filter((m) => m.runtime <= 105).slice(0, 14);
  const awardWinners = personalized.filter((m) => m.awards.length > 0).slice(0, 14);
  const underratedMovies = personalized
    .filter((m) => m.voteAverage >= 7.3 && m.popularity < 65)
    .slice(0, 14);

  res.json({
    hero: heroPick,
    becauseYouWatchedAnchor: anchorMovie.title,
    becauseYouWatched,
    perfectForYou: unwatchedTop.slice(0, 14),
    continueWatching,
    trendingTonight,
    hiddenGems,
    topRated,
    newReleases,
    yourWatchlist,
    popularInYourGenres,
    topGenreLabel: topGenre,
    shortMovies,
    awardWinners,
    underratedMovies,
  });
});

// GET /api/recommendations/because-you-watched/:movieId
router.get('/because-you-watched/:movieId', optionalAuth, async (req: AuthRequest, res) => {
  const movieId = String(req.params.movieId);
  const allMovies = await store.getAllMovies();
  const target = allMovies.find((m) => m.movieId === movieId);
  if (!target) {
    res.status(404).json({ error: 'Reference movie not found.' });
    return;
  }

  const user = req.user || null;
  const [ratings, history] = user
    ? await Promise.all([store.getUserRatings(user._id), store.getUserHistory(user._id)])
    : [[], []];

  const recommendations = getBecauseYouWatched(target, allMovies, user, ratings, history);
  res.json({ anchor: target, movies: recommendations });
});

// GET /api/recommendations/taste-profile
router.get('/taste-profile', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const [allMovies, ratings, history] = await Promise.all([
    store.getAllMovies(),
    store.getUserRatings(user._id),
    store.getUserHistory(user._id),
  ]);

  const profile = buildTasteProfile(user, allMovies, ratings, history);
  res.json({ tasteProfile: profile });
});

export default router;
