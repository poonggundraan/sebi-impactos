import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  Library,
  ListChecks,
  Building2,
  Zap,
  Network,
  Bot,
  FileText,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Scale,
  FileCog,
  Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/mission-control', icon: Rocket, label: 'Mission Control' },
  { to: '/upload', icon: Upload, label: 'Upload Regulation' },
  { to: '/regulations', icon: Library, label: 'Regulation Library' },
  { to: '/compliance', icon: ListChecks, label: 'Compliance Workflow' },
  { to: '/digital-twin', icon: Building2, label: 'Digital Twin' },
  { to: '/knowledge-graph', icon: Network, label: 'Knowledge Graph' },
  { to: '/assistant', icon: Bot, label: 'AI Assistant' },
  { to: '/reports', icon: FileText, label: 'Reports' },
];

const bottomItems = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen z-30 flex flex-col transition-all duration-300 ease-in-out',
        'bg-white/90 dark:bg-surface-900/90 backdrop-blur-xl border-r border-surface-200/50 dark:border-surface-700/50',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Logo Section */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-surface-200/50 dark:border-surface-700/50">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-600/25">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-base font-bold text-surface-900 dark:text-white tracking-tight">
              SEBI ImpactOS
            </h1>
            <p className="text-[11px] text-surface-500 dark:text-surface-400 font-medium">
              Regulatory AI
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                isActive ? 'sidebar-link-active' : 'sidebar-link',
                collapsed && 'justify-center px-0'
              )
            }
          >
            <item.icon className={cn('w-5 h-5 flex-shrink-0', collapsed && 'mx-auto')} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div className="mx-4 border-t border-surface-200/50 dark:border-surface-700/50" />

      {/* Bottom Section */}
      <div className="px-3 py-4 space-y-1">
        {bottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                isActive ? 'sidebar-link-active' : 'sidebar-link',
                collapsed && 'justify-center px-0'
              )
            }
          >
            <item.icon className={cn('w-5 h-5 flex-shrink-0', collapsed && 'mx-auto')} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {/* Collapse Toggle */}
        <button
          onClick={onToggle}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl w-full',
            'text-surface-400 hover:text-surface-600 dark:hover:text-surface-300',
            'hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200',
            collapsed && 'justify-center px-0'
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
