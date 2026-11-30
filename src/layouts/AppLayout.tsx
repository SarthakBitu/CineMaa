import React from 'react';
import { motion } from 'framer-motion';
import { Footer } from '../components/Footer';
import { MobileNavbar } from '../components/MobileNavbar';
import { Navbar } from '../components/Navbar';
import { GalaxyThemeId, QuantumGalaxyBackground } from '../components/QuantumGalaxyBackground';

interface AppLayoutProps {
  children: React.ReactNode;
  bgVariant?: 'hero' | 'ambient' | 'movie';
  backdropUrl?: string;
  accentColor?: string;
  activeGenre?: string;
  galaxyTheme?: GalaxyThemeId;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  bgVariant = 'ambient',
  backdropUrl,
  accentColor,
  activeGenre,
  galaxyTheme,
}) => {
  return (
    <div className="relative flex min-h-screen flex-col text-slate-900">
      <QuantumGalaxyBackground
        backdropVariant={bgVariant}
        backdropUrl={backdropUrl}
        accentColor={accentColor}
        activeGenre={activeGenre}
        theme={galaxyTheme}
        density={bgVariant === 'hero' ? 'dense' : 'standard'}
      />
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-12 sm:px-6 lg:px-10"
      >
        {children}
      </motion.main>
      <Footer />
      <MobileNavbar />
    </div>
  );
};
