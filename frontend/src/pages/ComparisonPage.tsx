import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Scale, FileText, ArrowRight, CheckCircle2, XCircle, AlertTriangle, Download, Info } from 'lucide-react';
import { api } from '@/services/api';
import type { Regulation, ComparisonResponse } from '@/types';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function ComparisonPage() {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [reg1, setReg1] = useState<number | ''>('');
  const [reg2, setReg2] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ComparisonResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.regulations.list({ limit: 100 }).then((res) => {
      setRegulations(Array.isArray(res) ? res : (res.items || []));
    }).catch(console.error);
  }, []);

  const handleCompare = async () => {
    if (!reg1 || !reg2) {
      setError('Please select two regulations to compare.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.comparison.analyze({ reg1_id: Number(reg1), reg2_id: Number(reg2) });
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <motion.div variants={itemVariants} initial="hidden" animate="visible">
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
          <Scale className="w-8 h-8 text-primary-500" />
          Regulation Comparison Engine
        </h1>
        <p className="text-surface-500 dark:text-surface-400 mt-2">
          Automatically analyze textual and operational differences between two SEBI circulars.
        </p>
      </motion.div>

      {/* Selection Cards */}
      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-center">
        <div className="lg:col-span-2 glass-card p-6">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Older Regulation</label>
          <select 
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500"
            value={reg1}
            onChange={(e) => setReg1(Number(e.target.value) || '')}
          >
            <option value="">Select a regulation...</option>
            {regulations.map(r => <option key={r.id} value={r.id}>{r.regulation_number} - {r.title}</option>)}
          </select>
        </div>
        
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
            <ArrowRight className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-6">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Newer Regulation</label>
          <select 
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500"
            value={reg2}
            onChange={(e) => setReg2(Number(e.target.value) || '')}
          >
            <option value="">Select a regulation...</option>
            {regulations.map(r => <option key={r.id} value={r.id}>{r.regulation_number} - {r.title}</option>)}
          </select>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="flex justify-end">
        <button 
          onClick={handleCompare}
          disabled={loading || !reg1 || !reg2}
          className="btn-primary py-3 px-8 text-base shadow-lg shadow-primary-500/25"
        >
          {loading ? 'Analyzing Impact...' : 'Generate Comparison Report'}
        </button>
      </motion.div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Report Results */}
      {report && (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          
          <div className="flex justify-between items-center mt-8">
            <h2 className="text-xl font-bold text-surface-900 dark:text-white">Comparison Results</h2>
            <button className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div variants={itemVariants} className="lg:col-span-2 glass-card p-6">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-surface-900 dark:text-white">
                <FileText className="w-5 h-5 text-blue-500" /> Executive Summary
              </h3>
              <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
                {report.operational_impact}
              </p>
              
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-surface-700 dark:text-surface-300 mb-3">Risk Shift</h4>
                <div className="flex items-center gap-4">
                  <div className={`text-2xl font-bold ${report.risk_score_diff > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {report.risk_score_diff > 0 ? '+' : ''}{report.risk_score_diff}
                  </div>
                  <span className="text-sm text-surface-500">Points change in overall compliance risk</span>
                </div>
                <p className="text-sm text-surface-500 dark:text-surface-400 mt-2">{report.risk_analysis}</p>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="glass-card p-6">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-surface-900 dark:text-white">
                <Info className="w-5 h-5 text-amber-500" /> Actionable Recommendations
              </h3>
              <ul className="space-y-3">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="flex gap-3 text-sm text-surface-600 dark:text-surface-300">
                    <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
                    {rec}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Added Clauses</h3>
              <ul className="space-y-3">
                {report.added_clauses.map((clause, i) => (
                  <li key={i} className="flex gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                    <span className="text-sm text-green-800 dark:text-green-200">{clause}</span>
                  </li>
                ))}
                {report.added_clauses.length === 0 && <p className="text-surface-500">No clauses added.</p>}
              </ul>
            </motion.div>
            
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Removed Clauses</h3>
              <ul className="space-y-3">
                {report.removed_clauses.map((clause, i) => (
                  <li key={i} className="flex gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30">
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span className="text-sm text-red-800 dark:text-red-200 line-through">{clause}</span>
                  </li>
                ))}
                {report.removed_clauses.length === 0 && <p className="text-surface-500">No clauses removed.</p>}
              </ul>
            </motion.div>
          </div>
          
          <motion.div variants={itemVariants} className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-4 text-surface-900 dark:text-white">Modified Deadlines & Penalties</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-surface-500 mb-3 uppercase tracking-wider">Deadlines</h4>
                <div className="space-y-3">
                  {report.deadline_changes.map((dc, i) => (
                    <div key={i} className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800">
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{dc.task}</p>
                      <div className="flex items-center gap-3 mt-2 text-sm">
                        <span className="text-surface-500 line-through">{dc.old_deadline}</span>
                        <ArrowRight className="w-4 h-4 text-surface-400" />
                        <span className="text-primary-600 dark:text-primary-400 font-semibold">{dc.new_deadline}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-surface-500 mb-3 uppercase tracking-wider">Penalties</h4>
                <div className="space-y-3">
                  {report.penalty_changes.map((pc, i) => (
                    <div key={i} className="p-4 rounded-xl bg-red-50/50 dark:bg-red-900/10">
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{pc.violation}</p>
                      <div className="flex items-center gap-3 mt-2 text-sm">
                        <span className="text-surface-500 line-through">{pc.old_penalty}</span>
                        <ArrowRight className="w-4 h-4 text-red-400" />
                        <span className="text-red-600 dark:text-red-400 font-semibold">{pc.new_penalty}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

        </motion.div>
      )}
    </div>
  );
}
