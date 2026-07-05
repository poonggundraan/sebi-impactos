import { useState, useEffect } from 'react';
import { Zap, AlertTriangle, Clock, Users, Shield, TrendingUp, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '@/services/api';
import { cn, formatCurrency } from '@/lib/utils';
import type { Regulation } from '@/types';

export default function ImpactSimulatorPage() {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [selectedRegId, setSelectedRegId] = useState<string>('');
  const [customText, setCustomText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRegulations();
  }, []);

  const fetchRegulations = async () => {
    try {
      const res = await api.regulations.list();
      setRegulations(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedRegId && !customText.trim()) return;
    
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    try {
      const payload = selectedRegId ? { regulation_id: Number(selectedRegId) } : { regulation_text: customText };
      const res = await api.simulator.analyze(payload);
      
      setTimeout(() => {
        setResult(res);
        setIsAnalyzing(false);
      }, 2500);
      
    } catch (err: any) {
      console.error(err);
      const detail = err?.response?.data?.detail;
      let errorMsg = 'Failed to run simulation. Please try again.';
      if (typeof detail === 'string') {
        errorMsg = detail;
      } else if (Array.isArray(detail)) {
        errorMsg = detail.map((d: any) => typeof d === 'object' ? (d.msg || JSON.stringify(d)) : String(d)).join('; ');
      } else if (detail && typeof detail === 'object') {
        errorMsg = detail.msg || JSON.stringify(detail);
      }
      setError(errorMsg);
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (level: string) => {
    const l = (level || '').toLowerCase();
    switch(l) {
      case 'high': return 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400';
      case 'low': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'text-surface-600 bg-surface-50 dark:bg-surface-800';
    }
  };

  // Safe accessors for result
  const riskLevel = result?.risk_level || result?.overall_risk_level || 'Medium';
  const completionDays = typeof result?.estimated_completion_days === 'number' ? result.estimated_completion_days : 0;
  const workforceRequired = typeof result?.workforce_required === 'number' ? result.workforce_required : 0;
  const complianceCost = typeof result?.compliance_cost_inr === 'number' ? result.compliance_cost_inr : (typeof result?.total_compliance_cost === 'number' ? result.total_compliance_cost : 0);
  const readinessScore = typeof result?.readiness_score === 'number' ? result.readiness_score : 0;
  const affectedCompanies = Array.isArray(result?.affected_companies) ? result.affected_companies : [];
  const affectedDepartments = Array.isArray(result?.affected_departments) ? result.affected_departments : [];

  // Normalize department data — API may return "name" or "department" field
  const chartDepartments = affectedDepartments.map((d: any) => ({
    name: d?.name || d?.department || 'Unknown',
    effort_hours: typeof d?.effort_hours === 'number' ? d.effort_hours : 0,
    risk_level: d?.risk_level || 'Low'
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-surface-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-xl">
              <Zap className="w-6 h-6" />
            </div>
            Regulation Impact Simulator
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-2 text-lg max-w-2xl">
            Predict the operational, financial, and workforce impact of new SEBI regulations before they take effect.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Simulation Input</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                  Select Existing Regulation
                </label>
                <select 
                  className="input-field"
                  value={selectedRegId}
                  onChange={(e) => {
                    setSelectedRegId(e.target.value);
                    if(e.target.value) setCustomText('');
                  }}
                >
                  <option value="">-- Select Regulation --</option>
                  {regulations.map(r => (
                    <option key={r.id} value={r.id}>{r.regulation_number} - {r.title}</option>
                  ))}
                </select>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-surface-200 dark:border-surface-700"></div>
                <span className="flex-shrink-0 mx-4 text-surface-400 text-xs font-medium uppercase tracking-wider">OR</span>
                <div className="flex-grow border-t border-surface-200 dark:border-surface-700"></div>
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                  Paste Draft Regulation Text
                </label>
                <textarea 
                  className="input-field min-h-[200px] resize-y"
                  placeholder="Paste regulatory text here to simulate its impact..."
                  value={customText}
                  onChange={(e) => {
                    setCustomText(e.target.value);
                    if(e.target.value) setSelectedRegId('');
                  }}
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || (!selectedRegId && !customText.trim())}
                className="w-full btn-primary py-3 text-base flex justify-center items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Simulating Impact...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 fill-current" />
                    Run Simulation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!result && !isAnalyzing ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[500px] border-2 border-dashed border-surface-200 dark:border-surface-800 rounded-2xl flex flex-col items-center justify-center text-center p-8"
              >
                <div className="w-20 h-20 bg-surface-50 dark:bg-surface-900 rounded-full flex items-center justify-center mb-6">
                  <Zap className="w-10 h-10 text-surface-300 dark:text-surface-700" />
                </div>
                <h3 className="text-xl font-medium text-surface-900 dark:text-white mb-2">Ready to Simulate</h3>
                <p className="text-surface-500 max-w-md">
                  Select a regulation or paste draft text on the left, and our AI will predict the operational impact across your organization.
                </p>
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[500px] glass-card flex flex-col items-center justify-center p-8 relative overflow-hidden"
              >
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/10 to-transparent w-full h-32"
                  animate={{ y: ['-100%', '600%'] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                />
                
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-24 h-24 mb-8 relative">
                    <motion.div 
                      className="absolute inset-0 border-4 border-primary-200 dark:border-primary-900/50 rounded-full"
                      animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                    <motion.div 
                      className="absolute inset-0 border-4 border-t-primary-500 rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    />
                    <Zap className="w-8 h-8 text-primary-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-surface-900 dark:text-white mb-3">AI Engine Analyzing Impact</h3>
                  
                  <div className="h-6 overflow-hidden">
                    <motion.div
                      animate={{ y: [0, -24, -48, -72] }}
                      transition={{ repeat: Infinity, duration: 4, times: [0, 0.25, 0.5, 0.75], ease: "linear" }}
                      className="text-surface-500 text-center"
                    >
                      <p className="h-6">Parsing regulatory obligations...</p>
                      <p className="h-6">Mapping to organizational structure...</p>
                      <p className="h-6">Calculating resource requirements...</p>
                      <p className="h-6">Predicting compliance risks...</p>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Executive Summary */}
                <div className="glass-card p-8 bg-gradient-to-br from-white to-surface-50 dark:from-surface-900 dark:to-surface-800">
                  <h2 className="text-xl font-bold text-surface-900 dark:text-white mb-6 border-b border-surface-200 dark:border-surface-700 pb-4">
                    Impact Summary
                  </h2>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                    <div>
                      <p className="text-sm text-surface-500 font-medium mb-1">Overall Risk Level</p>
                      <span className={cn("badge px-3 py-1 text-sm font-bold uppercase", getRiskColor(riskLevel))}>
                        {riskLevel}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-surface-500 font-medium mb-1 flex items-center gap-1"><Clock className="w-4 h-4"/> Time to Comply</p>
                      <p className="text-2xl font-bold text-surface-900 dark:text-white">{completionDays} <span className="text-sm font-normal text-surface-500">Days</span></p>
                    </div>
                    <div>
                      <p className="text-sm text-surface-500 font-medium mb-1 flex items-center gap-1"><Users className="w-4 h-4"/> Workforce Needed</p>
                      <p className="text-2xl font-bold text-surface-900 dark:text-white">{workforceRequired} <span className="text-sm font-normal text-surface-500">FTEs</span></p>
                    </div>
                    <div>
                      <p className="text-sm text-surface-500 font-medium mb-1 flex items-center gap-1"><TrendingUp className="w-4 h-4"/> Est. Cost</p>
                      <p className="text-2xl font-bold text-surface-900 dark:text-white">{formatCurrency(complianceCost).replace('.00', '')}</p>
                    </div>
                  </div>

                  <div className="bg-surface-100 dark:bg-surface-950 p-4 rounded-xl flex items-center gap-4">
                    <Shield className="w-8 h-8 text-primary-500 shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between items-end mb-1">
                        <span className="font-semibold text-surface-900 dark:text-white">Current Readiness Score</span>
                        <span className="font-bold text-primary-600 dark:text-primary-400">{readinessScore}%</span>
                      </div>
                      <div className="h-2.5 w-full bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary-500 rounded-full" 
                          style={{ width: `${readinessScore}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Affected Companies */}
                  <div className="glass-card p-6">
                    <h3 className="font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-blue-500" />
                      Affected Organizations
                    </h3>
                    <div className="space-y-4">
                      {affectedCompanies.length > 0 ? affectedCompanies.map((c: any, i: number) => {
                        const name = c?.name || c?.company_name || 'Unknown';
                        const impactLevel = c?.impact_level || 'Medium';
                        const gap = typeof c?.compliance_gap === 'number' ? c.compliance_gap : 0;
                        return (
                          <div key={i} className="p-4 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/30 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-semibold text-surface-900 dark:text-white">{name}</span>
                              <span className={cn("badge text-[10px]", getRiskColor(impactLevel))}>{impactLevel} IMPACT</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${gap}%` }} />
                              </div>
                              <span className="text-xs font-medium text-surface-500">{gap}% Gap</span>
                            </div>
                          </div>
                        );
                      }) : (
                        <p className="text-sm text-surface-500">No company impact data available.</p>
                      )}
                    </div>
                  </div>

                  {/* Department Effort */}
                  <div className="glass-card p-6">
                    <h3 className="font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-emerald-500" />
                      Department Workload (Hours)
                    </h3>
                    <div className="h-[300px]">
                      {chartDepartments.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartDepartments} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 12, fill: '#64748b' }} />
                            <RechartsTooltip 
                              cursor={{ fill: 'transparent' }}
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="effort_hours" radius={[0, 4, 4, 0]} barSize={20}>
                              {chartDepartments.map((entry: any, index: number) => {
                                 let color = '#3b82f6';
                                 if (entry?.risk_level === 'High') color = '#ef4444';
                                 if (entry?.risk_level === 'Medium') color = '#f59e0b';
                                 return <Cell key={`cell-${index}`} fill={color} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-surface-500 text-sm">
                          No department data available.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
