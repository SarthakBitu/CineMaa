# CineVerse AI

> **"Don't just watch. Discover what comes next."**

CineVerse AI is an intelligent movie discovery and recommendation platform built around **Cinematic Intelligence**. Rather than acting as a passive streaming grid, it analyzes viewing behavior, 1–10 ratings, likes/dislikes, favorite genres, and languages to surface transparent **Why you'll like this** explanations, a personalized **Movie DNA** taste profile, mood-based discovery, natural-language Smart Search, and Movie Roulette.

---

## Core Features

- **Cinematic Intelligence Engine**: Multi-factor recommendation scoring combining Genre Similarity (30%), User Rating Similarity (25%), Watch History Similarity (20%), Movie Quality (10%), Freshness (10%), and Popularity (5%).
- **Movie DNA (`/taste-profile`)**: Animated genre breakdown, favorite decades, language spectrum, average rating, preferred runtime, favorite actors & directors, and a computed **Cinema Taste Score**.
- **Smart Search (`/discover`)**: Live debounced search across titles, actors, directors, and genres with autocomplete suggestions, recent/trending searches, multi-facet filters, and natural-language queries (e.g., `"dark sci-fi movies"`, `"funny movies under 2 hours"`, `"movies like Interstellar"`).
- **Mood Discovery & Movie Roulette**: Instant mood matching across 7 moods (`Relax`, `Excited`, `Think`, `Emotional`, `Laugh`, `Thrilled`, `Escape`) plus taste-weighted **Surprise Me** roulette.
- **Hidden Gems**: Highlights high-rated (`>= 7.4`), under-the-radar cinema.
- **Dynamic Cinematic Backgrounds**: Reusable `<CinematicBackground />` adapting blur, color glow, film grain, and vignette dynamically to each selected movie's artwork.
- **Full Persistence & Authentication**: JWT + `HttpOnly` cookie session persistence, bcrypt password hashing, Watchlist (`Want to Watch`, `Watching`, `Watched`), Watch History progress tracking, 1–10 Ratings, and protected RBAC Admin Console (`/admin`).

---

## Tech Stack

- **Frontend**: React 19, Vite 8, React Router v7, Tailwind CSS v4, Framer Motion, Axios, Lucide React
- **Backend**: Node.js, Express, TypeScript (`tsx`), JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `cookie-parser`
- **Database**: MongoDB with Mongoose ODM (`server/models/schemas.ts`) + built-in pre-seeded session store fallback (55 movies & 11 demo users) when `MONGODB_URI` is unset
- **External Enrichment**: Optional TMDB API (`TMDB_API_KEY`) and Gemini API (`@google/genai` server-side) for live metadata and complex natural-language search parsing

---

## Project Structure

```text
├── server.ts                         # Express + Vite server entry point (port 3000)
├── server/
│   ├── config/env.ts                 # Environment variable configuration
│   ├── data/seedMovies.ts            # 55 curated movies with metadata, moods & artwork
│   ├── middleware/auth.ts            # JWT + HttpOnly cookie auth, CSRF & RBAC guards
│   ├── models/schemas.ts             # Mongoose schemas (User, Movie, Rating, Watchlist, WatchHistory, Recommendation, SearchHistory)
│   ├── routes/
│   │   ├── authRoutes.ts             # /api/auth/*
│   │   ├── movieRoutes.ts            # /api/movies/*
│   │   ├── recommendationRoutes.ts   # /api/recommendations/*
│   │   ├── userActivityRoutes.ts     # /api/watchlist, /api/history, /api/ratings, /api/profile, /api/search
│   │   └── adminRoutes.ts            # /api/admin/*
│   └── services/
│       ├── recommendationService.ts  # Scoring formula, Movie DNA & Smart Search NLP parser
│       ├── storeService.ts           # Unified MongoDB / zero-config store layer
│       └── tmdbService.ts            # Server-side TMDB enrichment with caching
├── src/
│   ├── components/                   # Reusable UI system (CinematicBackground, Navbar, MovieCard, TasteChart, etc.)
│   ├── context/AuthContext.tsx       # Auth & real-time activity synchronization
│   ├── layouts/AppLayout.tsx         # Main responsive shell + mobile bottom bar
│   ├── pages/                        # All 17 routes (Landing, Home, Discover, Details, Taste Profile, Watchlist, Admin, etc.)
│   ├── services/api.ts               # Configured Axios instance
│   └── types/cinema.ts               # Shared TypeScript domain interfaces
├── .env.example
└── package.json
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure values as needed:

```env
GEMINI_API_KEY=
APP_URL=
MONGODB_URI=
JWT_SECRET=
TMDB_API_KEY=
TMDB_BASE_URL=https://api.themoviedb.org/3
ADMIN_PASSCODE=
```

---

## Installation & Running

```bash
npm install
npm run dev
```

For production builds:

```bash
npm run build
npm run start
```

### MongoDB & TMDB Setup

1. **MongoDB**: Set `MONGODB_URI` to your MongoDB Atlas or local connection string. On boot, `storeService.ts` connects via Mongoose and automatically seeds the 55-movie catalog and demo user profiles if empty. When `MONGODB_URI` is omitted, CineVerse AI boots directly with the embedded pre-seeded store.
2. **TMDB**: Add your TMDB v3 API key to `TMDB_API_KEY` in `.env` (server-side only; never exposed to the browser). Search and movie detail endpoints will automatically merge live TMDB posters, backdrops, cast, and trailers.

---

## API Reference

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- `GET /api/movies`, `GET /api/movies/search`, `GET /api/movies/trending`, `GET /api/movies/popular`, `GET /api/movies/top-rated`, `GET /api/movies/new-releases`, `GET /api/movies/hidden-gems`, `GET /api/movies/mood/:mood`, `GET /api/movies/roulette`, `GET /api/movies/:id`
- `GET /api/recommendations`, `GET /api/recommendations/because-you-watched/:movieId`, `GET /api/recommendations/taste-profile`
- `GET/POST/DELETE /api/watchlist`, `GET/POST/DELETE /api/history`, `GET/POST/PUT/DELETE /api/ratings`, `POST /api/ratings/:movieId/reaction`
- `GET/PUT /api/profile`, `GET/POST /api/search`, `GET /api/search/history`
- `GET /api/admin/status`, `POST /api/admin/claim`, `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle`, `PATCH /api/admin/movies/:id/feature`
