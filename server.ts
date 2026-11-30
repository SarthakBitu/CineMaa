import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { env } from './server/config/env.js';
import { verifyCsrfOnCookieMutation } from './server/middleware/auth.js';
import adminRoutes from './server/routes/adminRoutes.js';
import authRoutes from './server/routes/authRoutes.js';
import movieRoutes from './server/routes/movieRoutes.js';
import recommendationRoutes from './server/routes/recommendationRoutes.js';
import userActivityRoutes from './server/routes/userActivityRoutes.js';
import { store } from './server/services/storeService.js';

async function bootstrap() {
  await store.init();

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow same-origin requests and AI Studio preview origins without wildcard '*'
        if (!origin) return callback(null, true);
        if (
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          origin.endsWith('.run.app') ||
          (env.APP_URL && origin === env.APP_URL)
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Rate limiting on API routes
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
  });
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter, verifyCsrfOnCookieMutation);
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/movies', movieRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', userActivityRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      database: store.useMongo ? 'mongodb' : 'embedded-store',
    });
  });

  // 404 for unknown API routes
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`CineMaa server running on http://0.0.0.0:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start CineMaa server:', err);
  process.exit(1);
});
