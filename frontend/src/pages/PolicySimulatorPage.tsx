import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Play, Building2, Users, IndianRupee, Clock, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { api } from '@/services/api';
import type { PolicySimulatorResponse } from '@/types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function PolicySimulatorPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PolicySimulatorResponse | null>(null);

  // Form State
  const [regText, setRegText] = useState('Draft SEBI Circular regarding Cybersecurity framework for Stock Brokers.');
  const [industry, setIndustry] = useState('Finance');
  const [size, setSize] = useState('Enterprise');
  const [budget, setBudget] = useState(5000000);
  const [employees, setEmployees] = useState(5000);
  const [deadline, setDeadline] = useState('6 Months');

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const data = await api.policySimulator.simulate({
        regulation_text: regText,
        company_industry: industry,
        company_size: size,
        compliance_budget: budget,
        employees,
        implementation_deadline: deadline,
        departments: ['IT', 'Compliance', 'Legal']
      });
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  const pieData = result ? [
    { name: 'Technology', value: result.estimated_cost * 0.4 },
    { name: 'Training', value: result.estimated_cost * 0.2 },
    { name: 'Legal', value: result.estimated_cost * 0.15 },
    { name: 'Operations', value: result.estimated_cost * 0.25 },
  ] : [];

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
            <Zap className="w-8 h-8 text-amber-500" />
            Policy Impact Simulator
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-2">
            Simulate the operational and financial impact of draft regulations before implementation.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Sidebar: Inputs */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="xl:col-span-4 space-y-6">
          <div className="glass-card p-6 space-y-6">
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Simulation Parameters</h3>
            
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Draft Regulation Text</label>
              <textarea 
                className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 min-h-[120px]"
                value={regText}
                onChange={(e) => setRegText(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Industry</label>
                <select className="w-full input-field" value={industry} onChange={e => setIndustry(e.target.value)}>
                  <option>Finance</option>
                  <option>IT Services</option>
                  <option>Manufacturing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Company Size</label>
                <select className="w-full input-field" value={size} onChange={e => setSize(e.target.value)}>
                  <option>Enterprise</option>
                  <option>Mid-Market</option>
                  <option>Startup</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2 flex justify-between">
                <span>Compliance Budget (INR)</span>
                <span className="text-primary-600 font-semibold">₹{(budget / 100000).toFixed(1)}L</span>
              </label>
              <input type="range" min="100000" max="10000000" step="100000" className="w-full" value={budget} onChange={e => setBudget(Number(e.target.value))} />
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2 flex justify-between">
                <span>Total Employees</span>
                <span className="text-primary-600 font-semibold">{employees}</span>
              </label>
              <input type="range" min="50" max="20000" step="50" className="w-full" value={employees} onChange={e => setEmployees(Number(e.target.value))} />
            </div>

            <button 
              onClick={handleSimulate}
              disabled={loading}
              className="w-full btn-primary py-3 text-base shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
            >
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" /> : <Play className="w-5 h-5 fill-current" />}
              {loading ? 'Running Simulation...' : 'Run Simulation'}
            </button>
          </div>
        </motion.div>

        {/* Right Content: Results */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="xl:col-span-8">
          {result ? (
            <div className="space-y-6">
              
              {/* KPI Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="glass-card p-5 border-l-4 border-l-red-500">
                  <p className="text-sm text-surface-500">Overall Risk Level</p>
                  <p className="text-2xl font-bold text-red-500 mt-1">{result.risk_level}</p>
                </div>
                <div className="glass-card p-5 border-l-4 border-l-primary-500">
                  <p className="text-sm text-surface-500">Est. Cost (INR)</p>
                  <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">₹{result.estimated_cost.toLocaleString()}</p>
                </div>
                <div className="glass-card p-5 border-l-4 border-l-amber-500">
                  <p className="text-sm text-surface-500">FTEs Required</p>
                  <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{result.workforce_required} <span className="text-sm font-normal text-surface-500">FTEs</span></p>
                </div>
                <div className="glass-card p-5 border-l-4 border-l-emerald-500">
                  <p className="text-sm text-surface-500">Time to Comply</p>
                  <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{result.implementation_time_days} <span className="text-sm font-normal text-surface-500">Days</span></p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Cost Breakdown */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Cost Breakdown</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm">
                    {pieData.map((entry, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-surface-600 dark:text-surface-300">{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Implementation Roadmap */}
                <div className="glass-card p-6">
                  <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Implementation Roadmap</h3>
                  <div className="space-y-4">
                    {result.roadmap.map((phase, i) => (
                      <div key={i} className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 flex items-center justify-center font-bold text-sm shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 pb-4 border-b border-surface-100 dark:border-surface-800 last:border-0 last:pb-0">
                          <p className="font-semibold text-surface-900 dark:text-white">{phase.phase}</p>
                          <div className="flex items-center gap-4 mt-1 text-sm text-surface-500">
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {phase.duration_days} Days</span>
                            <span className="capitalize text-amber-500 font-medium">Pending</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actionable Insights */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Strategic Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-bold text-surface-500 uppercase tracking-wider mb-3">Required Technology</h4>
                    <ul className="space-y-2">
                      {result.technology_changes.map((tech, i) => (
                        <li key={i} className="flex gap-2 text-sm text-surface-700 dark:text-surface-300"><CheckCircle2 className="w-4 h-4 text-primary-500 shrink-0 mt-0.5"/> {tech}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-surface-500 uppercase tracking-wider mb-3">Operational Bottlenecks</h4>
                    <ul className="space-y-2">
                      {result.operational_bottlenecks.map((bot, i) => (
                        <li key={i} className="flex gap-2 text-sm text-surface-700 dark:text-surface-300"><AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"/> {bot}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full min-h-[500px] glass-card flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-surface-50 dark:bg-surface-800 rounded-full flex items-center justify-center mb-6">
                <Zap className="w-10 h-10 text-surface-300 dark:text-surface-600" />
              </div>
              <h2 className="text-xl font-bold text-surface-900 dark:text-white">Ready to Simulate</h2>
              <p className="text-surface-500 max-w-md mt-2">
                Adjust your company parameters on the left and hit run to predict the exact operational and financial impact of this draft policy.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
