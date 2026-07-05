import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Sun, Moon, LogOut, User, ChevronDown, RefreshCw } from 'lucide-react';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/upload': 'Upload Regulation',
  '/regulations': 'Regulation Library',
  '/compliance': 'Compliance Workflow',
  '/digital-twin': 'Digital Twin',
  '/simulator': 'Impact Simulator',
  '/knowledge-graph': 'Knowledge Graph',
  '/assistant': 'AI Assistant',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggle: toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [syncing, setSyncing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const pageTitle = pageTitles[location.pathname] || 'SEBI ImpactOS';

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await api.notifications.list();
      setNotifications(Array.isArray(data) ? data : (data.items || []));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (showNotif) {
      loadNotifications();
    }
  }, [showNotif]);

  const handleSyncSebi = async () => {
    setSyncing(true);
    try {
      await api.notifications.syncSebi();
      await loadNotifications();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Could navigate to a search results page
      console.log('Search:', searchQuery);
    }
  };

  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-b border-surface-200/50 dark:border-surface-700/50">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Page Title */}
        <h2 className="text-lg font-semibold text-surface-900 dark:text-white">
          {pageTitle}
        </h2>

        {/* Center: Search */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center max-w-md flex-1 mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search regulations, tasks, companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10 py-2 text-sm"
            />
          </div>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setShowNotif(!showNotif)}
              className="relative p-2 rounded-xl text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-surface-900" />
              )}
            </button>
            {showNotif && (
              <div className="absolute right-0 top-full mt-2 w-80 glass-card animate-scale-in overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-surface-200/50 dark:border-surface-700/50 flex justify-between items-center bg-surface-50/50 dark:bg-surface-800/50">
                  <span className="font-semibold text-surface-900 dark:text-white">Notifications</span>
                  <button 
                    onClick={handleSyncSebi}
                    disabled={syncing}
                    className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded"
                  >
                    <RefreshCw className={cn("w-3 h-3", syncing && "animate-spin")} />
                    {syncing ? 'Syncing...' : 'Sync SEBI'}
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-surface-500">No notifications found.</div>
                  ) : (
                    notifications.map((notif: any) => (
                      <a 
                        key={notif.id}
                        href={notif.link || '#'}
                        target={notif.link ? "_blank" : "_self"}
                        className={cn(
                          "block px-4 py-3 border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors",
                          !notif.is_read && "bg-primary-50/30 dark:bg-primary-900/10"
                        )}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">{notif.notification_type === 'sebi_update' ? 'SEBI Alert' : 'System'}</span>
                          <span className="text-[10px] text-surface-400">{new Date(notif.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm font-medium text-surface-900 dark:text-white mb-1 line-clamp-1">{notif.title}</p>
                        <p className="text-xs text-surface-500 dark:text-surface-400 line-clamp-2">{notif.message}</p>
                      </a>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-semibold">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="hidden lg:block text-sm font-medium text-surface-700 dark:text-surface-300">
                {user?.full_name || 'User'}
              </span>
              <ChevronDown className="w-4 h-4 text-surface-400" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-2 w-56 glass-card p-2 animate-scale-in">
                <div className="px-3 py-2 border-b border-surface-200/50 dark:border-surface-700/50 mb-1">
                  <p className="text-sm font-semibold text-surface-900 dark:text-white">
                    {user?.full_name || 'User'}
                  </p>
                  <p className="text-xs text-surface-500 dark:text-surface-400">
                    {user?.role || 'Compliance Officer'}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
