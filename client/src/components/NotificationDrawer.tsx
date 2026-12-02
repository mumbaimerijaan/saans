import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import { X, Bell, CheckCheck, Clock } from 'lucide-react';

export const NotificationDrawer: React.FC = () => {
  const { notifications, isOpen, setIsOpen, markAsRead, markAllAsRead } = useNotifications();

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white/95 dark:bg-[#0f1722]/95 backdrop-blur-xl border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-cyan-50/70 to-emerald-50/70 dark:from-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 id="drawer-title" className="font-bold text-slate-900 dark:text-slate-100 font-display">Notifications</h3>
            {notifications.filter(n => !n.is_read).length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-100 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/30">
                {notifications.filter(n => !n.is_read).length} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="btn-streak text-xs text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 flex items-center gap-1 transition-colors px-2.5 py-1 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800"
                title="Mark all as read"
                aria-label="Mark all notifications as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="btn-streak p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close notifications panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Bell className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No notifications right now.</p>
              <p className="text-xs text-slate-500 mt-1">Status updates on requests and equipment will appear here.</p>
            </div>
          ) : (
            notifications.map(notif => (
              <div
                key={notif.id}
                onClick={() => !notif.is_read && markAsRead(notif.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  notif.is_read
                    ? 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    : 'bg-gradient-to-br from-cyan-50/70 to-white dark:from-cyan-950/30 dark:to-slate-900 border-cyan-300 dark:border-cyan-500/40 text-slate-900 dark:text-slate-100 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className={`text-sm font-bold ${notif.is_read ? 'text-slate-700 dark:text-slate-300' : 'text-cyan-800 dark:text-cyan-300'}`}>
                    {notif.title}
                  </h4>
                  {!notif.is_read && (
                    <span className="w-2 h-2 rounded-full bg-cyan-500 flex-shrink-0 mt-1 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
                  )}
                </div>
                <p className="text-xs mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{notif.message}</p>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-[10px] uppercase font-mono tracking-wider opacity-75">
                    {notif.event_type.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
