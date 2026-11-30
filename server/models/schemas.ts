import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  disabled: boolean;
  avatar: string;
  favoriteGenres: string[];
  preferredLanguages: string[];
  likedMovies: string[];
  dislikedMovies: string[];
  resetTokenHash?: string;
  resetTokenExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMovie extends Document {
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
  cast: { name: string; character: string }[];
  trailerYoutubeId: string;
  moods: string[];
  awards: string[];
  themes: string[];
  featured: boolean;
  similarIds: string[];
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    disabled: { type: Boolean, default: false },
    avatar: { type: String, default: '' },
    favoriteGenres: { type: [String], default: [] },
    preferredLanguages: { type: [String], default: ['English'] },
    likedMovies: { type: [String], default: [] },
    dislikedMovies: { type: [String], default: [] },
    resetTokenHash: { type: String },
    resetTokenExpires: { type: Date },
  },
  { timestamps: true }
);

const MovieSchema = new Schema<IMovie>(
  {
    movieId: { type: String, required: true, unique: true, index: true },
    tmdbId: { type: Number, index: true },
    title: { type: String, required: true, index: true },
    tagline: { type: String, default: '' },
    overview: { type: String, required: true },
    releaseYear: { type: Number, required: true },
    releaseDate: { type: String, required: true },
    runtime: { type: Number, required: true },
    genres: { type: [String], index: true },
    language: { type: String, default: 'English' },
    ageRating: { type: String, default: 'PG-13' },
    voteAverage: { type: Number, default: 7.5 },
    popularity: { type: Number, default: 50 },
    posterUrl: { type: String, default: '' },
    backdropUrl: { type: String, default: '' },
    accentColor: { type: String, default: '#8B5CF6' },
    director: { type: String, required: true },
    cast: { type: [{ name: String, character: String }], default: [] },
    trailerYoutubeId: { type: String, default: '' },
    moods: { type: [String], default: [] },
    awards: { type: [String], default: [] },
    themes: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    similarIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

const RatingSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: String, required: true, index: true },
    score: { type: Number, required: true, min: 1, max: 10 },
    review: { type: String, default: '' },
  },
  { timestamps: true }
);
RatingSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const WatchlistSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: String, required: true, index: true },
    status: { type: String, enum: ['want', 'watching', 'watched'], default: 'want' },
  },
  { timestamps: true }
);
WatchlistSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const WatchHistorySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: String, required: true, index: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    completed: { type: Boolean, default: false },
    watchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
WatchHistorySchema.index({ userId: 1, movieId: 1 }, { unique: true });

const RecommendationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: String, required: true },
    score: { type: Number, required: true },
    reason: { type: String, required: true },
    reasons: { type: [String], default: [] },
  },
  { timestamps: true }
);

const SearchHistorySchema = new Schema(
  {
    userId: { type: String, index: true },
    query: { type: String, required: true, trim: true },
    resultCount: { type: Number, default: 0 },
    searchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const MovieModel = mongoose.models.Movie || mongoose.model<IMovie>('Movie', MovieSchema);
export const RatingModel = mongoose.models.Rating || mongoose.model('Rating', RatingSchema);
export const WatchlistModel = mongoose.models.Watchlist || mongoose.model('Watchlist', WatchlistSchema);
export const WatchHistoryModel = mongoose.models.WatchHistory || mongoose.model('WatchHistory', WatchHistorySchema);
export const RecommendationModel = mongoose.models.Recommendation || mongoose.model('Recommendation', RecommendationSchema);
export const SearchHistoryModel = mongoose.models.SearchHistory || mongoose.model('SearchHistory', SearchHistorySchema);
