import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Ephemeral in-memory secret fallback when JWT_SECRET is not set in environment
const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_URL: process.env.APP_URL || '',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0
    ? process.env.JWT_SECRET.trim()
    : ephemeralJwtSecret,
  TMDB_API_KEY: process.env.TMDB_API_KEY || '',
  TMDB_BASE_URL: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  ADMIN_PASSCODE: process.env.ADMIN_PASSCODE || '',
};
