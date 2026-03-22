import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, X, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../utils/helpers';
import api from '../../utils/api';

export default function Header() {
  const { user, refreshUser } = useAuth();
  const [showNotif, setShowNotif] = useState(false);
  const notifications = user?.notifications || [];
  const unread = notifications.filter(n => !n.isRead).length;

  const markRead = async (id) => {
    try {
      await api.put(`/auth/notifications/${id}/read`);
      await refreshUser();
    } catch {}
  };

  const markAllRead = async () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n._id);
    for (const id of unreadIds) {
      await api.put(`/auth/notifications/${id}/read`).catch(() => {});
    }
    await refreshUser();
  };

  return (
    <header className="h-16 bg-dark-800/80 backdrop-blur border-b border-dark-600/50 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <div className="relative w-full hidden md:flex">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Quick search..."
            className="w-full bg-dark-700/60 border border-dark-500/50 rounded-xl pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-brand/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative w-9 h-9 rounded-xl bg-dark-700 hover:bg-dark-600 border border-dark-600 flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            <Bell size={16} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotif && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-80 glass-card overflow-hidden z-50"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-dark-600/50">
                  <span className="font-semibold text-white text-sm">Notifications</span>
                  <div className="flex items-center gap-2">
                    {unread > 0 && (
                      <button onClick={markAllRead} className="text-xs text-brand hover:text-brand-light transition-colors">
                        Mark all read
                      </button>
                    )}
                    <button onClick={() => setShowNotif(false)} className="text-gray-500 hover:text-white">
                      <X size={14} />
                    </button>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-gray-500 text-sm">No notifications</div>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <div key={n._id} className={`px-4 py-3 border-b border-dark-600/30 hover:bg-dark-600/30 transition-colors ${!n.isRead ? 'bg-dark-600/20' : ''}`}>
                        <div className="flex items-start gap-2">
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.type === 'warning' ? 'bg-accent-yellow' : n.type === 'success' ? 'bg-accent-green' : 'bg-brand'}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-300 leading-relaxed">{n.message}</p>
                            <p className="text-[10px] text-gray-600 mt-1">{timeAgo(n.createdAt)}</p>
                          </div>
                          {!n.isRead && (
                            <button onClick={() => markRead(n._id)} className="text-gray-600 hover:text-brand transition-colors flex-shrink-0">
                              <Check size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Role badge */}
        <span className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${user?.role === 'teacher' ? 'bg-accent-purple/10 text-accent-purple border border-accent-purple/20' : 'bg-brand/10 text-brand border border-brand/20'}`}>
          {user?.role === 'teacher' ? '👨‍🏫 Teacher' : '👨‍🎓 Student'}
        </span>
      </div>
    </header>
  );
}
