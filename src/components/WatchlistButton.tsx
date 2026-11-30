import React, { useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface WatchlistButtonProps {
  movieId: string;
  compact?: boolean;
  onDark?: boolean;
  className?: string;
}

export const WatchlistButton: React.FC<WatchlistButtonProps> = ({
  movieId,
  compact = false,
  onDark = false,
  className = '',
}) => {
  const { user, watchlist, toggleWatchlist } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const entry = watchlist.find((w) => w.movieId === movieId);
  const inWatchlist = Boolean(entry);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      await toggleWatchlist(movieId, 'want');
    } finally {
      setBusy(false);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        title={inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
          inWatchlist
            ? 'border-[#22D3EE]/60 bg-[#22D3EE]/20 text-[#22D3EE]'
            : 'border-white/15 bg-black/50 text-white hover:bg-white/15'
        } ${className}`}
      >
        {inWatchlist ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        onDark
          ? inWatchlist
            ? 'border-[#22D3EE]/60 bg-[#22D3EE]/20 text-[#22D3EE]'
            : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
          : inWatchlist
            ? 'border-cyan-600/40 bg-cyan-50 text-cyan-800'
            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
      } ${className}`}
    >
      {inWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
    </button>
  );
};
