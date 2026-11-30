import React from 'react';
import { motion } from 'framer-motion';

interface GenreCardProps {
  name: string;
  count: number;
  selected?: boolean;
  accentColor: string;
  onClick: () => void;
}

export const GenreCard: React.FC<GenreCardProps> = ({
  name,
  count,
  selected = false,
  accentColor,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl border p-5 text-left transition-all cursor-pointer ${
        selected
          ? 'border-violet-500 bg-violet-50 shadow-sm'
          : 'border-slate-200 bg-white shadow-xs hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ background: accentColor }}
      />
      <p className="font-display text-base font-semibold text-slate-900">{name}</p>
      <p className="mt-1 font-mono-tabular text-xs text-slate-500">
        {count} curated film{count === 1 ? '' : 's'}
      </p>
    </motion.button>
  );
};
