import React from 'react';
import {
  LayoutDashboard,
  Code2,
  Briefcase,
  Users,
  UserCircle2,
  LineChart,
  BarChart3,
  RefreshCw,
  FileText,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isMobileMenuOpen, setIsMobileMenuOpen }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sync', label: 'Sync Profiles', icon: RefreshCw },
    { id: 'dsa', label: 'DSA & Coding', icon: Code2 },
    { id: 'applications', label: 'Applications', icon: Briefcase },
    { id: 'interviews', label: 'Interviews', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'ml', label: 'Readiness Score', icon: BarChart3 },
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'profile', label: 'Profile', icon: UserCircle2 }
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    if (setIsMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  const content = (
    <div className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between lg:hidden pb-3 mb-3 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">Menu</span>
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav role="navigation" aria-label="Main Navigation" className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex w-56 flex-shrink-0 bg-white border-r border-slate-200 flex-col">
        {content}
      </aside>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
          />
          <div className="relative z-10 w-64 max-w-[85vw] bg-white border-r border-slate-200 h-full shadow-xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
