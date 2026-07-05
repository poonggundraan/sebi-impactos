import { useState } from 'react';
import { User, Bell, Shield, Key, Check, Moon, Sun, Monitor, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { theme, setTheme, isDark } = useThemeStore();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'profile', name: 'Profile Information', icon: User },
    { id: 'preferences', name: 'Preferences', icon: Monitor },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security & API', icon: Shield },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-surface-900 dark:text-white">Settings</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-2">
          Manage your account settings, preferences, and API integrations.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 flex flex-col gap-1 shrink-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all w-full text-left",
                activeTab === tab.id
                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400"
                  : "text-surface-600 hover:bg-surface-100 hover:text-surface-900 dark:text-surface-400 dark:hover:bg-surface-800 dark:hover:text-white"
              )}
            >
              <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-primary-600 dark:text-primary-400" : "text-surface-400")} />
              {tab.name}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 w-full glass-card overflow-hidden min-h-[500px]">
          {activeTab === 'profile' && (
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="border-b border-surface-200 dark:border-surface-800 pb-6 mb-6">
                <h2 className="text-lg font-bold text-surface-900 dark:text-white">Profile Information</h2>
                <p className="text-sm text-surface-500">Update your personal and organizational details.</p>
              </div>

              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-3xl font-bold border-4 border-white dark:border-surface-900 shadow-sm">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <button type="button" className="btn-secondary text-sm px-4 py-2">Change Avatar</button>
                  <p className="text-xs text-surface-400 mt-2">JPG, GIF or PNG. Max size of 800K</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-700 dark:text-surface-300">Full Name</label>
                  <input type="text" className="input-field" defaultValue={user?.full_name || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-700 dark:text-surface-300">Email Address</label>
                  <input type="email" className="input-field bg-surface-50 dark:bg-surface-900 text-surface-500 cursor-not-allowed" disabled defaultValue={user?.email || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-700 dark:text-surface-300">Organization</label>
                  <input type="text" className="input-field" defaultValue={user?.organization || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-700 dark:text-surface-300">Role</label>
                  <input type="text" className="input-field bg-surface-50 dark:bg-surface-900 text-surface-500 cursor-not-allowed capitalize" disabled defaultValue={user?.role || ''} />
                </div>
              </div>

              <div className="pt-6 border-t border-surface-200 dark:border-surface-800 flex justify-end">
                <button type="submit" className="btn-primary flex items-center gap-2">
                  {saved ? <><Check className="w-4 h-4"/> Saved</> : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'preferences' && (
            <div className="p-8 space-y-8">
              <div className="border-b border-surface-200 dark:border-surface-800 pb-6">
                <h2 className="text-lg font-bold text-surface-900 dark:text-white">Appearance & Preferences</h2>
                <p className="text-sm text-surface-500">Customize how SEBI ImpactOS looks and behaves.</p>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-surface-900 dark:text-white">Theme</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'light', icon: Sun, label: 'Light' },
                    { id: 'dark', icon: Moon, label: 'Dark' },
                    { id: 'system', icon: Monitor, label: 'System' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id as 'light'|'dark'|'system')}
                      className={cn(
                        "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all",
                        theme === t.id 
                          ? "border-primary-500 bg-primary-50/50 dark:bg-primary-900/10 text-primary-700 dark:text-primary-400" 
                          : "border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600 text-surface-600 dark:text-surface-400 bg-white dark:bg-surface-800"
                      )}
                    >
                      <t.icon className="w-6 h-6" />
                      <span className="text-sm font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="p-8 space-y-8">
              <div className="border-b border-surface-200 dark:border-surface-800 pb-6">
                <h2 className="text-lg font-bold text-surface-900 dark:text-white">Security & API integrations</h2>
                <p className="text-sm text-surface-500">Manage API keys and security settings.</p>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-primary-500" /> API Keys
                </h3>
                
                <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-medium text-surface-900 dark:text-white">Gemini Pro API Key</p>
                      <p className="text-xs text-surface-500">Used for regulatory parsing, simulation, and AI chat.</p>
                    </div>
                    <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Configured
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <input 
                      type="password" 
                      className="input-field font-mono text-sm" 
                      value="********************************"
                      readOnly
                    />
                    <button className="btn-secondary whitespace-nowrap">Rotate Key</button>
                  </div>
                  
                  <div className="mt-3 flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>The system uses a fallback heuristic engine if the API key is invalid or rate limited, ensuring continuous operation.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="p-8 space-y-8">
               <div className="border-b border-surface-200 dark:border-surface-800 pb-6">
                <h2 className="text-lg font-bold text-surface-900 dark:text-white">Notification Preferences</h2>
                <p className="text-sm text-surface-500">Choose what you want to be notified about.</p>
              </div>
              <div className="space-y-6">
                {[
                  { title: 'New Regulations', desc: 'When a new SEBI circular is added to the system', checked: true },
                  { title: 'Task Assignments', desc: 'When a compliance task is assigned to you', checked: true },
                  { title: 'Upcoming Deadlines', desc: 'Alert 7 days before a compliance deadline', checked: true },
                  { title: 'System Updates', desc: 'News about SEBI ImpactOS updates and features', checked: false }
                ].map((item, i) => (
                  <div key={i} className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-surface-900 dark:text-white">{item.title}</p>
                      <p className="text-sm text-surface-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={item.checked} />
                      <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none rounded-full peer dark:bg-surface-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
