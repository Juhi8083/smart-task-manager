import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiDashboardLine, RiLayoutColumnLine, RiTeamLine, RiLogoutBoxRLine,
  RiMenuLine, RiCloseLine, RiMoonLine, RiSunLine, RiShieldUserLine
} from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getInitials } from '../../utils/helpers';

const NAV_ITEMS = [
  { to: '/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { to: '/kanban', icon: RiLayoutColumnLine, label: 'Kanban Board' },
  { to: '/team', icon: RiTeamLine, label: 'Team' }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`flex h-screen overflow-hidden ${dark ? 'bg-app' : 'bg-app-light'}`}>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : -260 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed lg:relative lg:translate-x-0 z-30 h-full w-64 flex flex-col glass border-r border-white/10"
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-glow">
              <RiLayoutColumnLine className="text-white text-lg" />
            </div>
            <div>
              <h1 className={`font-bold text-sm leading-tight ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}>
                Smart Task
              </h1>
              <p className="text-xs text-brand-400">Manager</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-600/30 text-brand-300 border border-brand-500/30 shadow-glow-sm'
                    : dark ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-gray-800 hover:bg-black/5'
                }`
              }
            >
              <Icon className="text-lg flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-white/10 space-y-3">
          {/* Theme toggle */}
          <button onClick={toggle}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${dark ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-gray-500 hover:bg-black/5 hover:text-gray-800'}`}
          >
            {dark ? <RiSunLine className="text-amber-400 text-lg" /> : <RiMoonLine className="text-brand-500 text-lg" />}
            {dark ? 'Light Mode' : 'Dark Mode'}
          </button>

          {/* User info */}
          <div className={`flex items-center gap-3 px-3 py-2 rounded-xl ${dark ? 'bg-white/5' : 'bg-black/5'}`}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold truncate ${dark ? 'text-white' : 'text-gray-800'}`}>{user?.name}</p>
              <div className="flex items-center gap-1">
                <RiShieldUserLine className={`text-xs ${user?.role === 'admin' ? 'text-amber-400' : 'text-slate-500'}`} />
                <p className={`text-xs capitalize ${user?.role === 'admin' ? 'text-amber-400' : 'text-slate-500'}`}>{user?.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-slate-500 hover:text-rose-400 transition-colors tooltip" data-tip="Logout">
              <RiLogoutBoxRLine />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <div className={`lg:hidden flex items-center justify-between px-4 py-3 glass border-b border-white/10`}>
          <button onClick={() => setSidebarOpen(true)} className={`${dark ? 'text-white' : 'text-gray-800'}`}>
            <RiMenuLine className="text-xl" />
          </button>
          <span className={`font-bold text-sm ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, sans-serif' }}>Smart Task Manager</span>
          <button onClick={toggle} className={dark ? 'text-amber-400' : 'text-brand-500'}>
            {dark ? <RiSunLine /> : <RiMoonLine />}
          </button>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <motion.div
            key="page"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
