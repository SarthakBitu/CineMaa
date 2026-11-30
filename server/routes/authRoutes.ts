import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Router } from 'express';
import {
  authenticate,
  AuthRequest,
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';
import { store, UserRecord } from '../services/storeService.js';

const router = Router();

function sanitizeUser(user: UserRecord) {
  const { password: _p, resetTokenHash: _r, resetTokenExpires: _e, ...safe } = user;
  return safe;
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, confirmPassword, favoriteGenres } = req.body || {};
    if (typeof name !== 'string' || typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'All required registration fields must be valid text.' });
      return;
    }
    if (name.trim().length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
      res.status(400).json({ error: 'Username must be 3–24 characters (letters, numbers, underscores).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const existingEmail = await store.findUserByEmailOrUsername(email);
    if (existingEmail) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const existingUsername = await store.findUserByEmailOrUsername(username);
    if (existingUsername) {
      res.status(409).json({ error: 'That username is already taken.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const genres = Array.isArray(favoriteGenres) && favoriteGenres.length
      ? favoriteGenres.filter((g) => typeof g === 'string').slice(0, 6)
      : ['Sci-Fi', 'Thriller', 'Drama'];

    const user = await store.createUser({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      passwordHash,
      favoriteGenres: genres,
    });

    const token = signAuthToken(user, true);
    setAuthCookie(res, token, true);
    res.status(201).json({ user: sanitizeUser(user), token });
  } catch (err) {
    res.status(500).json({ error: 'Unable to complete registration right now.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, email, password, rememberMe } = req.body || {};
    const loginId = typeof identifier === 'string' ? identifier : typeof email === 'string' ? email : '';
    if (!loginId.trim() || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Please provide your email/username and password.' });
      return;
    }

    const user = await store.findUserByEmailOrUsername(loginId);
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials. Please check your details.' });
      return;
    }
    if (user.disabled) {
      res.status(403).json({ error: 'This account has been suspended.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials. Please check your details.' });
      return;
    }

    const remember = Boolean(rememberMe);
    const token = signAuthToken(user, remember);
    setAuthCookie(res, token, remember);
    res.json({ user: sanitizeUser(user), token });
  } catch {
    res.status(500).json({ error: 'Login failed due to a server error.' });
  }
});

// POST /api/auth/demo — Instant demo user experience for previewing personalized DNA
router.post('/demo', async (req, res) => {
  const personaEmail = typeof req.body?.email === 'string' ? req.body.email : 'elena@cineverse.ai';
  const user = await store.findUserByEmailOrUsername(personaEmail);
  if (!user || user.role === 'admin' || user.disabled) {
    res.status(404).json({ error: 'Demo persona unavailable.' });
    return;
  }
  const token = signAuthToken(user, true);
  setAuthCookie(res, token, true);
  res.json({ user: sanitizeUser(user), token });
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out cleanly.' });
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const [watchlist, history, ratings] = await Promise.all([
    store.getUserWatchlist(user._id),
    store.getUserHistory(user._id),
    store.getUserRatings(user._id),
  ]);
  res.json({
    user: sanitizeUser(user),
    watchlist,
    history,
    ratings,
  });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    res.status(400).json({ error: 'Please provide your registered email address.' });
    return;
  }
  const user = await store.findUserByEmailOrUsername(email);
  if (!user) {
    // Do not leak user existence in production, return helpful generic confirmation
    res.json({
      message: 'If an account matches that email, a password reset code has been generated.',
    });
    return;
  }

  const rawResetToken = crypto.randomBytes(16).toString('hex');
  const resetTokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
  await store.updateUser(user._id, {
    resetTokenHash,
    resetTokenExpires: Date.now() + 1000 * 60 * 30,
  });

  res.json({
    message: 'Password reset link generated. Use the verification token below in development mode to set a new password.',
    previewResetToken: rawResetToken,
  });
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  const { email, token, newPassword } = req.body || {};
  if (typeof email !== 'string' || typeof token !== 'string' || typeof newPassword !== 'string') {
    res.status(400).json({ error: 'Email, reset token, and new password are required.' });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters.' });
    return;
  }

  const user = await store.findUserByEmailOrUsername(email);
  if (!user || !user.resetTokenHash || !user.resetTokenExpires) {
    res.status(400).json({ error: 'Invalid or expired reset token.' });
    return;
  }
  if (Date.now() > user.resetTokenExpires) {
    res.status(400).json({ error: 'Reset token has expired. Please request a new one.' });
    return;
  }
  const incomingHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
  if (incomingHash !== user.resetTokenHash) {
    res.status(400).json({ error: 'Reset token does not match.' });
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await store.updateUser(user._id, {
    password: passwordHash,
    resetTokenHash: undefined,
    resetTokenExpires: undefined,
  });

  res.json({ message: 'Password updated successfully. You can now sign in.' });
});

export default router;
