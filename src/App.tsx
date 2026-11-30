import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CinematicBootLoader } from './components/LoadingSkeleton';
import { QuantumGalaxyBackground } from './components/QuantumGalaxyBackground';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';

const HomeDashboardPage = lazy(() =>
  import('./pages/HomeDashboardPage').then((m) => ({ default: m.HomeDashboardPage }))
);
const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const MovieDetailsPage = lazy(() =>
  import('./pages/MovieDetailsPage').then((m) => ({ default: m.MovieDetailsPage }))
);
const GenreExplorerPage = lazy(() =>
  import('./pages/GenreExplorerPage').then((m) => ({ default: m.GenreExplorerPage }))
);
const RecommendationsPage = lazy(() =>
  import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage }))
);
const WatchlistPage = lazy(() =>
  import('./pages/WatchlistPage').then((m) => ({ default: m.WatchlistPage }))
);
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const RatingsPage = lazy(() =>
  import('./pages/RatingsPage').then((m) => ({ default: m.RatingsPage }))
);
const TasteProfilePage = lazy(() =>
  import('./pages/TasteProfilePage').then((m) => ({ default: m.TasteProfilePage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense
          fallback={
            <div className="relative min-h-screen text-slate-900">
              <QuantumGalaxyBackground />
              <CinematicBootLoader />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/home" element={<HomeDashboardPage />} />
            <Route path="/discover" element={<SearchPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            <Route path="/genres" element={<GenreExplorerPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/ratings" element={<RatingsPage />} />
            <Route path="/taste-profile" element={<TasteProfilePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ForgotPasswordPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
