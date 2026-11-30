import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { store, UserRecord } from '../services/storeService.js';

export interface AuthRequest extends Request {
  user?: UserRecord;
}

export const AUTH_COOKIE_NAME = 'cineverse_token';

export function signAuthToken(user: UserRecord, rememberMe = false): string {
  return jwt.sign(
    { sub: user._id, role: user.role, username: user.username },
    env.JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : '7d' }
  );
}

export function setAuthCookie(res: Response, token: string, rememberMe = false): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }
  return null;
}

export function verifyCsrfOnCookieMutation(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // If authenticated via Authorization Bearer header, CSRF is mitigated inherently
  if (req.headers.authorization?.startsWith('Bearer ')) {
    next();
    return;
  }

  // For cookie-based state changes, require custom X-Requested-With header or matching Origin
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through to rejection
    }
  }

  res.status(403).json({ error: 'Cross-site request check failed.' });
}

export async function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const user = await store.findUserById(decoded.sub);
    if (user && !user.disabled) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const user = await store.findUserById(decoded.sub);
    if (!user) {
      res.status(401).json({ error: 'Session expired or user not found.' });
      return;
    }
    if (user.disabled) {
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
}
