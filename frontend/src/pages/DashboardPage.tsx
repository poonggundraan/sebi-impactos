import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Building2, ListChecks, AlertTriangle, ArrowUpRight, ArrowDownRight,
  Bell, Zap, Activity, Clock, TrendingUp
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate, getStatusColor, cn } from '@/lib/utils';
import type { DashboardStats, ChartData } from '@/types';

/* ──────────────────────── Animations ──────────────────────── */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

/* ──────────────────────── Helpers ──────────────────────── */
function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded-xl ${className}`} />;
}

function TrendChip({ value, inverse = false }: { value: number, inverse?: boolean }) {
  const isPositive = value >= 0;
  const isGood = inverse ? !isPositive : isPositive;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md",
        isGood 
          ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20" 
          : "bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-500/20"
      )}
    >
      {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
      {Math.abs(value)}%
    </span>
  );
}

/* ──────────────────────── Main Page ──────────────────────── */
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const [statsRes, chartsRes] = await Promise.all([
          api.dashboard.getStats(),
          api.dashboard.getCharts(),
        ]);
        if (!cancelled) {
          setStats(statsRes);
          setCharts(chartsRes);
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, []);

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  if (error) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[calc(100vh-6rem)]">
        <div className="bg-rose-500/10 border border-rose-500/20 p-8 rounded-2xl text-center max-w-lg backdrop-blur-xl">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Error Loading Dashboard</h3>
          <p className="text-slate-600 dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
        <div className="space-y-3">
          <SkeletonBlock className="h-10 w-64" />
          <SkeletonBlock className="h-5 w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonBlock className="h-96 w-full" />
          <SkeletonBlock className="h-96 w-full" />
        </div>
      </div>
    );
  }

  const kpis = [
    { label: 'Active Regulations', icon: FileText, stat: stats?.active_regulations, trend: stats?.regulations_trend, color: 'text-blue-500', glow: 'shadow-[0_0_25px_rgba(59,130,246,0.3)]', bg: 'bg-blue-500/10' },
    { label: 'Companies Affected', icon: Building2, stat: stats?.companies_affected, trend: stats?.companies_trend, color: 'text-emerald-500', glow: 'shadow-[0_0_25px_rgba(16,185,129,0.3)]', bg: 'bg-emerald-500/10' },
    { label: 'Pending Tasks', icon: ListChecks, stat: stats?.pending_tasks, trend: stats?.tasks_trend, color: 'text-amber-500', glow: 'shadow-[0_0_25px_rgba(245,158,11,0.3)]', bg: 'bg-amber-500/10' },
    { label: 'Risk Alerts', icon: AlertTriangle, stat: stats?.risk_alerts, trend: stats?.alerts_trend, color: 'text-rose-500', glow: 'shadow-[0_0_25px_rgba(244,63,94,0.3)]', bg: 'bg-rose-500/10', inverseTrend: true },
  ];

  return (
    <div className="relative min-h-[calc(100vh-6rem)] -mt-6 -mx-8 overflow-hidden bg-slate-50 dark:bg-[#020617]">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      
      <motion.div 
        className="relative z-10 p-8 max-w-[1600px] mx-auto space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Hero Section */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl border border-slate-200/50 dark:border-slate-800/50 p-8 rounded-3xl shadow-xl shadow-slate-200/20 dark:shadow-black/20">
          <div>
            <p className="text-sm font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Operations Dashboard
            </p>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-indigo-500">{user?.full_name ?? 'User'}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" /> {todayStr}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-6 py-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 uppercase">Avg Compliance Score</p>
              <p className="text-2xl font-bold text-emerald-500 mt-0.5">{(stats as any)?.compliance_score_avg ?? (stats as any)?.compliance_rate ?? 0}%</p>
            </div>
          </div>
        </motion.div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, idx) => (
            <motion.div 
              key={idx} 
              variants={itemVariants} 
              whileHover={{ y: -5, scale: 1.02 }}
              className="group relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-slate-200/20 dark:shadow-none overflow-hidden cursor-default transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-white/0 dark:from-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none group-hover:scale-150 transition-transform duration-700" />
              
              <div className="flex items-start justify-between relative z-10">
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{kpi.label}</p>
                  <div className="flex items-end gap-3">
                    <p className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {kpi.stat ?? 0}
                    </p>
                  </div>
                  {kpi.trend !== undefined && (
                    <TrendChip value={kpi.trend} inverse={kpi.inverseTrend} />
                  )}
                </div>
                <div className={cn("p-4 rounded-2xl transition-all duration-300 group-hover:rotate-6", kpi.bg, kpi.color, kpi.glow)}>
                  <kpi.icon className="w-7 h-7" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <motion.div variants={itemVariants} className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg"><Activity className="w-5 h-5" /></div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Compliance Trajectory</h3>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts?.compliance_trend ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="compFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#compFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-orange-500" />
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-rose-500/10 text-rose-500 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Risk Exposure</h3>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts?.risk_trend ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                  />
                  <Line type="monotone" dataKey="level" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#f43f5e', stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

        </div>

        {/* Big Bar Chart */}
        <motion.div variants={itemVariants} className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/20 dark:shadow-none relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><Building2 className="w-5 h-5" /></div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Department Performance</h3>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={charts?.department_performance ?? []} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis dataKey="department" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#cbd5e1', fontWeight: 600 }} width={120} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                  labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                />
                <Bar dataKey="compliance" name="Compliance %" fill="#10b981" radius={[0, 6, 6, 0]} barSize={20} />
                <Bar dataKey="tasks" name="Active Tasks" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div variants={itemVariants} className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/20 dark:shadow-none overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" /> Recent Regulations
              </h3>
            </div>
            <div className="p-2 flex-1 overflow-y-auto max-h-[400px]">
              {charts?.recent_regulations && charts.recent_regulations.length > 0 ? (
                <ul className="space-y-1">
                  {charts.recent_regulations.map((reg, idx) => (
                    <li key={idx}>
                      <div className="p-4 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors group cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shadow-sm hover:shadow-md">
                        <div className="flex justify-between items-start gap-4">
                          <div className="min-w-0">
                            <span className="text-xs font-bold tracking-widest uppercase text-indigo-500 dark:text-indigo-400">{reg.regulation_number}</span>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1 group-hover:text-primary-500 transition-colors truncate">{reg.title}</p>
                            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Effective: {formatDate(reg.effective_date)}</p>
                          </div>
                          <span className={cn("shrink-0 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border", getStatusColor(reg.status))}>{reg.status}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-slate-400">
                  <FileText className="w-10 h-10 mb-3 opacity-20" />
                  <p>No recent regulations</p>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-200/20 dark:shadow-none overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-rose-500" /> Actionable Alerts
              </h3>
              {charts?.recent_alerts && charts.recent_alerts.length > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-rose-500 text-white text-xs font-bold">{charts.recent_alerts.length} New</span>
              )}
            </div>
            <div className="p-2 flex-1 overflow-y-auto max-h-[400px]">
              {charts?.recent_alerts && charts.recent_alerts.length > 0 ? (
                <ul className="space-y-1">
                  {charts.recent_alerts.map((alert, idx) => {
                    const isWarning = alert.type === 'warning';
                    return (
                      <li key={idx}>
                        <div className="p-4 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors group cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shadow-sm hover:shadow-md flex gap-4">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", isWarning ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500")}>
                            {isWarning ? <AlertTriangle className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex justify-between items-start mb-1">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{alert.title}</p>
                              <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap ml-2">
                                {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {alert.message}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-slate-400">
                  <Bell className="w-10 h-10 mb-3 opacity-20" />
                  <p>All clear! No pending alerts.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
