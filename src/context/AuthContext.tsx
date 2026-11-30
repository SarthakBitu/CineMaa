import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setInMemoryAuthToken } from '../services/api';
import { RatingEntry, User, WatchHistoryEntry, WatchlistEntry } from '../types/cinema';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  watchlist: WatchlistEntry[];
  history: WatchHistoryEntry[];
  ratings: RatingEntry[];
  refreshSession: () => Promise<void>;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<void>;
  loginDemo: (email?: string) => Promise<void>;
  register: (payload: {
    name: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    favoriteGenres: string[];
  }) => Promise<void>;
  logout: () => Promise<void>;
  toggleWatchlist: (movieId: string, status?: 'want' | 'watching' | 'watched') => Promise<void>;
  removeFromWatchlist: (movieId: string) => Promise<void>;
  reactToMovie: (movieId: string, type: 'like' | 'dislike') => Promise<void>;
  rateMovie: (movieId: string, score: number, review?: string) => Promise<void>;
  recordWatchProgress: (movieId: string, progress: number, completed?: boolean) => Promise<void>;
  removeHistoryItem: (movieId: string) => Promise<void>;
  updateProfile: (patch: {
    name?: string;
    favoriteGenres?: string[];
    preferredLanguages?: string[];
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);
  const [ratings, setRatings] = useState<RatingEntry[]>([]);

  const refreshSession = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setWatchlist(res.data.watchlist || []);
      setHistory(res.data.history || []);
      setRatings(res.data.ratings || []);
    } catch {
      setUser(null);
      setWatchlist([]);
      setHistory([]);
      setRatings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = async (identifier: string, password: string, rememberMe = true) => {
    const res = await api.post('/auth/login', { identifier, password, rememberMe });
    if (res.data.token) setInMemoryAuthToken(res.data.token);
    await refreshSession();
  };

  const loginDemo = async (email = 'elena@cineverse.ai') => {
    const res = await api.post('/auth/demo', { email });
    if (res.data.token) setInMemoryAuthToken(res.data.token);
    await refreshSession();
  };

  const register = async (payload: {
    name: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    favoriteGenres: string[];
  }) => {
    const res = await api.post('/auth/register', payload);
    if (res.data.token) setInMemoryAuthToken(res.data.token);
    await refreshSession();
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setInMemoryAuthToken(null);
      setUser(null);
      setWatchlist([]);
      setHistory([]);
      setRatings([]);
    }
  };

  const toggleWatchlist = async (movieId: string, status: 'want' | 'watching' | 'watched' = 'want') => {
    if (!user) return;
    const existing = watchlist.find((w) => w.movieId === movieId);
    if (existing && existing.status === status) {
      await api.delete(`/watchlist/${movieId}`);
      setWatchlist((prev) => prev.filter((w) => w.movieId !== movieId));
    } else {
      const res = await api.post('/watchlist', { movieId, status });
      setWatchlist((prev) => {
        const filtered = prev.filter((w) => w.movieId !== movieId);
        return [res.data.entry, ...filtered];
      });
    }
  };

  const removeFromWatchlist = async (movieId: string) => {
    if (!user) return;
    await api.delete(`/watchlist/${movieId}`);
    setWatchlist((prev) => prev.filter((w) => w.movieId !== movieId));
  };

  const reactToMovie = async (movieId: string, type: 'like' | 'dislike') => {
    if (!user) return;
    const res = await api.post(`/ratings/${movieId}/reaction`, { type });
    setUser((prev) =>
      prev
        ? {
            ...prev,
            likedMovies: res.data.likedMovies,
            dislikedMovies: res.data.dislikedMovies,
          }
        : null
    );
  };

  const rateMovie = async (movieId: string, score: number, review = '') => {
    if (!user) return;
    const res = await api.post('/ratings', { movieId, score, review });
    setRatings((prev) => {
      const filtered = prev.filter((r) => r.movieId !== movieId);
      return [res.data.entry, ...filtered];
    });
    if (score >= 8 && !user.likedMovies.includes(movieId)) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              likedMovies: [...prev.likedMovies, movieId],
              dislikedMovies: prev.dislikedMovies.filter((id) => id !== movieId),
            }
          : null
      );
    }
  };

  const recordWatchProgress = async (movieId: string, progress: number, completed?: boolean) => {
    if (!user) return;
    const res = await api.post('/history', { movieId, progress, completed });
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.movieId !== movieId);
      return [res.data.entry, ...filtered];
    });
  };

  const removeHistoryItem = async (movieId: string) => {
    if (!user) return;
    await api.delete(`/history/${movieId}`);
    setHistory((prev) => prev.filter((h) => h.movieId !== movieId));
  };

  const updateProfile = async (patch: {
    name?: string;
    favoriteGenres?: string[];
    preferredLanguages?: string[];
  }) => {
    const res = await api.put('/profile', patch);
    setUser(res.data.profile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        watchlist,
        history,
        ratings,
        refreshSession,
        login,
        loginDemo,
        register,
        logout,
        toggleWatchlist,
        removeFromWatchlist,
        reactToMovie,
        rateMovie,
        recordWatchProgress,
        removeHistoryItem,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
