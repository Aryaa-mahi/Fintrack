import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Icon } from './Icons';

interface NavbarProps {
  userProfile: UserProfile;
  activeView: string;
  onNavigate: (view: string) => void;
  onSignOut: () => void;
}

export default function Navbar({ userProfile, activeView, onNavigate, onSignOut }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'PieChart' },
    { id: 'transactions', label: 'Ledger', icon: 'Layers' },
    { id: 'reports', label: 'Reports', icon: 'TrendingUp' },
    { id: 'budgets', label: 'Budgets', icon: 'Sliders' },
    { id: 'settings', label: 'Settings', icon: 'Settings' }
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR NAVIGATION */}
      <aside className="hidden md:flex md:w-64 md:h-screen md:flex-col md:border-r md:border-neutral-200 md:bg-white md:fixed md:left-0 md:top-0 md:z-30 select-none">
        
        {/* Logo/Branding Header */}
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => onNavigate('dashboard')}>
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-black shadow-sm">
              $
            </div>
            <span className="text-xl font-bold tracking-tight text-white font-display">WealthSync</span>
          </div>

          {/* Nav list */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition cursor-pointer border ${
                    active
                      ? 'bg-neutral-100/50 text-emerald-400 border-neutral-200'
                      : 'text-neutral-550 border-transparent hover:text-white hover:bg-neutral-100/30'
                  }`}
                >
                  <Icon name={item.icon} size={16} className={active ? 'text-emerald-400' : 'text-neutral-500'} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom section: User Profiler & Stats Meter */}
        <div className="mt-auto p-6 space-y-6">
          {/* Pro Account indicator box */}
          <div className="p-4 bg-gradient-to-br from-neutral-100 to-neutral-200/50 rounded-xl border border-neutral-200">
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1">PRO ACCOUNT</p>
            <p className="text-xs font-semibold text-neutral-700">Monthly Limit Capacity</p>
            <div className="w-full bg-neutral-200 h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-emerald-500 h-full w-[65%]" />
            </div>
            <div className="flex justify-between items-center text-[9px] text-neutral-450 mt-1 opacity-80">
              <span>65% Allocated</span>
              <span>USD $15,000 max</span>
            </div>
          </div>

          {/* User profile & Sign Out */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-250">
            <div className="flex items-center space-x-2.5 min-w-0">
              <img 
                src={userProfile.avatarUrl} 
                alt="Display Face" 
                className="h-8.5 w-8.5 rounded-full bg-neutral-100 p-0.5 border border-neutral-200 shrink-0 select-none"
                referrerPolicy="no-referrer"
              />
              <div className="text-left leading-none truncate pr-1">
                <span className="text-xs font-bold text-neutral-800 truncate block">{userProfile.fullName}</span>
                <span className="text-[9px] text-neutral-400 truncate block mt-0.5">{userProfile.email}</span>
              </div>
            </div>

            <button
              id="btn-signout-desktop"
              title="Sign Out"
              onClick={onSignOut}
              className="p-1.5 rounded-lg hover:bg-neutral-105 text-neutral-400 hover:text-rose-600 hover:bg-rose-50/10 hover:border-rose-200 transition border border-transparent cursor-pointer"
            >
              <Icon name="LogOut" size={14} />
            </button>
          </div>
        </div>

      </aside>

      {/* MOBILE HEADER TOP NAV */}
      <nav className="md:hidden bg-white border-b border-neutral-200 sticky top-0 z-40 select-none">
        <div className="px-4 sm:px-6">
          <div className="flex h-16 justify-between items-center">
            
            {/* Logo and Title */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Icon name="TrendingUp" size={18} />
              </div>
              <span className="font-sans font-extrabold text-neutral-800 text-lg tracking-tight font-display">WealthSync</span>
            </div>

            {/* Hamburger trigger */}
            <button
              id="btn-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-white transition"
            >
              {mobileMenuOpen ? (
                <Icon name="Mail" size={18} className="rotate-45 text-emerald-400" />
              ) : (
                <Icon name="Calendar" size={18} />
              )}
            </button>

          </div>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="border-t border-neutral-200 bg-white px-4 pt-2 pb-4 space-y-2 animate-fadeIn shadow-lg">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-mob-item-${item.id}`}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                      active 
                        ? 'bg-neutral-100 text-emerald-400' 
                        : 'text-neutral-600 hover:bg-neutral-100/50'
                    }`}
                  >
                    <Icon name={item.icon} size={15} className={active ? 'text-emerald-400' : 'text-neutral-450'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Profile footer inside mobile drawer */}
            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <img 
                  src={userProfile.avatarUrl} 
                  alt="Display Face" 
                  className="h-8.5 w-8.5 rounded-full bg-neutral-100 p-0.5 border"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left text-xs leading-none">
                  <span className="font-bold text-neutral-800 block">{userProfile.fullName}</span>
                  <span className="text-[10px] text-neutral-400 block">{userProfile.email}</span>
                </div>
              </div>
              
              <button
                id="btn-signout-mobile"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50/10 text-rose-400 text-xs font-semibold cursor-pointer"
              >
                <Icon name="LogOut" size={13} />
                <span>Log out</span>
              </button>
            </div>

          </div>
        )}
      </nav>
    </>
  );
}
