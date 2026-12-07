import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Flame, Menu, X, LogOut } from 'lucide-react';

export default function Navbar({ onNavigate, isMobileMenuOpen, setIsMobileMenuOpen }) {
  const { user, logout } = useAuth();

  return (
    <header
      role="banner"
      className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-slate-200"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle mobile navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="text-sm sm:text-base font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
            Placement Preparation Tracker
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          title="Daily problem solving streak"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold"
        >
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <span>0d Streak</span>
        </div>

        <div
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-2 pl-3 border-l border-slate-200 cursor-pointer group"
          title="View Student Profile"
        >
          <div className="text-right hidden sm:block">
            <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
              {user?.full_name || 'Student'}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              {user?.roll_number || ''}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>

        <button
          onClick={logout}
          title="Sign Out"
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
