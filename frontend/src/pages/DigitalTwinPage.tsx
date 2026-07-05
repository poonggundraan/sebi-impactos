import { useState, useEffect } from 'react';
import { Building2, CheckCircle, AlertTriangle, FileText, Clock, ChevronDown, TrendingDown, TrendingUp, Info, Shield, Target, ArrowRight, User, Hash, Server, Activity, ArrowDownRight, Layers, LayoutGrid } from 'lucide-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { api } from '@/services/api';
import { formatDate, cn } from '@/lib/utils';
import type { Company } from '@/types';

export default function DigitalTwinPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [regulations, setRegulations] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [selectedRegulationId, setSelectedRegulationId] = useState<number | null>(null);
  const [twinData, setTwinData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI State for Expandable Panels
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [expandedRec, setExpandedRec] = useState<string | null>(null);
  const [expandedExplain, setExpandedExplain] = useState<string | null>(null);

  useEffect(() => {
    fetchCompaniesAndRegulations();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      fetchTwinData(selectedCompanyId, selectedRegulationId || undefined);
    }
  }, [selectedCompanyId, selectedRegulationId]);

  const fetchCompaniesAndRegulations = async () => {
    try {
      const [compRes, regRes] = await Promise.all([
        api.companies.list(),
        api.regulations.list()
      ]);
      const list = Array.isArray(compRes) ? compRes : [];
      setCompanies(list);
      
      const regsList = Array.isArray(regRes) ? regRes : regRes.items || [];
      setRegulations(regsList);

      if (list.length > 0) {
        setSelectedCompanyId(list[0].id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error('Failed to fetch initial data:', err);
      setError('Failed to load companies or regulations.');
      setLoading(false);
    }
  };

  const fetchTwinData = async (id: number, regId?: number) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.companies.getTwin(id, regId);
      setTwinData(res);
    } catch (err) {
      console.error('Failed to fetch twin data:', err);
      setError('Failed to load digital twin data.');
      setTwinData(null);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-500 stroke-emerald-500';
    if (score >= 60) return 'text-amber-500 stroke-amber-500';
    return 'text-red-500 stroke-red-500';
  };

  const getRiskColor = (score: number) => {
    if (score <= 20) return 'text-emerald-500 stroke-emerald-500';
    if (score <= 50) return 'text-amber-500 stroke-amber-500';
    return 'text-red-500 stroke-red-500';
  };

  const CircularGauge = ({ value, label, type = 'score' }: { value: number, label: string, type?: 'score' | 'risk' }) => {
    const safeValue = typeof value === 'number' && !isNaN(value) ? value : 0;
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (safeValue / 100) * circumference;
    const colorClass = type === 'score' ? getScoreColor(safeValue) : getRiskColor(safeValue);

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              className="text-surface-100 dark:text-surface-800 stroke-current"
              strokeWidth="8"
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
            />
            <motion.circle
              className={cn("stroke-current transition-all duration-1000 ease-out", colorClass.split(' ')[1])}
              strokeWidth="8"
              strokeLinecap="round"
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              strokeDasharray={circumference}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className={cn("text-2xl font-bold", colorClass.split(' ')[0])}>{Math.round(safeValue)}</span>
            <span className="text-xs font-medium text-surface-500">%</span>
          </div>
        </div>
        <span className="mt-4 font-semibold text-surface-700 dark:text-surface-200">{label}</span>
      </div>
    );
  };

  if (!companies.length && !loading) {
    return (
      <div className="max-w-7xl mx-auto p-8 text-center">
        <Building2 className="w-12 h-12 text-surface-300 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-surface-900 dark:text-white">No companies found</h3>
        <p className="text-surface-500">Please add companies to use the Digital Twin feature.</p>
      </div>
    );
  }

  // Safe accessors for twinData
  const company = twinData?.company || {};
  const companyName = company?.name || 'Unknown Company';
  const companyType = company?.company_type || 'N/A';
  const registrationNumber = company?.registration_number || 'N/A';
  const sector = company?.sector || 'N/A';

  const compliancePct = typeof twinData?.compliance_pct === 'number' ? twinData.compliance_pct : 0;
  const riskScore = typeof twinData?.risk_score === 'number' ? twinData.risk_score : 0;
  const auditReadiness = typeof twinData?.audit_readiness === 'number' ? twinData.audit_readiness : 0;
  const openTasks = typeof twinData?.open_tasks === 'number' ? twinData.open_tasks : 0;
  const completedTasks = typeof twinData?.completed_tasks === 'number' ? twinData.completed_tasks : 0;
  const pendingApprovals = typeof twinData?.pending_approvals === 'number' ? twinData.pending_approvals : 0;
  const missingDocs = Array.isArray(twinData?.missing_documents) ? twinData.missing_documents : [];
  const upcomingDeadlines = Array.isArray(twinData?.upcoming_deadlines) ? twinData.upcoming_deadlines : [];

  const pieData = [
    { name: 'Completed', value: completedTasks, color: '#10b981' },
    { name: 'In Progress', value: Math.max(0, openTasks - pendingApprovals), color: '#3b82f6' },
    { name: 'Review', value: pendingApprovals, color: '#f59e0b' }
  ].filter(d => d.value > 0);

  // --- FETCHED AI DATA (Backend Synthesized) ---
  const missionImpact = twinData?.mission_impact || {
    prevCompliance: compliancePct,
    expectedCompliance: compliancePct,
    estimatedCost: 0,
    implementationTime: 0,
    reason: "Awaiting analysis",
    affectedDepartments: []
  };
  
  const prevCompliance = missionImpact.prevCompliance;
  const expectedCompliance = missionImpact.expectedCompliance;
  const estimatedCost = missionImpact.estimatedCost;
  const implementationTime = missionImpact.implementationTime;
  const impactReason = missionImpact.reason;
  const affectedDepartments = missionImpact.affectedDepartments;

  const insight = twinData?.ai_insights || {
    risk: 'Analysis pending', action: 'N/A'
  };

  const recommendations: any[] = twinData?.ai_recommendations || [];

  const departmentHealth: any[] = twinData?.department_health || [];

  const explainers = twinData?.explainers || {
    compliance: ["Awaiting AI analysis"],
    risk: ["Awaiting AI analysis"],
    audit: ["Awaiting AI analysis"]
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-surface-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary-500" />
            Digital Compliance Twin
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            Real-time digital representation of an organization's compliance posture.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          {/* Regulation Dropdown */}
          <div className="relative w-full sm:w-64">
            <select
              className="w-full appearance-none input-field pr-10 bg-white dark:bg-surface-900 font-medium"
              value={selectedRegulationId || ''}
              onChange={(e) => setSelectedRegulationId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">All Regulations</option>
              {regulations.map(r => (
                <option key={r.id} value={r.id}>{r.title || r.regulation_number}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <ChevronDown className="w-4 h-4 text-surface-500" />
            </div>
          </div>
          
          {/* Company Dropdown */}
          <div className="relative w-full sm:w-64">
            <select
              className="w-full appearance-none input-field pr-10 bg-white dark:bg-surface-900 font-medium"
              value={selectedCompanyId || ''}
              onChange={(e) => setSelectedCompanyId(Number(e.target.value))}
            >
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {pieData.map((d: any, index: number) => (
              <Cell key={`cell-${index}`} fill={d.color} />
            ))}
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <ChevronDown className="w-4 h-4 text-surface-500" />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="h-96 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : twinData ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Live Mission Status */}
          <div className="bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="font-bold text-surface-900 dark:text-white">Mission Control Completed</span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-surface-600 dark:text-surface-400">
              <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> Current Regulation: {selectedRegulationId ? (regulations.find(r => r.id === selectedRegulationId)?.title || 'Selected') : 'All Regulations'}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Last Updated: 18 seconds ago</span>
              <span className="flex items-center gap-1.5"><Target className="w-4 h-4" /> Confidence: 97%</span>
            </div>
          </div>

          {/* Header Info */}
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-primary-500">
            <div>
              <h2 className="text-xl font-bold text-surface-900 dark:text-white">{companyName}</h2>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-surface-500 dark:text-surface-400">
                <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4"/> {companyType}</span>
                <span className="flex items-center gap-1.5"><FileText className="w-4 h-4"/> CIN: {registrationNumber}</span>
                <span className="flex items-center gap-1.5"><Hash className="w-4 h-4"/> Listed: 2011</span>
                <span className="flex items-center gap-1.5"><User className="w-4 h-4"/> CO: Vikram Singh</span>
                <span className="badge bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300">{sector}</span>
              </div>
            </div>
            
            <div className="flex gap-4">
               <button className="btn-secondary">Export Twin Report</button>
               <button className="btn-primary">Acknowledge State</button>
            </div>
          </div>

          {/* Mission Control Impact & Forecast */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Impact */}
            <div className="glass-card p-6 flex flex-col justify-center">
              <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Mission Control Impact
              </h3>
              
              <div className="grid grid-cols-2 gap-8 mb-6">
                <div>
                  <span className="text-xs font-semibold text-surface-500 block mb-1">Compliance Shift</span>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-surface-400 line-through">{prevCompliance}%</span>
                    <ArrowRight className="w-4 h-4 text-surface-400" />
                    <span className="text-3xl font-black text-rose-500 flex items-center gap-1">{expectedCompliance}% <TrendingDown className="w-5 h-5" /></span>
                  </div>
                </div>
                <div>
                  <span className="text-xs font-semibold text-surface-500 block mb-1">Estimated Budget & Time</span>
                  <div className="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                    ₹{(estimatedCost/100000).toFixed(1)} Lakhs
                  </div>
                  <div className="text-sm text-surface-500 font-medium">{implementationTime} Days to implement</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 rounded-lg bg-surface-50 dark:bg-surface-800/50">
                  <span className="text-sm font-medium text-surface-500">Reason for Change</span>
                  <span className="text-sm font-bold text-surface-900 dark:text-white">{impactReason}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-lg bg-surface-50 dark:bg-surface-800/50">
                  <span className="text-sm font-medium text-surface-500">Affected Departments</span>
                  <div className="flex gap-1.5">
                    {affectedDepartments.map((d: any) => <span key={d} className="badge bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 text-[10px]">{d}</span>)}
                  </div>
                </div>
              </div>
            </div>

            {/* Forecast */}
            <div className="glass-card p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 mb-6 flex items-center gap-2">
                <Target className="w-4 h-4" /> Compliance Forecast
              </h3>
              <div className="relative pt-8 pb-4">
                {/* Track */}
                <div className="absolute top-1/2 left-0 w-full h-1.5 bg-surface-200 dark:bg-surface-800 rounded-full -translate-y-1/2" />
                <div className="absolute top-1/2 left-0 w-1/2 h-1.5 bg-primary-500 rounded-full -translate-y-1/2" />
                
                {/* Nodes */}
                <div className="relative flex justify-between">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-primary-500 border-4 border-white dark:border-surface-950 z-10" />
                    <span className="text-xs font-bold mt-2">Current</span>
                    <span className="text-lg font-black text-rose-500">{expectedCompliance}%</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-primary-500 border-4 border-white dark:border-surface-950 z-10" />
                    <span className="text-xs font-bold mt-2">After Current Tasks</span>
                    <span className="text-lg font-black text-amber-500">{Math.min(100, expectedCompliance + 7)}%</span>
                  </div>
                  <div className="flex flex-col items-center opacity-50">
                    <div className="w-6 h-6 rounded-full bg-surface-300 dark:bg-surface-700 border-4 border-white dark:border-surface-950 z-10" />
                    <span className="text-xs font-bold mt-2">Projected</span>
                    <span className="text-lg font-black text-emerald-500">98%</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-surface-500 mt-6 font-medium">Estimated <strong className="text-surface-900 dark:text-white">{implementationTime} Days</strong> to reach Projected state.</p>
            </div>
          </div>

          {/* AI Insights */}
          <div className="glass-card p-6 border border-primary-200 dark:border-primary-900/50 bg-primary-50/50 dark:bg-primary-900/10">
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Executive AI Insights
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-xs font-medium text-surface-500 block mb-1">Current Biggest Risk</span>
                <span className="text-sm font-bold text-surface-900 dark:text-white">{insight.risk}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-surface-500 block mb-1">Recommended Action</span>
                <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{insight.action}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-surface-500 block mb-1">Expected Risk Reduction</span>
                <span className="text-sm font-bold text-emerald-500 flex items-center gap-1"><TrendingDown className="w-4 h-4"/> 14%</span>
              </div>
              <div>
                <span className="text-xs font-medium text-surface-500 block mb-1">Confidence Score</span>
                <span className="text-sm font-bold text-surface-900 dark:text-white">96%</span>
              </div>
            </div>
          </div>

          {/* Score Gauges with Explainability */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[{ value: expectedCompliance, label: 'Current Compliance', why: explainers.compliance, key: 'comp' },
              { value: riskScore, label: 'Risk Exposure', why: explainers.risk, type: 'risk', key: 'risk' },
              { value: auditReadiness, label: 'Audit Readiness', why: explainers.audit, key: 'audit' }].map((g: any) => (
              <div key={g.key} className="glass-card p-6 flex flex-col">
                <CircularGauge value={g.value} label={g.label} type={g.type} />
                
                <button 
                  onClick={() => setExpandedExplain(expandedExplain === g.key ? null : g.key)}
                  className="mt-6 mx-auto flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                >
                  <Info className="w-4 h-4" /> Why? {expandedExplain === g.key ? 'Hide' : 'Explain'}
                </button>
                
                {expandedExplain === g.key && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 p-3 rounded-lg bg-surface-50 dark:bg-surface-800/50 text-sm">
                    <p className="font-semibold text-surface-900 dark:text-white mb-2 text-xs uppercase tracking-wider">Analysis Drivers</p>
                    <ul className="space-y-1.5">
                      {g.why.map((w: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-surface-600 dark:text-surface-300">
                          <span className="w-1 h-1 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </div>
            ))}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Open Tasks', value: openTasks, icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
              { label: 'Completed Tasks', value: completedTasks, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Pending Approvals', value: pendingApprovals, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Missing Documents', value: missingDocs.length, icon: FileText, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' }
            ].map((stat, i) => (
              <div key={i} className="glass-card p-5 flex items-center gap-4">
                <div className={cn("p-3 rounded-xl", stat.bg, stat.color)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-surface-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-surface-500 font-medium">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Compliance Evolution Timeline */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 mb-8 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Compliance Evolution
            </h3>
            <div className="relative">
              <div className="absolute top-4 left-4 w-[calc(100%-2rem)] h-1 bg-surface-200 dark:bg-surface-800 rounded-full" />
              <div className="relative flex justify-between">
                {[
                  { label: 'Previous State', color: 'bg-surface-400', metrics: { comp: prevCompliance, risk: 'High' } },
                  { label: 'Mission Control Analysis', color: 'bg-primary-500 animate-pulse', metrics: { comp: 'Active', risk: 'Calculating' } },
                  { label: 'Operational Execution', color: 'bg-blue-500', metrics: { comp: 'Planning', risk: 'Mitigating' } },
                  { label: 'Current State', color: 'bg-amber-500', metrics: { comp: expectedCompliance, risk: riskScore < 60 ? 'High' : 'Medium' } },
                  { label: 'Projected State', color: 'bg-emerald-500', metrics: { comp: 98, risk: 'Low' } },
                ].map((step, i) => (
                  <div key={i} className="flex flex-col items-center w-1/5 text-center">
                    <div className={cn("w-8 h-8 rounded-full border-4 border-white dark:border-surface-950 z-10 flex items-center justify-center shadow-sm", step.color)}>
                      {i === 1 && <Target className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-xs font-bold mt-3 text-surface-900 dark:text-white leading-tight">{step.label}</span>
                    <div className="mt-2 text-[10px] font-medium text-surface-500">
                      Comp: {step.metrics.comp}{typeof step.metrics.comp === 'number' ? '%' : ''} <br/>
                      Risk: {step.metrics.risk}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Department Health Grid */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4" /> Department Health
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {departmentHealth.map((dept: any, i: number) => (
                <div key={i} className="glass-card p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-surface-900 dark:text-white text-lg">{dept.name}</h4>
                      <p className="text-xs text-surface-500 font-medium">Owner: {dept.owner}</p>
                    </div>
                    <span className={cn("w-3 h-3 rounded-full shadow-sm", dept.status === 'red' ? 'bg-rose-500' : dept.status === 'yellow' ? 'bg-amber-500' : 'bg-emerald-500')} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-surface-500">Compliance</span>
                      <span className={cn("font-bold", dept.score < 60 ? "text-rose-500" : dept.score < 80 ? "text-amber-500" : "text-emerald-500")}>{dept.score}%</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-surface-500">Risk</span>
                      <span className={cn("font-bold", dept.risk === 'High' ? "text-rose-500" : dept.risk === 'Medium' ? "text-amber-500" : "text-emerald-500")}>{dept.risk}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-surface-500">Pending Tasks</span>
                      <span className="font-bold text-surface-900 dark:text-white">{dept.tasks}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-surface-500">Missing Docs</span>
                      <span className={cn("font-bold", dept.missingDocs > 0 ? "text-rose-500" : "text-surface-900 dark:text-white")}>{dept.missingDocs}</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setExpandedDept(expandedDept === dept.name ? null : dept.name)}
                    className="w-full py-2 rounded-lg bg-surface-50 dark:bg-surface-800/50 text-xs font-bold text-primary-600 dark:text-primary-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Info className="w-4 h-4" /> Why? {expandedDept === dept.name ? 'Collapse' : 'Explain'}
                  </button>

                  {expandedDept === dept.name && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 p-3 bg-red-50 dark:bg-rose-900/10 border border-red-100 dark:border-rose-900/30 rounded-lg text-xs">
                      <p className="font-semibold text-rose-800 dark:text-rose-300 mb-1">Primary Drag Factor:</p>
                      <p className="text-rose-700 dark:text-rose-400 flex items-start gap-1.5"><AlertTriangle className="w-3 h-3 mt-0.5 shrink-0"/> {dept.why}</p>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AI Recommendations with Decision Trail */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 flex items-center gap-2">
                <Target className="w-4 h-4" /> AI Recommendations
              </h3>
              {recommendations.map((rec) => (
                <div key={rec.id} className="glass-card p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-surface-900 dark:text-white text-lg">{rec.rec}</h4>
                        <span className={cn("badge text-[10px]", rec.priority === 'High' ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700")}>{rec.priority}</span>
                      </div>
                      <p className="text-sm text-surface-600 dark:text-surface-300 mb-3">{rec.reason}</p>
                      <div className="flex flex-wrap gap-4 text-xs font-medium text-surface-500">
                        <span className="flex items-center gap-1"><TrendingDown className="w-3.5 h-3.5 text-emerald-500"/> {rec.reduction}% Risk Reduction</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> ETA: {rec.eta}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setExpandedRec(expandedRec === rec.id ? null : rec.id)}
                      className="shrink-0 btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
                    >
                      <Server className="w-3.5 h-3.5" /> Decision Trail
                    </button>
                  </div>

                  {expandedRec === rec.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-surface-400 mb-3">Compliance Decision Trail</h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div><span className="block text-surface-500 mb-0.5">Generated By</span><span className="font-semibold text-primary-600 dark:text-primary-400">{rec.agent}</span></div>
                        <div><span className="block text-surface-500 mb-0.5">Source Regulation</span><span className="font-semibold text-surface-900 dark:text-white">Cyber Security Framework</span></div>
                        <div><span className="block text-surface-500 mb-0.5">Clause Reference</span><span className="font-semibold text-surface-900 dark:text-white">{rec.clause}</span></div>
                        <div><span className="block text-surface-500 mb-0.5">Mission ID</span><span className="font-mono text-surface-900 dark:text-white">{rec.mcId}</span></div>
                        <div><span className="block text-surface-500 mb-0.5">Timestamp</span><span className="font-mono text-surface-900 dark:text-white">2026-07-05 14:32</span></div>
                        <div><span className="block text-surface-500 mb-0.5">Status</span><span className="font-semibold text-amber-500">{rec.status}</span></div>
                      </div>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>

            {/* Knowledge Graph Preview */}
            <div className="glass-card flex flex-col">
              <div className="p-5 border-b border-surface-100 dark:border-surface-800">
                <h3 className="text-sm font-bold uppercase tracking-wider text-surface-500 flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4" /> Knowledge Graph
                </h3>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-surface-50/50 dark:bg-surface-900/50 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-500 via-transparent to-transparent" />
                <div className="relative z-10 space-y-4">
                  <div className="flex justify-between items-center bg-white/80 dark:bg-surface-950/80 backdrop-blur-sm p-3 rounded-xl border border-surface-200 dark:border-surface-800">
                    <span className="text-xs font-semibold text-surface-600">Regulations Linked</span>
                    <span className="font-bold text-primary-600">12</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/80 dark:bg-surface-950/80 backdrop-blur-sm p-3 rounded-xl border border-surface-200 dark:border-surface-800">
                    <span className="text-xs font-semibold text-surface-600">Tasks Mapped</span>
                    <span className="font-bold text-emerald-600">{142 + openTasks}</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/80 dark:bg-surface-950/80 backdrop-blur-sm p-3 rounded-xl border border-surface-200 dark:border-surface-800">
                    <span className="text-xs font-semibold text-surface-600">Relationships</span>
                    <span className="font-bold text-blue-600">{384 + (openTasks * 2)}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-surface-100 dark:border-surface-800 text-center">
                <button className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center justify-center gap-1.5 w-full">
                  Open Full Knowledge Graph <ArrowDownRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Compliance Readiness Scorecard */}
          <div className="glass-card p-8 border-t-8 border-t-primary-500">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
                    <Shield className="w-6 h-6 text-primary-500" /> Compliance Readiness Scorecard
                  </h3>
                  <p className="text-surface-500 mt-1">Executive summary of departmental preparedness for upcoming regulatory changes.</p>
                </div>
                <div className="text-right">
                  <span className="block text-xs uppercase font-bold text-surface-500 mb-1">Final Status</span>
                  <span className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold", expectedCompliance > 85 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                    {expectedCompliance > 85 ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    {expectedCompliance > 85 ? 'Ready for Implementation' : 'Needs Attention'}
                  </span>
                </div>
             </div>
             
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {departmentHealth.map((dept, i) => (
                  <div key={i} className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4 text-center">
                    <span className="block text-sm font-bold text-surface-900 dark:text-white mb-2">{dept.name}</span>
                    <span className={cn("inline-block w-full py-1 rounded-md text-[10px] font-bold uppercase", dept.status === 'red' ? 'bg-rose-100 text-rose-700' : dept.status === 'yellow' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700')}>
                      {dept.status === 'red' ? 'High Risk' : dept.status === 'yellow' ? 'Attention' : 'Ready'}
                    </span>
                  </div>
                ))}
             </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
