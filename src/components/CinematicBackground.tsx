import React from 'react';
import { GalaxyThemeId, QuantumGalaxyBackground } from './QuantumGalaxyBackground';

interface CinematicBackgroundProps {
  variant?: 'hero' | 'ambient' | 'movie';
  backdropUrl?: string;
  accentColor?: string;
  activeGenre?: string;
  galaxyTheme?: GalaxyThemeId;
  fieldMode?: 'repulsion' | 'attraction' | 'gravity';
}

export const CinematicBackground: React.FC<CinematicBackgroundProps> = ({
  variant = 'ambient',
  backdropUrl,
  accentColor,
  activeGenre,
  galaxyTheme,
  fieldMode = 'repulsion',
}) => {
  return (
    <QuantumGalaxyBackground
      accentColor={accentColor}
      activeGenre={activeGenre}
      theme={galaxyTheme}
      backdropUrl={backdropUrl}
      backdropVariant={variant}
      density={variant === 'hero' ? 'dense' : 'standard'}
      fieldMode={fieldMode}
    />
  );
};
