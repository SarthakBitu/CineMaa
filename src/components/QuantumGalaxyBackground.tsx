import React, { useEffect, useRef } from 'react';

export type GalaxyThemeId =
  | 'deep-nebula'
  | 'electric-cyan'
  | 'crimson-supernova'
  | 'solar-amber'
  | 'emerald-aurora'
  | 'rose-quasar';

export interface GalaxyColorTheme {
  id: GalaxyThemeId;
  label: string;
  primary: string;
  secondary: string;
  accent: string;
  line: string;
  activeLine: string;
}

const WHITE_THEME: GalaxyColorTheme = {
  id: 'deep-nebula',
  label: 'Pure White',
  primary: '#FFFFFF',
  secondary: '#F8FAFC',
  accent: '#7C3AED',
  line: '#E2E8F0',
  activeLine: '#8B5CF6',
};

export const GALAXY_THEMES: Record<GalaxyThemeId, GalaxyColorTheme> = {
  'deep-nebula': WHITE_THEME,
  'electric-cyan': WHITE_THEME,
  'crimson-supernova': WHITE_THEME,
  'solar-amber': WHITE_THEME,
  'emerald-aurora': WHITE_THEME,
  'rose-quasar': WHITE_THEME,
};

export function resolveGalaxyTheme(): GalaxyThemeId {
  return 'deep-nebula';
}

export function useGalaxyPaletteTransition() {
  return {
    resolvedThemeId: 'deep-nebula' as GalaxyThemeId,
  };
}

export interface QuantumGalaxyBackgroundProps {
  accentColor?: string;
  backdropUrl?: string;
  backdropVariant?: 'hero' | 'ambient' | 'movie';
  density?: 'compact' | 'standard' | 'dense';
  fieldMode?: 'repulsion' | 'attraction' | 'gravity';
  proximityThreshold?: number;
  forceStrength?: number;
  theme?: GalaxyThemeId;
  activeGenre?: string;
  cycleThemes?: boolean;
  className?: string;
}

/**
 * Clean white default background with a subtle cursor-reactive highlight sheen
 * behind all CineMaa page content.
 */
export const QuantumGalaxyBackground: React.FC<QuantumGalaxyBackgroundProps> = ({
  backdropUrl,
  backdropVariant = 'ambient',
  className = '',
}) => {
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.35 : 320,
    smoothX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 640,
    smoothY: typeof window !== 'undefined' ? window.innerHeight * 0.35 : 320,
    active: false,
  });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    let rafId = 0;
    const tick = () => {
      const m = mouseRef.current;
      m.smoothX += (m.x - m.smoothX) * 0.14;
      m.smoothY += (m.y - m.smoothY) * 0.14;

      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${m.smoothX - 280}px, ${m.smoothY - 280}px, 0)`;
        cursorGlowRef.current.style.opacity = m.active ? '0.85' : '0.35';
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-galaxy-theme="white"
      style={{
        zIndex: -1,
        background: '#ffffff',
      }}
      className={`pointer-events-none fixed inset-0 overflow-hidden bg-white ${className}`}
    >
      {backdropUrl && (
        <div className="absolute inset-0">
          <img
            src={backdropUrl}
            alt=""
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover transition-opacity duration-700 ${
              backdropVariant === 'movie'
                ? 'scale-105 opacity-[0.06] blur-2xl'
                : 'opacity-[0.045] blur-[4px]'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/90 to-white" />
        </div>
      )}

      {/* Subtle cursor-following soft violet/rose mist on white */}
      <div
        ref={cursorGlowRef}
        className="absolute left-0 top-0 h-[560px] w-[560px] rounded-full transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.065) 0%, rgba(190, 24, 93, 0.03) 42%, transparent 72%)',
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
};
