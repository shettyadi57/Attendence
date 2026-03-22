import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Users, BookOpen, ClipboardCheck, BarChart3, 
  Settings, LogOut, Menu, X, Bell, GraduationCap, ChevronRight,
  FileText, AlertTriangle
} from 'lucide-react';
import { getInitials } from '../../utils/helpers';

const teacherNav = [
  { to: '/teacher/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teacher/students', icon: Users, label: 'Students' },
  { to: '/teacher/subjects', icon: BookOpen, label: 'Subjects' },
  { to: '/teacher/attendance', icon: ClipboardCheck, label: 'Mark Attendance' },
  { to: '/teacher/reports', icon: BarChart3, label: 'Reports' },
  { to: '/teacher/low-attendance', icon: AlertTriangle, label: 'Low Attendance' },
];

const studentNav = [
  { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/attendance', icon: ClipboardCheck, label: 'My Attendance' },
  { to: '/student/calendar', icon: FileText, label: 'Calendar View' },
  { to: '/student/profile', icon: Settings, label: 'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = user?.role === 'teacher' ? teacherNav : studentNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-dark-600/50 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-accent-purple flex items-center justify-center flex-shrink-0 shadow-glow-sm">
          <GraduationCap size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-white text-lg leading-tight">AttendX</div>
            <div className="text-xs text-gray-500">Smart Attendance</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-3' : ''}`}>
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-dark-600/50">
        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl bg-dark-600/50 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-accent-purple flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(user?.name)}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
              <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
            </div>
          )}
          {!collapsed && (
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col h-screen bg-dark-800 border-r border-dark-600/50 fixed left-0 top-0 z-30"
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-dark-600 border border-dark-500 flex items-center justify-center text-gray-400 hover:text-white transition-colors z-10"
        >
          <ChevronRight size={12} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-dark-700 border border-dark-600 flex items-center justify-center text-gray-300"
      >
        <Menu size={18} />
      </button>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 z-40"
            />
            <motion.aside
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ type: 'spring', damping: 25 }}
              className="lg:hidden fixed left-0 top-0 h-full w-60 bg-dark-800 border-r border-dark-600/50 z-50"
            >
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-3 text-gray-400 hover:text-white p-1">
                <X size={18} />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
