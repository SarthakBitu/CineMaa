import { Router } from 'express';
import { authenticate, AuthRequest, optionalAuth } from '../middleware/auth.js';
import { scoreMoviesForUser } from '../services/recommendationService.js';
import { store } from '../services/storeService.js';

const router = Router();

// --- WATCHLIST ---
router.get('/watchlist', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const [entries, movies, ratings, history] = await Promise.all([
    store.getUserWatchlist(user._id),
    store.getAllMovies(),
    store.getUserRatings(user._id),
    store.getUserHistory(user._id),
  ]);
  const scored = scoreMoviesForUser(movies, user, ratings, history);
  const byId = new Map(scored.map((m) => [m.movieId, m]));

  const items = entries
    .map((e) => {
      const movie = byId.get(e.movieId);
      return movie ? { ...e, movie } : null;
    })
    .filter(Boolean);

  res.json({ items });
});

router.post('/watchlist', authenticate, async (req: AuthRequest, res) => {
  const { movieId, status = 'want' } = req.body || {};
  if (typeof movieId !== 'string' || !movieId) {
    res.status(400).json({ error: 'Valid movieId is required.' });
    return;
  }
  if (!['want', 'watching', 'watched'].includes(status)) {
    res.status(400).json({ error: 'Watchlist status must be want, watching, or watched.' });
    return;
  }
  const movie = await store.getMovieById(movieId);
  if (!movie) {
    res.status(404).json({ error: 'Movie not found.' });
    return;
  }
  const entry = await store.upsertWatchlist(req.user!._id, movieId, status);
  if (status === 'watched') {
    await store.upsertHistory(req.user!._id, movieId, 100, true);
  }
  res.status(201).json({ entry });
});

router.delete('/watchlist/:movieId', authenticate, async (req: AuthRequest, res) => {
  await store.removeWatchlist(req.user!._id, String(req.params.movieId));
  res.json({ removed: true });
});

// --- WATCH HISTORY ---
router.get('/history', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const [entries, movies, ratings] = await Promise.all([
    store.getUserHistory(user._id),
    store.getAllMovies(),
    store.getUserRatings(user._id),
  ]);
  const scored = scoreMoviesForUser(movies, user, ratings, entries);
  const byId = new Map(scored.map((m) => [m.movieId, m]));

  const items = entries
    .map((e) => {
      const movie = byId.get(e.movieId);
      return movie ? { ...e, movie } : null;
    })
    .filter(Boolean);

  res.json({ items });
});

router.post('/history', authenticate, async (req: AuthRequest, res) => {
  const { movieId, progress = 25, completed } = req.body || {};
  if (typeof movieId !== 'string' || !movieId) {
    res.status(400).json({ error: 'Valid movieId is required.' });
    return;
  }
  const clamped = Math.min(100, Math.max(0, Number(progress) || 0));
  const entry = await store.upsertHistory(req.user!._id, movieId, clamped, completed);
  res.status(201).json({ entry });
});

router.delete('/history/:movieId', authenticate, async (req: AuthRequest, res) => {
  await store.removeHistory(req.user!._id, String(req.params.movieId));
  res.json({ removed: true });
});

// --- RATINGS & REACTIONS ---
router.get('/ratings', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const [entries, movies, history] = await Promise.all([
    store.getUserRatings(user._id),
    store.getAllMovies(),
    store.getUserHistory(user._id),
  ]);
  const scored = scoreMoviesForUser(movies, user, entries, history);
  const byId = new Map(scored.map((m) => [m.movieId, m]));

  const items = entries
    .map((r) => {
      const movie = byId.get(r.movieId);
      return movie ? { ...r, movie } : null;
    })
    .filter(Boolean);

  const liked = user.likedMovies.map((id) => byId.get(id)).filter(Boolean);
  const disliked = user.dislikedMovies.map((id) => byId.get(id)).filter(Boolean);

  res.json({ items, liked, disliked });
});

router.post('/ratings', authenticate, async (req: AuthRequest, res) => {
  const { movieId, score, review = '' } = req.body || {};
  const numeric = Number(score);
  if (typeof movieId !== 'string' || !Number.isFinite(numeric) || numeric < 1 || numeric > 10) {
    res.status(400).json({ error: 'Rating must be between 1 and 10.' });
    return;
  }
  const entry = await store.upsertRating(req.user!._id, movieId, Math.round(numeric * 10) / 10, String(review || ''));
  // Auto-like high scores >= 8 to refine taste intelligence
  const user = req.user!;
  if (numeric >= 8 && !user.likedMovies.includes(movieId)) {
    await store.updateUser(user._id, {
      likedMovies: [...user.likedMovies, movieId],
      dislikedMovies: user.dislikedMovies.filter((id) => id !== movieId),
    });
  }
  res.status(201).json({ entry });
});

router.put('/ratings/:movieId', authenticate, async (req: AuthRequest, res) => {
  const numeric = Number(req.body?.score);
  if (!Number.isFinite(numeric) || numeric < 1 || numeric > 10) {
    res.status(400).json({ error: 'Rating must be between 1 and 10.' });
    return;
  }
  const entry = await store.upsertRating(
    req.user!._id,
    String(req.params.movieId),
    Math.round(numeric * 10) / 10,
    String(req.body?.review || '')
  );
  res.json({ entry });
});

router.delete('/ratings/:movieId', authenticate, async (req: AuthRequest, res) => {
  await store.removeRating(req.user!._id, String(req.params.movieId));
  res.json({ removed: true });
});

// Like / Dislike toggle
router.post('/ratings/:movieId/reaction', authenticate, async (req: AuthRequest, res) => {
  const movieId = String(req.params.movieId);
  const { type } = req.body || {};
  if (type !== 'like' && type !== 'dislike' && type !== 'clear') {
    res.status(400).json({ error: 'Reaction type must be like, dislike, or clear.' });
    return;
  }
  const user = req.user!;
  let liked = [...user.likedMovies];
  let disliked = [...user.dislikedMovies];

  if (type === 'like') {
    if (liked.includes(movieId)) liked = liked.filter((id) => id !== movieId);
    else liked.push(movieId);
    disliked = disliked.filter((id) => id !== movieId);
  } else if (type === 'dislike') {
    if (disliked.includes(movieId)) disliked = disliked.filter((id) => id !== movieId);
    else disliked.push(movieId);
    liked = liked.filter((id) => id !== movieId);
  } else {
    liked = liked.filter((id) => id !== movieId);
    disliked = disliked.filter((id) => id !== movieId);
  }

  const updated = await store.updateUser(user._id, { likedMovies: liked, dislikedMovies: disliked });
  res.json({
    likedMovies: updated?.likedMovies || liked,
    dislikedMovies: updated?.dislikedMovies || disliked,
  });
});

// --- PROFILE ---
router.get('/profile', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const { password: _p, resetTokenHash: _r, ...safeUser } = user;
  const [watchlist, history, ratings] = await Promise.all([
    store.getUserWatchlist(user._id),
    store.getUserHistory(user._id),
    store.getUserRatings(user._id),
  ]);
  res.json({
    profile: safeUser,
    stats: {
      watchlistCount: watchlist.length,
      watchedCount: history.filter((h) => h.completed).length,
      inProgressCount: history.filter((h) => !h.completed).length,
      ratingsCount: ratings.length,
      likedCount: user.likedMovies.length,
    },
  });
});

router.put('/profile', authenticate, async (req: AuthRequest, res) => {
  const { name, avatar, favoriteGenres, preferredLanguages } = req.body || {};
  const patch: Record<string, unknown> = {};
  if (typeof name === 'string' && name.trim().length >= 2) patch.name = name.trim();
  if (typeof avatar === 'string' && avatar.startsWith('https://')) patch.avatar = avatar;
  if (Array.isArray(favoriteGenres)) {
    patch.favoriteGenres = favoriteGenres.filter((g) => typeof g === 'string').slice(0, 8);
  }
  if (Array.isArray(preferredLanguages)) {
    patch.preferredLanguages = preferredLanguages.filter((l) => typeof l === 'string').slice(0, 6);
  }
  const updated = await store.updateUser(req.user!._id, patch);
  if (!updated) {
    res.status(404).json({ error: 'User profile not found.' });
    return;
  }
  const { password: _p, resetTokenHash: _r, ...safeUser } = updated;
  res.json({ profile: safeUser });
});

// --- SEARCH HISTORY ---
router.get('/search', optionalAuth, async (req: AuthRequest, res) => {
  const allHistory = await store.getAllSearchHistory();
  const freq = new Map<string, number>();
  for (const h of allHistory) {
    const k = h.query.trim();
    freq.set(k, (freq.get(k) || 0) + 1);
  }
  const trendingSearches = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([query]) => query);

  const recentSearches = req.user
    ? (await store.getSearchHistory(req.user._id)).map((s) => s.query).filter((v, i, a) => a.indexOf(v) === i).slice(0, 6)
    : [];

  res.json({
    trendingSearches: trendingSearches.length
      ? trendingSearches
      : ['movies like Interstellar', 'dark sci-fi movies', 'funny movies under 2 hours', 'best thriller movies'],
    recentSearches,
  });
});

router.post('/search/history', optionalAuth, async (req: AuthRequest, res) => {
  const { query, resultCount = 0 } = req.body || {};
  if (typeof query === 'string' && query.trim().length >= 2) {
    await store.addSearchHistory(req.user?._id, query.trim(), Number(resultCount) || 0);
  }
  res.status(201).json({ recorded: true });
});

router.get('/search/history', authenticate, async (req: AuthRequest, res) => {
  const history = await store.getSearchHistory(req.user!._id);
  res.json({ history });
});

export default router;
