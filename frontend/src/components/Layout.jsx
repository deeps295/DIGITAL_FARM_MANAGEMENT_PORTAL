import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../utils/api';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/animals', label: 'Livestock', icon: '🐄' },
  { to: '/treatments', label: 'AMU', icon: '💊' },
  { to: '/mrl', label: 'MRL Tests', icon: '🧪' },
  { to: '/alerts', label: 'Alerts', icon: '🔔' },
  { to: '/reports', label: 'Reports', icon: '📊' },
];

export default function Layout() {
  const { user, logout, dark, setDark } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    api.get('/alerts').then(r => setUnread(r.data.filter(a => !a.isRead).length)).catch(() => {});
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} transition-all bg-green-800 dark:bg-gray-800 text-white flex flex-col`}>
        <div className="p-4 font-bold text-lg flex items-center gap-2 border-b border-green-700">
          <span>🌿</span>
          {sidebarOpen && <span>FarmGuard</span>}
        </div>
        <nav className="flex-1 py-4 space-y-1">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-green-700 dark:hover:bg-gray-700 ${isActive ? 'bg-green-600 dark:bg-gray-600 font-semibold' : ''}`
              }
            >
              <span className="text-lg">{icon}</span>
              {sidebarOpen && <span>{label}{label === 'Alerts' && unread > 0 && <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-1.5">{unread}</span>}</span>}
            </NavLink>
          ))}
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-green-700 dark:hover:bg-gray-700 ${isActive ? 'bg-green-600 dark:bg-gray-600 font-semibold' : ''}`
              }
            >
              <span className="text-lg">⚙️</span>
              {sidebarOpen && <span>Admin</span>}
            </NavLink>
          )}
        </nav>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-4 text-xs text-green-300 hover:text-white">
          {sidebarOpen ? '◀ Collapse' : '▶'}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white dark:bg-gray-800 shadow px-6 py-3 flex items-center justify-between">
          <h1 className="text-sm text-gray-500 dark:text-gray-400">Digital Farm Management Portal</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => setDark(!dark)} className="text-xl" title="Toggle dark mode">
              {dark ? '☀️' : '🌙'}
            </button>
            <span className="text-sm font-medium">{user?.name} <span className="text-xs text-gray-400">({user?.role})</span></span>
            <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-red-500 hover:underline">
              Logout
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
