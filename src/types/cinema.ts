export interface CastMember {
  name: string;
  character: string;
}

export interface Movie {
  movieId: string;
  tmdbId?: number;
  title: string;
  tagline: string;
  overview: string;
  releaseYear: number;
  releaseDate: string;
  runtime: number;
  genres: string[];
  language: string;
  ageRating: string;
  voteAverage: number;
  popularity: number;
  posterUrl: string;
  backdropUrl: string;
  accentColor: string;
  director: string;
  cast: CastMember[];
  trailerYoutubeId: string;
  moods: string[];
  awards: string[];
  themes: string[];
  featured: boolean;
  similarIds: string[];
  matchPercentage: number;
  recommendationScore?: number;
  explanation: string;
  reasons: string[];
  progress?: number;
}

export interface User {
  _id: string;
  name: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  disabled: boolean;
  avatar: string;
  favoriteGenres: string[];
  preferredLanguages: string[];
  likedMovies: string[];
  dislikedMovies: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistEntry {
  userId: string;
  movieId: string;
  status: 'want' | 'watching' | 'watched';
  updatedAt: string;
  movie?: Movie;
}

export interface WatchHistoryEntry {
  userId: string;
  movieId: string;
  progress: number;
  completed: boolean;
  watchedAt: string;
  movie?: Movie;
}

export interface RatingEntry {
  userId: string;
  movieId: string;
  score: number;
  review?: string;
  updatedAt: string;
  movie?: Movie;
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

export interface SearchSuggestion {
  type: 'movie' | 'director' | 'actor' | 'genre';
  label: string;
  movieId?: string;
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

export interface DashboardRecommendations {
  hero: Movie;
  becauseYouWatchedAnchor: string;
  becauseYouWatched: Movie[];
  perfectForYou: Movie[];
  continueWatching: Movie[];
  trendingTonight: Movie[];
  hiddenGems: Movie[];
  topRated: Movie[];
  newReleases: Movie[];
  yourWatchlist: Movie[];
  popularInYourGenres: Movie[];
  topGenreLabel: string;
  shortMovies: Movie[];
  awardWinners: Movie[];
  underratedMovies: Movie[];
}
