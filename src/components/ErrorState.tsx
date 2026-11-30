import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  actionLink?: { to: string; label: string };
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load cinematic data',
  message = 'A network or server error interrupted this request. Please try again.',
  onRetry,
  actionLink,
}) => {
  return (
    <div className="glass-panel mx-auto my-12 flex max-w-lg flex-col items-center rounded-2xl p-8 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="font-display text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        )}
        {actionLink && (
          <Link
            to={actionLink.to}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            {actionLink.label}
          </Link>
        )}
      </div>
    </div>
  );
};
