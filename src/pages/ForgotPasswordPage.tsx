import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { api, extractApiError } from '../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.previewResetToken) {
        setToken(res.data.previewResetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(extractApiError(err, 'Could not initiate password reset.'));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api.post('/auth/reset-password', { email, token, newPassword });
      setMessage(res.data.message);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(extractApiError(err, 'Unable to reset password.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout bgVariant="hero">
      <div className="mx-auto max-w-md py-10 sm:py-16">
        <div className="glass-panel-elevated rounded-3xl p-7 sm:p-9">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {step === 'request' ? 'Reset Your Password' : 'Enter New Password'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {step === 'request'
              ? 'Enter your account email to generate a secure password reset token.'
              : 'Verify your reset token and choose a new password.'}
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {error}
            </div>
          )}
          {message && (
            <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-xs text-cyan-800">
              {message}
            </div>
          )}

          {step === 'request' ? (
            <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
              <label className="block space-y-1.5 text-xs text-slate-600">
                <span>Registered Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@cineverse.ai"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-violet-600 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                {busy ? 'Generating Token...' : 'Send Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirmReset} className="mt-6 space-y-4">
              <label className="block space-y-1.5 text-xs text-slate-600">
                <span>Verification Token</span>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-mono-tabular text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-slate-600">
                <span>New Password (min 8 characters)</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
              >
                {busy ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-600">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-cyan-700 hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </AppLayout>
  );
};
