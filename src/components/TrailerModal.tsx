import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, X } from 'lucide-react';
import { Movie } from '../types/cinema';

interface TrailerModalProps {
  movie: Movie | null;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({ movie, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (movie) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [movie, onClose]);

  return (
    <AnimatePresence>
      {movie && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated relative w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {movie.title} — Official Preview
                </h3>
                <p className="text-xs text-slate-500">
                  Directed by {movie.director} · {movie.releaseYear} · {movie.runtime}m
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close trailer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-[#050509]">
              {movie.trailerYoutubeId ? (
                <iframe
                  title={`${movie.title} Trailer`}
                  src={`https://www.youtube-nocookie.com/embed/${movie.trailerYoutubeId}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                  <Film className="mb-3 h-10 w-10 text-[#8B5CF6]" />
                  <p className="font-display text-lg font-medium text-white">{movie.title}</p>
                  <p className="mt-2 max-w-md text-sm text-[#94A3B8]">{movie.overview}</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
