import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserCheck, ShieldAlert, HeartHandshake, Wrench, User } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { user, switchRoleQuick, isLoading } = useAuth();

  const roles = [
    { id: 'citizen', label: 'Citizen (Priya)', icon: User, color: 'hover:text-cyan-700 dark:hover:text-cyan-300' },
    { id: 'volunteer', label: 'Volunteer (Rahul)', icon: Wrench, color: 'hover:text-amber-700 dark:hover:text-amber-300' },
    { id: 'donor', label: 'Donor (CleanAir NGO)', icon: HeartHandshake, color: 'hover:text-emerald-700 dark:hover:text-emerald-300' },
    { id: 'admin', label: 'Admin (AURA Team)', icon: ShieldAlert, color: 'hover:text-violet-700 dark:hover:text-violet-300' },
  ] as const;

  return (
    <div className="flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-full p-1 text-xs shadow-sm backdrop-blur">
      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 px-2 tracking-wider flex items-center gap-1 border-r border-slate-200 dark:border-slate-800 hidden sm:flex">
        <UserCheck className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
        Role:
      </span>
      {roles.map(r => {
        const isActive = user?.accountType === r.id;
        const Icon = r.icon;
        return (
          <button
            key={r.id}
            onClick={() => switchRoleQuick(r.id)}
            disabled={isLoading}
            aria-label={`Switch persona to ${r.label}`}
            aria-pressed={isActive}
            className={`btn-streak flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all text-xs font-semibold ${
              isActive
                ? 'bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 text-white shadow-sm'
                : `text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 ${r.color}`
            }`}
            title={`Switch session to ${r.label}`}
          >
            <Icon className="w-3 h-3" />
            <span className="hidden md:inline">{r.label.split(' ')[0]}</span>
          </button>
        );
      })}
    </div>
  );
};
