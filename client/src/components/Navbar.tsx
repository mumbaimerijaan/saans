import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { RoleSwitcher } from './RoleSwitcher';
import {
  Sparkles,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Activity,
  HeartHandshake,
  Package,
  Box,
  Building2,
  AlertTriangle,
  Bot,
  LayoutDashboard,
  Server,
  LogOut
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { unreadCount, setIsOpen } = useNotifications();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { path: '/air-quality', label: 'Air Quality', icon: Activity },
    { path: '/get-help', label: 'Get Help', icon: HeartHandshake },
    { path: '/equipment', label: 'Equipment', icon: Package },
    { path: '/diy-lab', label: '3D CADR Lab', icon: Box },
    { path: '/facilities', label: 'Sanctuaries', icon: Building2 },
    { path: '/community-reports', label: 'Reports', icon: AlertTriangle },
    { path: '/ai-assistant', label: 'AURA AI', icon: Bot, highlight: true },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/system-status', label: 'Status', icon: Server },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#070b10]/90 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-emerald-400 to-violet-500 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white font-display">AURA</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30">
                  Grid
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium -mt-1 hidden sm:block tracking-wide">
                Urban Air Resilience
              </p>
            </div>
          </Link>

          {/* Role Switcher Pill */}
          <div className="hidden lg:flex items-center">
            <RoleSwitcher />
          </div>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary" className="hidden xl:flex items-center gap-1 text-xs font-semibold">
            {navLinks.map(link => {
              const active = isActive(link.path);
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`btn-streak flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-50 to-emerald-50 dark:from-cyan-950/60 dark:to-emerald-950/60 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40 shadow-sm'
                      : link.highlight
                      ? 'bg-gradient-to-r from-violet-50 to-cyan-50 dark:from-violet-950/40 dark:to-cyan-950/40 text-violet-800 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-cyan-600 dark:text-cyan-400' : link.highlight ? 'text-violet-600 dark:text-violet-400' : ''}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Controls: Notifications, Theme, User */}
          <div className="flex items-center gap-2">
            
            {/* Notification Bell */}
            <button
              onClick={() => setIsOpen(true)}
              aria-label={`View in-app notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              className="btn-streak relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
              title="View in-app notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-cyan-500 text-white text-[10px] font-black flex items-center justify-center animate-pulse" aria-hidden="true">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Light / Dark Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="btn-streak p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800 hidden sm:block"
              title="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
            </button>

            {/* User Profile / Status */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <Link
                  to="/dashboard"
                  aria-label={`User dashboard: ${user.fullName || (user as any).full_name || 'User'}`}
                  className="btn-streak flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-400"
                  title="Go to dashboard"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 text-white flex items-center justify-center text-xs font-bold uppercase">
                    {(user.fullName || (user as any).full_name || user.email || 'U').charAt(0)}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 hidden md:inline truncate max-w-[100px]">
                    {(user.fullName || (user as any).full_name || user.email || 'User').split(' ')[0]}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  aria-label="Sign out of AURA"
                  className="btn-streak p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 hidden sm:block"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="btn-streak px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 text-white text-xs font-bold shadow-md shadow-cyan-500/20"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="btn-streak p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 xl:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white/95 dark:bg-[#0f1722]/95 border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-3 backdrop-blur-lg">
          <div className="py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <RoleSwitcher />
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map(link => {
              const active = isActive(link.path);
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold ${
                    active
                      ? 'bg-cyan-50 dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-700'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
