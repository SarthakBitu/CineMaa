import React, { useState } from 'react';
import { Film } from 'lucide-react';

interface CinemaPosterArtworkProps {
  src: string;
  title: string;
  director?: string;
  year?: number;
  accentColor?: string;
  className?: string;
  priority?: boolean;
}

export const CinemaPosterArtwork: React.FC<CinemaPosterArtworkProps> = ({
  src,
  title,
  director,
  year,
  accentColor = '#8B5CF6',
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-[#0B0B14] p-4 ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 20%, ${accentColor}38, transparent 60%), linear-gradient(180deg, #0B0B14 0%, #050509 100%)`,
        }}
      >
        <div className="flex items-center justify-between text-xs text-[#94A3B8]">
          <Film className="h-4 w-4 text-[#8B5CF6]" />
          {year && <span className="font-mono-tabular">{year}</span>}
        </div>
        <div>
          <p className="font-display text-base font-semibold leading-tight text-white line-clamp-3">
            {title}
          </p>
          {director && (
            <p className="mt-1 text-xs text-[#94A3B8] truncate">{director}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
