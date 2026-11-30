import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface RatingComponentProps {
  movieId: string;
  currentScore?: number | null;
  onRated?: (score: number) => void;
}

export const RatingComponent: React.FC<RatingComponentProps> = ({
  movieId,
  currentScore = null,
  onRated,
}) => {
  const { user, ratings, rateMovie } = useAuth();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const savedScore =
    currentScore ?? ratings.find((r) => r.movieId === movieId)?.score ?? null;

  const activeValue = hovered ?? savedScore ?? 0;

  const handleSelect = async (score: number) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      await rateMovie(movieId, score);
      onRated?.(score);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>Rate this film (1–10)</span>
        <span className="font-mono-tabular text-sm font-semibold text-slate-900">
          {savedScore ? `${savedScore}/10` : 'Unrated'}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
          const filled = num <= activeValue;
          return (
            <button
              key={num}
              type="button"
              disabled={saving}
              onMouseEnter={() => setHovered(num)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handleSelect(num)}
              aria-label={`Rate ${num} out of 10`}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-mono-tabular transition-colors cursor-pointer ${
                filled
                  ? 'border-violet-400 bg-violet-100 text-violet-900 font-semibold'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {num <= 5 ? (
                <Star className={`h-3.5 w-3.5 ${filled ? 'fill-violet-600 text-violet-600' : ''}`} />
              ) : (
                num
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
