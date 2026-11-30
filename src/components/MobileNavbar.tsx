import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bookmark, Compass, Home, Search, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MobileNavbar: React.FC = () => {
  const { user } = useAuth();

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-1 py-2 px-2 text-[11px] font-medium transition-colors ${
      isActive ? 'text-violet-700' : 'text-slate-500 hover:text-slate-900'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-xl lg:hidden"
    >
      <div className="grid h-14 grid-cols-5 items-center">
        <NavLink to="/home" className={itemClass}>
          <Home className="h-4 w-4" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/recommendations" className={itemClass}>
          <Compass className="h-4 w-4" />
          <span>Discover</span>
        </NavLink>
        <NavLink to="/discover" className={itemClass}>
          <Search className="h-4 w-4" />
          <span>Search</span>
        </NavLink>
        <NavLink to="/watchlist" className={itemClass}>
          <Bookmark className="h-4 w-4" />
          <span>Watchlist</span>
        </NavLink>
        <NavLink to={user ? '/profile' : '/login'} className={itemClass}>
          <User className="h-4 w-4" />
          <span>{user ? 'Profile' : 'Sign In'}</span>
        </NavLink>
      </div>
    </nav>
  );
};
