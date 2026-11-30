import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import { SeedMovie } from '../data/seedMovies.js';
import { RatingRecord, UserRecord, WatchHistoryRecord } from './storeService.js';

export interface ScoredMovie extends SeedMovie {
  matchPercentage: number;
  recommendationScore: number;
  explanation: string;
  reasons: string[];
}

export interface TasteProfile {
  tasteScore: number;
  archetype: string;
  summary: string;
  genreBreakdown: { genre: string; percentage: number; count: number }[];
  favoriteDecades: { decade: string; percentage: number; count: number }[];
  favoriteLanguages: { language: string; percentage: number; count: number }[];
  averageRatingGiven: number;
  mostWatchedGenre: string;
  preferredRuntime: string;
  favoriteActors: { name: string; count: number }[];
  favoriteDirectors: { name: string; count: number }[];
  totalWatched: number;
  totalRatings: number;
}

export interface ParsedSmartQuery {
  keywords: string;
  genres: string[];
  maxRuntime?: number;
  minRating?: number;
  mood?: string;
  likeMovieTitle?: string;
  sortBy?: 'relevant' | 'rated' | 'newest' | 'popular';
}

const KNOWN_GENRES = [
  'Sci-Fi',
  'Thriller',
  'Drama',
  'Mystery',
  'Crime',
  'Action',
  'Comedy',
  'Romance',
  'Animation',
  'Horror',
  'Adventure',
  'Fantasy',
  'Documentary',
  'History',
  'Music',
];

function computeGenreWeights(
  user: UserRecord | null,
  ratings: RatingRecord[],
  history: WatchHistoryRecord[],
  moviesById: Map<string, SeedMovie>
): Map<string, number> {
  const weights = new Map<string, number>();

  if (user) {
    for (const g of user.favoriteGenres) {
      weights.set(g, (weights.get(g) || 0) + 3.0);
    }
    for (const id of user.likedMovies) {
      const m = moviesById.get(id);
      if (m) m.genres.forEach((g) => weights.set(g, (weights.get(g) || 0) + 2.2));
    }
    for (const id of user.dislikedMovies) {
      const m = moviesById.get(id);
      if (m) m.genres.forEach((g) => weights.set(g, (weights.get(g) || 0) - 2.0));
    }
  }

  for (const r of ratings) {
    const m = moviesById.get(r.movieId);
    if (!m) continue;
    const delta = r.score >= 7 ? (r.score - 5) * 0.7 : (r.score - 6) * 0.6;
    m.genres.forEach((g) => weights.set(g, (weights.get(g) || 0) + delta));
  }

  for (const h of history) {
    const m = moviesById.get(h.movieId);
    if (!m) continue;
    const factor = h.completed ? 1.5 : 0.7;
    m.genres.forEach((g) => weights.set(g, (weights.get(g) || 0) + factor));
  }

  if (weights.size === 0) {
    weights.set('Sci-Fi', 2.5);
    weights.set('Thriller', 2.0);
    weights.set('Drama', 1.8);
  }
  return weights;
}

export function scoreMoviesForUser(
  allMovies: SeedMovie[],
  user: UserRecord | null,
  ratings: RatingRecord[],
  history: WatchHistoryRecord[],
  excludeWatched = false
): ScoredMovie[] {
  const moviesById = new Map(allMovies.map((m) => [m.movieId, m]));
  const genreWeights = computeGenreWeights(user, ratings, history, moviesById);
  const maxGenreWeight = Math.max(1, ...Array.from(genreWeights.values()));

  const watchedIds = new Set(history.filter((h) => h.completed).map((h) => h.movieId));
  const ratedHighIds = new Set(ratings.filter((r) => r.score >= 8).map((r) => r.movieId));
  const likedIds = new Set([...(user?.likedMovies || []), ...ratedHighIds]);
  const dislikedIds = new Set(user?.dislikedMovies || []);

  // Build director/theme affinity from liked & highly rated films
  const preferredDirectors = new Set<string>();
  const preferredThemes = new Set<string>();
  const referenceTitles: SeedMovie[] = [];

  for (const id of likedIds) {
    const m = moviesById.get(id);
    if (m) {
      preferredDirectors.add(m.director);
      m.themes.forEach((t) => preferredThemes.add(t));
      referenceTitles.push(m);
    }
  }

  const currentYear = 2026;
  const scored: ScoredMovie[] = [];

  for (const movie of allMovies) {
    if (dislikedIds.has(movie.movieId)) continue;
    if (excludeWatched && watchedIds.has(movie.movieId)) continue;

    // 1. GenreSimilarity (0..1) -> 30%
    const gSum = movie.genres.reduce((acc, g) => acc + Math.max(0, genreWeights.get(g) || 0), 0);
    const genreSimilarity = Math.min(1, gSum / (movie.genres.length * maxGenreWeight * 0.75));

    // 2. UserRatingSimilarity (0..1) -> 25%
    let simBoost = 0;
    const matchedRefs: string[] = [];
    for (const ref of referenceTitles) {
      if (ref.movieId === movie.movieId) continue;
      if (ref.similarIds.includes(movie.movieId) || movie.similarIds.includes(ref.movieId)) {
        simBoost += 0.55;
        matchedRefs.push(ref.title);
      } else {
        const overlap = ref.genres.filter((g) => movie.genres.includes(g)).length;
        if (overlap >= 2) {
          simBoost += 0.25;
          if (matchedRefs.length < 2) matchedRefs.push(ref.title);
        }
      }
    }
    if (preferredDirectors.has(movie.director)) simBoost += 0.35;
    const themeOverlap = movie.themes.filter((t) => preferredThemes.has(t)).length;
    simBoost += themeOverlap * 0.15;
    const userRatingSimilarity = Math.min(1, simBoost);

    // 3. WatchHistorySimilarity (0..1) -> 20%
    let historySim = 0;
    for (const h of history) {
      const hm = moviesById.get(h.movieId);
      if (!hm || hm.movieId === movie.movieId) continue;
      const shared = hm.genres.filter((g) => movie.genres.includes(g)).length;
      if (shared > 0) {
        historySim += (shared / Math.max(1, movie.genres.length)) * 0.45;
      }
      if (hm.director === movie.director) historySim += 0.35;
    }
    if (user?.preferredLanguages.includes(movie.language)) historySim += 0.2;
    const watchHistorySimilarity = Math.min(1, historySim);

    // 4. MovieQuality (0..1) -> 10%
    const movieQuality = Math.min(1, Math.max(0, (movie.voteAverage - 5) / 4.5));

    // 5. Popularity (0..1) -> 5%
    const popularity = Math.min(1, movie.popularity / 100);

    // 6. Freshness (0..1) -> 10%
    const age = Math.max(0, currentYear - movie.releaseYear);
    const freshness = Math.max(0.2, 1 - age / 35);

    const rawScore =
      genreSimilarity * 0.30 +
      userRatingSimilarity * 0.25 +
      watchHistorySimilarity * 0.20 +
      movieQuality * 0.10 +
      popularity * 0.05 +
      freshness * 0.10;

    // Normalize matchPercentage to realistic 68% - 99% range
    const matchPercentage = Math.min(99, Math.max(66, Math.round(62 + rawScore * 37)));

    const reasons: string[] = [];
    const matchingGenres = movie.genres.filter((g) => (genreWeights.get(g) || 0) > 1.2);
    if (matchingGenres.length > 0) {
      reasons.push(`Matches your taste for ${matchingGenres.slice(0, 2).join(' & ')}`);
    }
    if (matchedRefs.length > 0) {
      reasons.push(`Because you liked ${matchedRefs.slice(0, 2).join(' and ')}`);
    }
    if (preferredDirectors.has(movie.director)) {
      reasons.push(`Directed by ${movie.director}, a director in your top rotation`);
    }
    if (movie.voteAverage >= 8.2) {
      reasons.push(`Critically acclaimed (${movie.voteAverage.toFixed(1)} rating)`);
    }
    if (reasons.length === 0) {
      reasons.push(`Aligned with your ${movie.genres[0] || 'cinema'} & ${movie.themes[0] || 'storytelling'} profile`);
    }

    const explanation =
      matchedRefs.length > 0
        ? `Because you liked ${matchedRefs.slice(0, 2).join(' & ')} — matches your preference for ${matchingGenres.slice(0, 2).join(', ') || movie.genres.join(', ')}.`
        : `Based on your taste profile, this aligns with your preference for ${movie.genres.join(', ')} and ${movie.themes[0]?.toLowerCase() || 'atmospheric storytelling'}.`;

    scored.push({
      ...movie,
      matchPercentage,
      recommendationScore: Number(rawScore.toFixed(4)),
      explanation,
      reasons,
    });
  }

  return scored.sort((a, b) => b.recommendationScore - a.recommendationScore);
}

export function getBecauseYouWatched(
  targetMovie: SeedMovie,
  allMovies: SeedMovie[],
  user: UserRecord | null,
  ratings: RatingRecord[],
  history: WatchHistoryRecord[]
): ScoredMovie[] {
  const scoredAll = scoreMoviesForUser(allMovies, user, ratings, history, false);
  const byId = new Map(scoredAll.map((m) => [m.movieId, m]));

  const related = allMovies
    .filter((m) => m.movieId !== targetMovie.movieId)
    .map((m) => {
      let affinity = 0;
      if (targetMovie.similarIds.includes(m.movieId) || m.similarIds.includes(targetMovie.movieId)) affinity += 5;
      if (m.director === targetMovie.director) affinity += 2.5;
      const genreOverlap = m.genres.filter((g) => targetMovie.genres.includes(g)).length;
      affinity += genreOverlap * 1.4;
      const moodOverlap = m.moods.filter((md) => targetMovie.moods.includes(md)).length;
      affinity += moodOverlap * 0.8;

      const base = byId.get(m.movieId)!;
      return {
        ...base,
        matchPercentage: Math.min(99, Math.max(72, Math.round(68 + affinity * 4.2))),
        explanation: `Shares ${m.genres.filter((g) => targetMovie.genres.includes(g)).join(' & ') || targetMovie.genres[0]} DNA with ${targetMovie.title}.`,
        reasons: [
          `Connected to ${targetMovie.title}`,
          ...base.reasons.slice(0, 2),
        ],
        _affinity: affinity,
      };
    })
    .sort((a, b) => b._affinity - a._affinity)
    .slice(0, 12)
    .map(({ _affinity: _a, ...rest }) => rest);

  return related;
}

export function buildTasteProfile(
  user: UserRecord,
  allMovies: SeedMovie[],
  ratings: RatingRecord[],
  history: WatchHistoryRecord[]
): TasteProfile {
  const moviesById = new Map(allMovies.map((m) => [m.movieId, m]));
  const interactedIds = new Set<string>([
    ...user.likedMovies,
    ...ratings.filter((r) => r.score >= 6).map((r) => r.movieId),
    ...history.map((h) => h.movieId),
  ]);

  const genreCounts = new Map<string, number>();
  const decadeCounts = new Map<string, number>();
  const languageCounts = new Map<string, number>();
  const actorCounts = new Map<string, number>();
  const directorCounts = new Map<string, number>();
  let totalRuntime = 0;
  let runtimeSamples = 0;

  // Seed baseline from user's stated favoriteGenres
  user.favoriteGenres.forEach((g, idx) => {
    genreCounts.set(g, (genreCounts.get(g) || 0) + (2.2 - idx * 0.2));
  });

  const ratingByMovie = new Map(ratings.map((r) => [r.movieId, r.score]));

  for (const id of interactedIds) {
    const m = moviesById.get(id);
    if (!m) continue;
    const weight = ratingByMovie.get(id) ? Math.max(0.6, (ratingByMovie.get(id)! - 3) / 4) : 1.2;

    m.genres.forEach((g) => genreCounts.set(g, (genreCounts.get(g) || 0) + weight));
    const decade = `${Math.floor(m.releaseYear / 10) * 10}s`;
    decadeCounts.set(decade, (decadeCounts.get(decade) || 0) + 1);
    languageCounts.set(m.language, (languageCounts.get(m.language) || 0) + 1);
    directorCounts.set(m.director, (directorCounts.get(m.director) || 0) + 1);
    m.cast.slice(0, 3).forEach((c) => actorCounts.set(c.name, (actorCounts.get(c.name) || 0) + 1));

    totalRuntime += m.runtime;
    runtimeSamples += 1;
  }

  const maxGenre = Math.max(1, ...Array.from(genreCounts.values()));
  const genreBreakdown = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([genre, score]) => ({
      genre,
      percentage: Math.min(98, Math.max(24, Math.round((score / maxGenre) * 92))),
      count: Math.round(score),
    }));

  const totalDecades = Math.max(1, Array.from(decadeCounts.values()).reduce((a, b) => a + b, 0));
  const favoriteDecades = Array.from(decadeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([decade, count]) => ({
      decade,
      percentage: Math.round((count / totalDecades) * 100),
      count,
    }));

  const totalLangs = Math.max(1, Array.from(languageCounts.values()).reduce((a, b) => a + b, 0));
  const favoriteLanguages = Array.from(languageCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([language, count]) => ({
      language,
      percentage: Math.round((count / totalLangs) * 100),
      count,
    }));

  const averageRatingGiven = ratings.length
    ? Number((ratings.reduce((acc, r) => acc + r.score, 0) / ratings.length).toFixed(1))
    : 8.2;

  const avgRuntime = runtimeSamples ? Math.round(totalRuntime / runtimeSamples) : 124;
  const preferredRuntime =
    avgRuntime < 100
      ? `Crisp & Concise (~${avgRuntime} min)`
      : avgRuntime <= 135
        ? `Feature Sweet Spot (~${avgRuntime} min)`
        : `Immersive Epics (~${avgRuntime} min)`;

  const favoriteActors = Array.from(actorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const favoriteDirectors = Array.from(directorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({ name, count }));

  const mostWatchedGenre = genreBreakdown[0]?.genre || user.favoriteGenres[0] || 'Sci-Fi';

  // Cinema Taste Score reflects breadth, curation depth & high-craft film affinity
  const avgMovieQuality = interactedIds.size
    ? Array.from(interactedIds)
        .map((id) => moviesById.get(id)?.voteAverage || 7.8)
        .reduce((a, b) => a + b, 0) / interactedIds.size
    : 8.1;
  const diversityBonus = Math.min(12, languageCounts.size * 3 + decadeCounts.size * 1.5);
  const engagementBonus = Math.min(14, ratings.length * 1.5 + history.length * 1.2);
  const tasteScore = Math.min(98, Math.max(64, Math.round(avgMovieQuality * 8.2 + diversityBonus + engagementBonus * 0.5)));

  const archetypeMap: Record<string, string> = {
    'Sci-Fi': 'Cosmic Speculator',
    Thriller: 'Noir Architect',
    Drama: 'Prestige Auteurist',
    Mystery: 'Labyrinth Decoder',
    Animation: 'Visual Dreamweaver',
    Comedy: 'Satirical Curator',
    Romance: 'Poetic Romantic',
  };

  const topTwo = genreBreakdown.slice(0, 2).map((g) => g.genre.toLowerCase());
  const archetype = archetypeMap[mostWatchedGenre] || 'Cinematic Explorer';
  const summary = `You are drawn to complex stories, atmospheric worlds, and ${topTwo.join(' & ') || 'intelligent'} cinema across ${favoriteLanguages.length || 1} language${favoriteLanguages.length === 1 ? '' : 's'}.`;

  return {
    tasteScore,
    archetype,
    summary,
    genreBreakdown,
    favoriteDecades,
    favoriteLanguages,
    averageRatingGiven,
    mostWatchedGenre,
    preferredRuntime,
    favoriteActors,
    favoriteDirectors,
    totalWatched: history.length,
    totalRatings: ratings.length,
  };
}

export async function parseSmartSearchQuery(
  rawQuery: string,
  allMovies: SeedMovie[]
): Promise<ParsedSmartQuery> {
  const q = rawQuery.trim();
  const lower = q.toLowerCase();

  // Fast deterministic NLP rules first
  const parsed: ParsedSmartQuery = {
    keywords: q,
    genres: [],
  };

  // Detect "movies like X"
  const likeMatch = lower.match(/(?:movies?|films?)\s+like\s+(.+)/i);
  if (likeMatch) {
    parsed.likeMovieTitle = likeMatch[1].trim();
    parsed.keywords = '';
  }

  // Detect runtime constraints
  if (lower.includes('under 2 hours') || lower.includes('under 120')) {
    parsed.maxRuntime = 120;
    parsed.keywords = parsed.keywords.replace(/under\s*2\s*hours?|under\s*120(\s*min)?/gi, '').trim();
  } else if (lower.includes('short') || lower.includes('under 90') || lower.includes('under 1.5 hours')) {
    parsed.maxRuntime = 95;
    parsed.keywords = parsed.keywords.replace(/short|under\s*90(\s*min)?/gi, '').trim();
  }

  // Detect quality/popularity modifiers
  if (lower.includes('best') || lower.includes('top rated') || lower.includes('highest rated')) {
    parsed.minRating = 7.8;
    parsed.sortBy = 'rated';
    parsed.keywords = parsed.keywords.replace(/best|top rated|highest rated/gi, '').trim();
  }

  // Detect mood & genre aliases
  if (lower.includes('funny') || lower.includes('comedy')) parsed.genres.push('Comedy');
  if (lower.includes('dark')) {
    parsed.mood = 'thrilled';
    if (!parsed.genres.includes('Thriller') && !lower.includes('sci-fi')) parsed.genres.push('Thriller');
  }
  if (lower.includes('mind-bending') || lower.includes('mind bending') || lower.includes('smart')) {
    parsed.mood = 'think';
  }
  for (const g of KNOWN_GENRES) {
    if (lower.includes(g.toLowerCase()) && !parsed.genres.includes(g)) {
      parsed.genres.push(g);
    }
  }

  // Strip filler words if we extracted structured filters
  if (parsed.genres.length > 0 || parsed.maxRuntime || parsed.minRating || parsed.mood) {
    parsed.keywords = parsed.keywords
      .replace(/\b(movies?|films?|funny|dark|best|top|good|watch)\b/gi, '')
      .trim();
  }

  // Optional Gemini API semantic boost for complex natural language phrases when key is configured
  const looksNaturalLanguage = q.split(/\s+/).length >= 3 && !allMovies.some((m) => m.title.toLowerCase() === lower);
  if (looksNaturalLanguage && env.GEMINI_API_KEY && !parsed.likeMovieTitle) {
    try {
      const ai = new GoogleGenAI({
        apiKey: env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Parse this movie search query into structured filters: "${q}". Available genres: ${KNOWN_GENRES.join(', ')}.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              genres: { type: Type.ARRAY, items: { type: Type.STRING } },
              maxRuntime: { type: Type.INTEGER },
              minRating: { type: Type.NUMBER },
              keywords: { type: Type.STRING },
              likeMovieTitle: { type: Type.STRING },
            },
          },
        },
      });
      const json = JSON.parse((response.text || '{}').trim());
      if (Array.isArray(json.genres) && json.genres.length) {
        parsed.genres = json.genres.filter((g: string) => KNOWN_GENRES.includes(g));
      }
      if (typeof json.maxRuntime === 'number' && json.maxRuntime > 30) parsed.maxRuntime = json.maxRuntime;
      if (typeof json.minRating === 'number' && json.minRating > 0) parsed.minRating = json.minRating;
      if (typeof json.likeMovieTitle === 'string' && json.likeMovieTitle.trim()) {
        parsed.likeMovieTitle = json.likeMovieTitle.trim();
      }
      if (typeof json.keywords === 'string') parsed.keywords = json.keywords.trim();
    } catch {
      // Deterministic NLP fallback already populated above
    }
  }

  return parsed;
}
