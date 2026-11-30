import React from 'react';
import { motion } from 'framer-motion';

interface TasteBarItem {
  label: string;
  percentage: number;
  sublabel?: string;
}

interface TasteChartProps {
  title: string;
  items: TasteBarItem[];
  accent?: 'violet' | 'cyan';
}

export const TasteChart: React.FC<TasteChartProps> = ({
  title,
  items,
  accent = 'violet',
}) => {
  const barGradient =
    accent === 'cyan'
      ? 'from-[#22D3EE] to-[#8B5CF6]'
      : 'from-[#8B5CF6] to-[#22D3EE]';

  return (
    <div className="glass-panel rounded-2xl p-6">
      <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
      <div className="mt-5 space-y-4">
        {items.map((item, idx) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-800">{item.label}</span>
              <span className="font-mono-tabular text-xs font-semibold text-cyan-700">
                {item.percentage}%
                {item.sublabel ? ` · ${item.sublabel}` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, item.percentage)}%` }}
                transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full bg-gradient-to-r ${barGradient}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
