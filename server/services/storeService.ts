import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { SEED_MOVIES, SeedMovie } from '../data/seedMovies.js';
import {
  MovieModel,
  RatingModel,
  SearchHistoryModel,
  UserModel,
  WatchHistoryModel,
  WatchlistModel,
} from '../models/schemas.js';

export interface UserRecord {
  _id: string;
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
  resetTokenExpires?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistRecord {
  userId: string;
  movieId: string;
  status: 'want' | 'watching' | 'watched';
  updatedAt: string;
}

export interface WatchHistoryRecord {
  userId: string;
  movieId: string;
  progress: number;
  completed: boolean;
  watchedAt: string;
}

export interface RatingRecord {
  userId: string;
  movieId: string;
  score: number;
  review?: string;
  updatedAt: string;
}

export interface SearchHistoryRecord {
  id: string;
  userId?: string;
  query: string;
  resultCount: number;
  searchedAt: string;
}

// Runtime store used seamlessly when MONGODB_URI is not configured
class CineVerseStore {
  public useMongo = false;
  public users: UserRecord[] = [];
  public movies: SeedMovie[] = [];
  public watchlists: WatchlistRecord[] = [];
  public watchHistory: WatchHistoryRecord[] = [];
  public ratings: RatingRecord[] = [];
  public searchHistory: SearchHistoryRecord[] = [];
  private claimedAdminHash: string | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (env.MONGODB_URI) {
      try {
        await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
        this.useMongo = true;
        await this.seedMongoIfEmpty();
        return;
      } catch (err) {
        console.warn('MongoDB unavailable, using built-in persistent session store:', (err as Error).message);
        this.useMongo = false;
      }
    }

    await this.seedMemoryStore();
  }

  private async seedMongoIfEmpty(): Promise<void> {
    const movieCount = await MovieModel.countDocuments();
    if (movieCount === 0) {
      await MovieModel.insertMany(SEED_MOVIES);
    }
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      const demoSeeds = await this.buildDemoUsers();
      for (const u of demoSeeds) {
        await UserModel.create({
          name: u.name,
          username: u.username,
          email: u.email,
          password: u.password,
          role: u.role,
          disabled: u.disabled,
          avatar: u.avatar,
          favoriteGenres: u.favoriteGenres,
          preferredLanguages: u.preferredLanguages,
          likedMovies: u.likedMovies,
          dislikedMovies: u.dislikedMovies,
        });
      }
    }
  }

  private async buildDemoUsers(): Promise<UserRecord[]> {
    const demoPassHash = await bcrypt.hash('CineVerse2026!', 10);
    const now = new Date().toISOString();
    const personas = [
      {
        _id: 'user-elena',
        name: 'Elena Vance',
        username: 'elenavance',
        email: 'elena@cineverse.ai',
        favoriteGenres: ['Sci-Fi', 'Mystery', 'Thriller', 'Drama'],
        preferredLanguages: ['English', 'Korean', 'French'],
        likedMovies: ['interstellar', 'inception', 'arrival', 'blade-runner-2049', 'parasite', 'coherence'],
        dislikedMovies: ['superbad'],
      },
      {
        _id: 'user-marcus',
        name: 'Marcus Sterling',
        username: 'marcus_noir',
        email: 'marcus@cineverse.ai',
        favoriteGenres: ['Crime', 'Thriller', 'Action'],
        preferredLanguages: ['English'],
        likedMovies: ['se7en', 'heat', 'the-dark-knight', 'prisoners', 'sicario'],
        dislikedMovies: ['amelie'],
      },
      {
        _id: 'user-sora',
        name: 'Sora Takahashi',
        username: 'sora_frames',
        email: 'sora@cineverse.ai',
        favoriteGenres: ['Animation', 'Drama', 'Romance'],
        preferredLanguages: ['Japanese', 'English', 'Korean'],
        likedMovies: ['spirited-away', 'your-name', 'past-lives', 'flow', 'perfect-days'],
        dislikedMovies: ['hereditary'],
      },
      {
        _id: 'user-julian',
        name: 'Julian Mercer',
        username: 'julian_m',
        email: 'julian@cineverse.ai',
        favoriteGenres: ['Comedy', 'Drama', 'Romance'],
        preferredLanguages: ['English', 'French'],
        likedMovies: ['the-grand-budapest-hotel', 'holdovers', 'anora', 'amelie'],
        dislikedMovies: [],
      },
      {
        _id: 'user-aria',
        name: 'Aria Chen',
        username: 'ariachen',
        email: 'aria@cineverse.ai',
        favoriteGenres: ['Sci-Fi', 'Horror', 'Mystery'],
        preferredLanguages: ['English', 'Korean'],
        likedMovies: ['ex-machina', 'annihilation', 'get-out', 'the-substance', 'parasite'],
        dislikedMovies: [],
      },
      {
        _id: 'user-lucas',
        name: 'Lucas Moreau',
        username: 'lucas_art',
        email: 'lucas@cineverse.ai',
        favoriteGenres: ['Drama', 'History', 'Romance'],
        preferredLanguages: ['French', 'Italian', 'English'],
        likedMovies: ['portrait-of-a-lady-on-fire', 'anatomy-of-a-fall', 'oppenheimer', 'tar'],
        dislikedMovies: [],
      },
      {
        _id: 'user-nadia',
        name: 'Nadia Al-Mansoor',
        username: 'nadia_cinema',
        email: 'nadia@cineverse.ai',
        favoriteGenres: ['Adventure', 'Sci-Fi', 'Fantasy'],
        preferredLanguages: ['English', 'Japanese'],
        likedMovies: ['dune-part-two', 'dune-part-one', 'the-fall', 'interstellar'],
        dislikedMovies: [],
      },
      {
        _id: 'user-devon',
        name: 'Devon Brooks',
        username: 'devon_b',
        email: 'devon@cineverse.ai',
        favoriteGenres: ['Action', 'Animation', 'Comedy'],
        preferredLanguages: ['English', 'Telugu'],
        likedMovies: ['spider-verse', 'across-the-spider-verse', 'mad-max-fury-road', 'jigarthanda-doublex'],
        dislikedMovies: [],
      },
      {
        _id: 'user-claire',
        name: 'Claire Bennett',
        username: 'claire_b',
        email: 'claire@cineverse.ai',
        favoriteGenres: ['Documentary', 'Drama', 'Music'],
        preferredLanguages: ['English', 'French'],
        likedMovies: ['free-solo', 'fire-of-love', 'whiplash', 'la-la-land'],
        dislikedMovies: [],
      },
      {
        _id: 'user-tomas',
        name: 'Tomas Lindqvist',
        username: 'tomas_nordic',
        email: 'tomas@cineverse.ai',
        favoriteGenres: ['Drama', 'Mystery', 'Sci-Fi'],
        preferredLanguages: ['Norwegian', 'Russian', 'English'],
        likedMovies: ['the-worst-person', 'stalker', 'solaris', 'aftersun'],
        dislikedMovies: [],
      },
      {
        _id: 'user-priya',
        name: 'Priya Kapoor',
        username: 'priya_k',
        email: 'priya@cineverse.ai',
        favoriteGenres: ['Thriller', 'Mystery', 'Comedy'],
        preferredLanguages: ['English', 'Korean'],
        likedMovies: ['knives-out', 'parasite', 'the-prestige', 'memento'],
        dislikedMovies: [],
      },
    ];

    return personas.map((p, idx) => ({
      ...p,
      password: demoPassHash,
      role: 'user' as const,
      disabled: false,
      avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(p.name)}&backgroundColor=8b5cf6,22d3ee,6366f1`,
      createdAt: new Date(Date.now() - (30 - idx) * 86400000).toISOString(),
      updatedAt: now,
    }));
  }

  private async seedMemoryStore(): Promise<void> {
    this.movies = [...SEED_MOVIES];
    this.users = await this.buildDemoUsers();

    const now = Date.now();
    // Rich activity for primary demo user (Elena Vance) & community users
    this.ratings = [
      { userId: 'user-elena', movieId: 'interstellar', score: 10, review: 'A monumental fusion of cosmic scale and human longing.', updatedAt: new Date(now - 86400000 * 6).toISOString() },
      { userId: 'user-elena', movieId: 'inception', score: 9, review: 'Precision dream-heist architecture.', updatedAt: new Date(now - 86400000 * 5).toISOString() },
      { userId: 'user-elena', movieId: 'arrival', score: 10, review: 'Emotionally devastating sci-fi linguistics.', updatedAt: new Date(now - 86400000 * 4).toISOString() },
      { userId: 'user-elena', movieId: 'blade-runner-2049', score: 9, review: 'Every frame looks carved from amber and fog.', updatedAt: new Date(now - 86400000 * 3).toISOString() },
      { userId: 'user-elena', movieId: 'parasite', score: 9, review: 'Razor-sharp tonal choreography.', updatedAt: new Date(now - 86400000 * 2).toISOString() },
      { userId: 'user-elena', movieId: 'coherence', score: 8, review: 'Proof that high-concept sci-fi needs brains, not budget.', updatedAt: new Date(now - 86400000 * 1).toISOString() },
      { userId: 'user-marcus', movieId: 'se7en', score: 9, updatedAt: new Date(now - 86400000 * 2).toISOString() },
      { userId: 'user-sora', movieId: 'spirited-away', score: 10, updatedAt: new Date(now - 86400000 * 2).toISOString() },
      { userId: 'user-julian', movieId: 'the-grand-budapest-hotel', score: 9, updatedAt: new Date(now - 86400000 * 2).toISOString() },
      { userId: 'user-aria', movieId: 'ex-machina', score: 9, updatedAt: new Date(now - 86400000 * 2).toISOString() },
    ];

    this.watchlists = [
      { userId: 'user-elena', movieId: 'dune-part-two', status: 'want', updatedAt: new Date(now - 3600000 * 12).toISOString() },
      { userId: 'user-elena', movieId: 'ex-machina', status: 'watching', updatedAt: new Date(now - 3600000 * 6).toISOString() },
      { userId: 'user-elena', movieId: 'memories-of-murder', status: 'want', updatedAt: new Date(now - 3600000 * 24).toISOString() },
      { userId: 'user-elena', movieId: 'solaris', status: 'want', updatedAt: new Date(now - 3600000 * 48).toISOString() },
      { userId: 'user-elena', movieId: 'interstellar', status: 'watched', updatedAt: new Date(now - 86400000 * 6).toISOString() },
      { userId: 'user-elena', movieId: 'arrival', status: 'watched', updatedAt: new Date(now - 86400000 * 4).toISOString() },
    ];

    this.watchHistory = [
      { userId: 'user-elena', movieId: 'ex-machina', progress: 64, completed: false, watchedAt: new Date(now - 3600000 * 4).toISOString() },
      { userId: 'user-elena', movieId: 'oppenheimer', progress: 38, completed: false, watchedAt: new Date(now - 3600000 * 18).toISOString() },
      { userId: 'user-elena', movieId: 'interstellar', progress: 100, completed: true, watchedAt: new Date(now - 86400000 * 6).toISOString() },
      { userId: 'user-elena', movieId: 'arrival', progress: 100, completed: true, watchedAt: new Date(now - 86400000 * 4).toISOString() },
      { userId: 'user-elena', movieId: 'blade-runner-2049', progress: 100, completed: true, watchedAt: new Date(now - 86400000 * 3).toISOString() },
      { userId: 'user-elena', movieId: 'parasite', progress: 100, completed: true, watchedAt: new Date(now - 86400000 * 2).toISOString() },
      { userId: 'user-elena', movieId: 'coherence', progress: 100, completed: true, watchedAt: new Date(now - 86400000 * 1).toISOString() },
    ];

    this.searchHistory = [
      { id: 'sh-1', userId: 'user-elena', query: 'movies like Interstellar', resultCount: 8, searchedAt: new Date(now - 3600000 * 2).toISOString() },
      { id: 'sh-2', userId: 'user-elena', query: 'dark sci-fi movies', resultCount: 12, searchedAt: new Date(now - 3600000 * 9).toISOString() },
      { id: 'sh-3', userId: 'user-elena', query: 'Denis Villeneuve', resultCount: 5, searchedAt: new Date(now - 86400000 * 1).toISOString() },
      { id: 'sh-4', userId: 'user-marcus', query: 'best thriller movies', resultCount: 15, searchedAt: new Date(now - 3600000 * 5).toISOString() },
      { id: 'sh-5', userId: 'user-sora', query: 'funny movies under 2 hours', resultCount: 7, searchedAt: new Date(now - 3600000 * 7).toISOString() },
    ];
  }

  // Admin bootstrap status
  hasAdminConfigured(): boolean {
    if (env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0) return true;
    return this.claimedAdminHash !== null || this.users.some((u) => u.role === 'admin');
  }

  async verifyAdminPasscode(passcode: string): Promise<boolean> {
    if (env.ADMIN_PASSCODE && env.ADMIN_PASSCODE.trim().length > 0) {
      return passcode === env.ADMIN_PASSCODE.trim();
    }
    if (this.claimedAdminHash) {
      return bcrypt.compare(passcode, this.claimedAdminHash);
    }
    return false;
  }

  async claimAdminPasscode(passcode: string): Promise<void> {
    if (this.hasAdminConfigured()) {
      throw new Error('Admin access has already been configured.');
    }
    this.claimedAdminHash = await bcrypt.hash(passcode, 10);
  }

  // Movies
  async getAllMovies(): Promise<SeedMovie[]> {
    if (this.useMongo) {
      const docs = await MovieModel.find().lean();
      return docs as unknown as SeedMovie[];
    }
    return this.movies;
  }

  async getMovieById(movieId: string): Promise<SeedMovie | null> {
    if (this.useMongo) {
      const doc = await MovieModel.findOne({ movieId }).lean();
      return (doc as unknown as SeedMovie) || null;
    }
    return this.movies.find((m) => m.movieId === movieId) || null;
  }

  async toggleMovieFeatured(movieId: string): Promise<SeedMovie | null> {
    if (this.useMongo) {
      const doc = await MovieModel.findOne({ movieId });
      if (!doc) return null;
      doc.featured = !doc.featured;
      await doc.save();
      return doc.toObject() as unknown as SeedMovie;
    }
    const m = this.movies.find((x) => x.movieId === movieId);
    if (!m) return null;
    m.featured = !m.featured;
    return m;
  }

  // Users
  async findUserByEmailOrUsername(identifier: string): Promise<UserRecord | null> {
    const normalized = identifier.trim().toLowerCase();
    if (this.useMongo) {
      const doc = await UserModel.findOne({
        $or: [{ email: normalized }, { username: normalized }],
      }).lean();
      return doc ? ({ ...doc, _id: String(doc._id) } as unknown as UserRecord) : null;
    }
    return (
      this.users.find(
        (u) => u.email.toLowerCase() === normalized || u.username.toLowerCase() === normalized
      ) || null
    );
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    if (this.useMongo) {
      const doc = await UserModel.findById(userId).lean();
      return doc ? ({ ...doc, _id: String(doc._id) } as unknown as UserRecord) : null;
    }
    return this.users.find((u) => u._id === userId) || null;
  }

  async getAllUsers(): Promise<Omit<UserRecord, 'password'>[]> {
    if (this.useMongo) {
      const docs = await UserModel.find().select('-password').lean();
      return docs.map((d) => ({ ...d, _id: String(d._id) })) as unknown as Omit<UserRecord, 'password'>[];
    }
    return this.users.map(({ password: _p, ...safe }) => safe);
  }

  async createUser(data: {
    name: string;
    username: string;
    email: string;
    passwordHash: string;
    role?: 'user' | 'admin';
    favoriteGenres?: string[];
    preferredLanguages?: string[];
  }): Promise<UserRecord> {
    const now = new Date().toISOString();
    const avatar = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(data.name)}&backgroundColor=8b5cf6,22d3ee,6366f1`;
    if (this.useMongo) {
      const created = await UserModel.create({
        name: data.name,
        username: data.username.toLowerCase(),
        email: data.email.toLowerCase(),
        password: data.passwordHash,
        role: data.role || 'user',
        avatar,
        favoriteGenres: data.favoriteGenres || ['Sci-Fi', 'Thriller', 'Drama'],
        preferredLanguages: data.preferredLanguages || ['English'],
      });
      const obj = created.toObject();
      return { ...obj, _id: String(obj._id) } as unknown as UserRecord;
    }
    const newUser: UserRecord = {
      _id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name: data.name,
      username: data.username.toLowerCase(),
      email: data.email.toLowerCase(),
      password: data.passwordHash,
      role: data.role || 'user',
      disabled: false,
      avatar,
      favoriteGenres: data.favoriteGenres || ['Sci-Fi', 'Thriller', 'Drama'],
      preferredLanguages: data.preferredLanguages || ['English'],
      likedMovies: [],
      dislikedMovies: [],
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(userId: string, patch: Partial<UserRecord>): Promise<UserRecord | null> {
    if (this.useMongo) {
      const updated = await UserModel.findByIdAndUpdate(
        userId,
        { $set: patch },
        { new: true }
      ).lean();
      return updated ? ({ ...updated, _id: String(updated._id) } as unknown as UserRecord) : null;
    }
    const idx = this.users.findIndex((u) => u._id === userId);
    if (idx === -1) return null;
    this.users[idx] = {
      ...this.users[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return this.users[idx];
  }

  // Watchlist
  async getUserWatchlist(userId: string): Promise<WatchlistRecord[]> {
    if (this.useMongo) {
      const docs = await WatchlistModel.find({ userId }).sort({ updatedAt: -1 }).lean();
      return docs as unknown as WatchlistRecord[];
    }
    return this.watchlists.filter((w) => w.userId === userId);
  }

  async upsertWatchlist(userId: string, movieId: string, status: 'want' | 'watching' | 'watched'): Promise<WatchlistRecord> {
    const now = new Date().toISOString();
    if (this.useMongo) {
      const doc = await WatchlistModel.findOneAndUpdate(
        { userId, movieId },
        { $set: { status } },
        { upsert: true, new: true }
      ).lean();
      return doc as unknown as WatchlistRecord;
    }
    const existing = this.watchlists.find((w) => w.userId === userId && w.movieId === movieId);
    if (existing) {
      existing.status = status;
      existing.updatedAt = now;
      return existing;
    }
    const entry: WatchlistRecord = { userId, movieId, status, updatedAt: now };
    this.watchlists.unshift(entry);
    return entry;
  }

  async removeWatchlist(userId: string, movieId: string): Promise<void> {
    if (this.useMongo) {
      await WatchlistModel.deleteOne({ userId, movieId });
      return;
    }
    this.watchlists = this.watchlists.filter((w) => !(w.userId === userId && w.movieId === movieId));
  }

  // Watch History
  async getUserHistory(userId: string): Promise<WatchHistoryRecord[]> {
    if (this.useMongo) {
      const docs = await WatchHistoryModel.find({ userId }).sort({ watchedAt: -1 }).lean();
      return docs as unknown as WatchHistoryRecord[];
    }
    return this.watchHistory
      .filter((h) => h.userId === userId)
      .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());
  }

  async upsertHistory(userId: string, movieId: string, progress: number, completed?: boolean): Promise<WatchHistoryRecord> {
    const isCompleted = completed ?? progress >= 95;
    const now = new Date().toISOString();
    if (this.useMongo) {
      const doc = await WatchHistoryModel.findOneAndUpdate(
        { userId, movieId },
        { $set: { progress, completed: isCompleted, watchedAt: new Date() } },
        { upsert: true, new: true }
      ).lean();
      return doc as unknown as WatchHistoryRecord;
    }
    const existing = this.watchHistory.find((h) => h.userId === userId && h.movieId === movieId);
    if (existing) {
      existing.progress = progress;
      existing.completed = isCompleted;
      existing.watchedAt = now;
      return existing;
    }
    const entry: WatchHistoryRecord = { userId, movieId, progress, completed: isCompleted, watchedAt: now };
    this.watchHistory.unshift(entry);
    return entry;
  }

  async removeHistory(userId: string, movieId: string): Promise<void> {
    if (this.useMongo) {
      await WatchHistoryModel.deleteOne({ userId, movieId });
      return;
    }
    this.watchHistory = this.watchHistory.filter((h) => !(h.userId === userId && h.movieId === movieId));
  }

  // Ratings
  async getUserRatings(userId: string): Promise<RatingRecord[]> {
    if (this.useMongo) {
      const docs = await RatingModel.find({ userId }).sort({ updatedAt: -1 }).lean();
      return docs as unknown as RatingRecord[];
    }
    return this.ratings.filter((r) => r.userId === userId);
  }

  async getAllRatings(): Promise<RatingRecord[]> {
    if (this.useMongo) {
      const docs = await RatingModel.find().lean();
      return docs as unknown as RatingRecord[];
    }
    return this.ratings;
  }

  async upsertRating(userId: string, movieId: string, score: number, review = ''): Promise<RatingRecord> {
    const now = new Date().toISOString();
    if (this.useMongo) {
      const doc = await RatingModel.findOneAndUpdate(
        { userId, movieId },
        { $set: { score, review } },
        { upsert: true, new: true }
      ).lean();
      return doc as unknown as RatingRecord;
    }
    const existing = this.ratings.find((r) => r.userId === userId && r.movieId === movieId);
    if (existing) {
      existing.score = score;
      existing.review = review;
      existing.updatedAt = now;
      return existing;
    }
    const entry: RatingRecord = { userId, movieId, score, review, updatedAt: now };
    this.ratings.unshift(entry);
    return entry;
  }

  async removeRating(userId: string, movieId: string): Promise<void> {
    if (this.useMongo) {
      await RatingModel.deleteOne({ userId, movieId });
      return;
    }
    this.ratings = this.ratings.filter((r) => !(r.userId === userId && r.movieId === movieId));
  }

  // Search history
  async addSearchHistory(userId: string | undefined, query: string, resultCount: number): Promise<void> {
    if (!query.trim()) return;
    if (this.useMongo) {
      await SearchHistoryModel.create({ userId, query: query.trim(), resultCount });
      return;
    }
    this.searchHistory.unshift({
      id: `sh-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      query: query.trim(),
      resultCount,
      searchedAt: new Date().toISOString(),
    });
    if (this.searchHistory.length > 200) this.searchHistory.length = 200;
  }

  async getSearchHistory(userId?: string): Promise<SearchHistoryRecord[]> {
    if (this.useMongo) {
      const q = userId ? { userId } : {};
      const docs = await SearchHistoryModel.find(q).sort({ searchedAt: -1 }).limit(20).lean();
      return docs as unknown as SearchHistoryRecord[];
    }
    const list = userId ? this.searchHistory.filter((s) => s.userId === userId) : this.searchHistory;
    return list.slice(0, 20);
  }

  async getAllSearchHistory(): Promise<SearchHistoryRecord[]> {
    if (this.useMongo) {
      const docs = await SearchHistoryModel.find().sort({ searchedAt: -1 }).limit(100).lean();
      return docs as unknown as SearchHistoryRecord[];
    }
    return this.searchHistory;
  }
}

export const store = new CineVerseStore();
