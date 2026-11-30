import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

const DEMO_PERSONAS = [
  { label: 'Elena Vance (Sci-Fi & Mystery)', email: 'elena@cineverse.ai' },
  { label: 'Marcus Sterling (Noir & Crime)', email: 'marcus@cineverse.ai' },
  { label: 'Sora Takahashi (Animation & Drama)', email: 'sora@cineverse.ai' },
];

export const LoginPage: React.FC = () => {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier, password, rememberMe);
      navigate('/home');
    } catch (err) {
      setError(extractApiError(err, 'Unable to sign in.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (email: string) => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo(email);
      navigate('/home');
    } catch (err) {
      setError(extractApiError(err, 'Demo login unavailable.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout bgVariant="hero">
      <div className="mx-auto max-w-md py-8 sm:py-14">
        <div className="glass-panel-elevated rounded-3xl p-7 sm:p-9">
          <h1 className="font-display text-3xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to access your Movie DNA, watchlist, and curated recommendations.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block space-y-1.5 text-xs text-slate-600">
              <span>Email or Username</span>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="elena@cineverse.ai"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-violet-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-slate-600">
              <span>Password</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-11 text-sm text-slate-900 placeholder-slate-400 focus:border-violet-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 bg-white accent-[#7C3AED]"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="font-medium text-cyan-700 hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-7 border-t border-slate-200 pt-5">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-cyan-700" />
              Quick Preview Profiles
            </p>
            <div className="space-y-2">
              {DEMO_PERSONAS.map((persona) => (
                <button
                  key={persona.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(persona.email)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-violet-400 hover:bg-violet-50/50 cursor-pointer"
                >
                  {persona.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">
            New to CineMaa?{' '}
            <Link to="/register" className="font-semibold text-cyan-700 hover:underline">
              Create your profile
            </Link>
          </p>
        </div>
      </div>
    </AppLayout>
  );
};
