import { Router } from 'express';
import { env } from '../config/env.js';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth.js';
import { store } from '../services/storeService.js';

const router = Router();

// GET /api/admin/status — check if admin is configured or claimed
router.get('/status', authenticate, async (req: AuthRequest, res) => {
  res.json({
    isAdmin: req.user!.role === 'admin',
    adminConfigured: store.hasAdminConfigured(),
    envPasscodeConfigured: Boolean(env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0),
  });
});

// POST /api/admin/claim — first-run admin bootstrap or passcode unlock
router.post('/claim', authenticate, async (req: AuthRequest, res) => {
  const { passcode } = req.body || {};
  if (typeof passcode !== 'string' || passcode.trim().length < 6) {
    res.status(400).json({ error: 'Admin passcode must be at least 6 characters.' });
    return;
  }

  const user = req.user!;
  if (user.role === 'admin') {
    res.json({ unlocked: true, role: 'admin' });
    return;
  }

  if (!store.hasAdminConfigured()) {
    // First-run claim: atomically set the admin passcode and elevate the signed-in account
    await store.claimAdminPasscode(passcode.trim());
    await store.updateUser(user._id, { role: 'admin' });
    res.json({ unlocked: true, role: 'admin', claimedFirstRun: true });
    return;
  }

  const valid = await store.verifyAdminPasscode(passcode.trim());
  if (!valid) {
    res.status(403).json({ error: 'Invalid administrator passcode.' });
    return;
  }

  await store.updateUser(user._id, { role: 'admin' });
  res.json({ unlocked: true, role: 'admin' });
});

// GET /api/admin/stats
router.get('/stats', authenticate, requireAdmin, async (_req: AuthRequest, res) => {
  const [users, movies, ratings, searchHistory] = await Promise.all([
    store.getAllUsers(),
    store.getAllMovies(),
    store.getAllRatings(),
    store.getAllSearchHistory(),
  ]);

  const genreCounts = new Map<string, number>();
  for (const m of movies) {
    for (const g of m.genres) {
      genreCounts.set(g, (genreCounts.get(g) || 0) + m.popularity);
    }
  }
  const topGenres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([genre, score]) => ({ genre, score: Math.round(score) }));

  const searchTrendMap = new Map<string, number>();
  for (const s of searchHistory) {
    const key = s.query.toLowerCase();
    searchTrendMap.set(key, (searchTrendMap.get(key) || 0) + 1);
  }
  const searchTrends = Array.from(searchTrendMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([query, count]) => ({ query, count }));

  const popularMovies = [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 10);

  res.json({
    stats: {
      totalUsers: users.length,
      activeUsers: users.filter((u) => !u.disabled).length,
      totalMovies: movies.length,
      totalRatings: ratings.length,
      totalSearches: searchHistory.length,
      featuredMoviesCount: movies.filter((m) => m.featured).length,
    },
    topGenres,
    searchTrends,
    popularMovies,
  });
});

// GET /api/admin/users
router.get('/users', authenticate, requireAdmin, async (_req: AuthRequest, res) => {
  const users = await store.getAllUsers();
  res.json({ users });
});

// PATCH /api/admin/users/:id/toggle
router.patch('/users/:id/toggle', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  const targetId = String(req.params.id);
  if (targetId === req.user!._id) {
    res.status(400).json({ error: 'You cannot suspend your own administrator account.' });
    return;
  }
  const target = await store.findUserById(targetId);
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  const updated = await store.updateUser(targetId, { disabled: !target.disabled });
  res.json({ disabled: updated?.disabled });
});

// PATCH /api/admin/movies/:id/feature
router.patch('/movies/:id/feature', authenticate, requireAdmin, async (req: AuthRequest, res) => {
  const updated = await store.toggleMovieFeatured(String(req.params.id));
  if (!updated) {
    res.status(404).json({ error: 'Movie not found.' });
    return;
  }
  res.json({ movie: updated });
});

export default router;
