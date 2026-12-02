import React from 'react';

interface AqiBadgeProps {
  aqi: number | null;
  category?: string;
  size?: 'sm' | 'md' | 'lg';
  showCategory?: boolean;
}

export const AqiBadge: React.FC<AqiBadgeProps> = ({ aqi, category, size = 'md', showCategory = true }) => {
  if (aqi === null || aqi === undefined) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700">
        <span className="w-2 h-2 rounded-full bg-slate-400"></span>
        AQI N/A
      </span>
    );
  }

  // CPCB Official Breakpoint colors with accessible contrast in light & dark mode
  let bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40';
  let dotClass = 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]';
  let catText = category || 'Good';

  if (aqi <= 50) {
    bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40';
    dotClass = 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]';
    catText = 'Good';
  } else if (aqi <= 100) {
    bgClass = 'bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-500/40';
    dotClass = 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.75)]';
    catText = 'Satisfactory';
  } else if (aqi <= 200) {
    bgClass = 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-500/40';
    dotClass = 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.75)]';
    catText = 'Moderate';
  } else if (aqi <= 300) {
    bgClass = 'bg-orange-50 text-orange-900 border-orange-300 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-500/40';
    dotClass = 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.75)]';
    catText = 'Poor';
  } else if (aqi <= 400) {
    bgClass = 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-red-950/90 dark:text-red-200 dark:border-red-500/50';
    dotClass = 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.85)]';
    catText = 'Very Poor';
  } else {
    bgClass = 'bg-violet-50 text-violet-900 border-violet-300 dark:bg-purple-950/90 dark:text-purple-200 dark:border-purple-500/50';
    dotClass = 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.85)]';
    catText = 'Severe';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-semibold',
    md: 'text-sm px-3 py-1 font-bold',
    lg: 'text-base px-4 py-2 font-black tracking-wide'
  };

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border ${bgClass} ${sizeClasses[size]} transition-all shadow-sm`}>
      <span className={`w-2.5 h-2.5 rounded-full ${dotClass} animate-pulse-subtle`} aria-hidden="true"></span>
      <span>{aqi}</span>
      {showCategory && <span className="text-xs font-semibold uppercase tracking-wider opacity-90 border-l border-current/25 pl-1.5">{catText}</span>}
    </span>
  );
};
