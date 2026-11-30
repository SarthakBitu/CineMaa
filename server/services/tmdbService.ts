import axios from 'axios';
import { env } from '../config/env.js';
import { SeedMovie } from '../data/seedMovies.js';

const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
};

const LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  ko: 'Korean',
  ja: 'Japanese',
  fr: 'French',
  es: 'Spanish',
  de: 'German',
  it: 'Italian',
  ru: 'Russian',
  zh: 'Mandarin',
  te: 'Telugu',
  no: 'Norwegian',
  lv: 'Latvian',
};

const tmdbCache = new Map<string, { data: unknown; expiresAt: number }>();

function getCached<T>(key: string): T | null {
  const hit = tmdbCache.get(key);
  if (!hit || Date.now() > hit.expiresAt) return null;
  return hit.data as T;
}

function setCached(key: string, data: unknown, ttlMs = 1000 * 60 * 15): void {
  tmdbCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

export function isTmdbEnabled(): boolean {
  return Boolean(env.TMDB_API_KEY && env.TMDB_API_KEY.trim().length > 0);
}

export async function searchTmdbMovies(query: string): Promise<SeedMovie[]> {
  if (!isTmdbEnabled() || !query.trim()) return [];
  const cacheKey = `search:${query.toLowerCase()}`;
  const cached = getCached<SeedMovie[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await axios.get(`${env.TMDB_BASE_URL}/search/movie`, {
      params: { api_key: env.TMDB_API_KEY, query: query.trim(), include_adult: false },
      timeout: 4500,
    });
    const results = (res.data?.results || []).slice(0, 10).map((m: Record<string, unknown>): SeedMovie => {
      const releaseDate = String(m.release_date || '2024-01-01');
      const year = Number(releaseDate.slice(0, 4)) || 2024;
      const genreIds = Array.isArray(m.genre_ids) ? (m.genre_ids as number[]) : [];
      const genres = genreIds.map((id) => GENRE_MAP[id]).filter(Boolean);
      const posterPath = m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '/src/assets/images/poster_orbital_horizon_1795499385515.jpg';
      const backdropPath = m.backdrop_path ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}` : '/src/assets/images/hero_cinema_cosmos_1795499384689.jpg';
      return {
        movieId: `tmdb-${m.id}`,
        tmdbId: Number(m.id),
        title: String(m.title || 'Untitled'),
        tagline: 'Discovered via TMDB Cinematic Archive',
        overview: String(m.overview || 'No synopsis available.'),
        releaseYear: year,
        releaseDate,
        runtime: 118,
        genres: genres.length ? genres : ['Drama'],
        language: LANGUAGE_MAP[String(m.original_language || 'en')] || 'English',
        ageRating: m.adult ? 'R' : 'PG-13',
        voteAverage: Number(Number(m.vote_average || 7.2).toFixed(1)),
        popularity: Math.min(99, Math.round(Number(m.popularity || 50))),
        posterUrl: posterPath,
        backdropUrl: backdropPath,
        accentColor: '#8B5CF6',
        director: 'TMDB Catalog',
        cast: [],
        trailerYoutubeId: '',
        moods: ['think', 'escape'],
        awards: [],
        themes: genres,
        featured: false,
        similarIds: [],
      };
    });
    setCached(cacheKey, results);
    return results;
  } catch {
    return [];
  }
}

export async function fetchTmdbMovieDetails(tmdbId: number): Promise<Partial<SeedMovie> | null> {
  if (!isTmdbEnabled() || !tmdbId) return null;
  const cacheKey = `detail:${tmdbId}`;
  const cached = getCached<Partial<SeedMovie>>(cacheKey);
  if (cached) return cached;

  try {
    const res = await axios.get(`${env.TMDB_BASE_URL}/movie/${tmdbId}`, {
      params: { api_key: env.TMDB_API_KEY, append_to_response: 'credits,videos,similar' },
      timeout: 4500,
    });
    const d = res.data;
    const crew = Array.isArray(d?.credits?.crew) ? d.credits.crew : [];
    const directorObj = crew.find((c: { job?: string; name?: string }) => c.job === 'Director');
    const cast = Array.isArray(d?.credits?.cast)
      ? d.credits.cast.slice(0, 6).map((c: { name: string; character: string }) => ({
          name: c.name,
          character: c.character || 'Cast',
        }))
      : [];
    const videos = Array.isArray(d?.videos?.results) ? d.videos.results : [];
    const trailer = videos.find((v: { site?: string; type?: string; key?: string }) => v.site === 'YouTube' && v.type === 'Trailer');

    const enriched: Partial<SeedMovie> = {
      tagline: d.tagline || undefined,
      runtime: d.runtime || undefined,
      posterUrl: d.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : undefined,
      backdropUrl: d.backdrop_path ? `https://image.tmdb.org/t/p/w1280${d.backdrop_path}` : undefined,
      director: directorObj?.name || undefined,
      cast: cast.length ? cast : undefined,
      trailerYoutubeId: trailer?.key || undefined,
    };
    setCached(cacheKey, enriched);
    return enriched;
  } catch {
    return null;
  }
}
