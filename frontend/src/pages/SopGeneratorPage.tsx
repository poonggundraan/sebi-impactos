import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileCog, CheckSquare, Download, Layers, Users, Calendar } from 'lucide-react';
import mermaid from 'mermaid';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '@/services/api';
import type { Regulation, Company, SopResponse } from '@/types';

mermaid.initialize({
  startOnLoad: true,
  theme: 'base',
  securityLevel: 'loose',
  themeVariables: {
    primaryColor: '#eff6ff',
    primaryTextColor: '#1e40af',
    primaryBorderColor: '#3b82f6',
    lineColor: '#94a3b8',
    secondaryColor: '#f8fafc',
    tertiaryColor: '#fff'
  }
});

const Mermaid = ({ chart }: { chart: string }) => {
  useEffect(() => {
    mermaid.contentLoaded();
  }, [chart]);
  return <div className="mermaid flex justify-center">{chart}</div>;
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function SopGeneratorPage() {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  
  const [regId, setRegId] = useState<number | ''>('');
  const [compId, setCompId] = useState<number | ''>('');
  const [deptId, setDeptId] = useState<number | ''>(''); // Hardcoded to 1 or 2 for demo
  
  const [loading, setLoading] = useState(false);
  const [sop, setSop] = useState<SopResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'sop' | 'workflow' | 'checklist'>('sop');

  useEffect(() => {
    Promise.all([
      api.regulations.list({ limit: 100 }),
      api.companies.list()
    ]).then(([regs, comps]) => {
      setRegulations(Array.isArray(regs) ? regs : (regs.items || []));
      setCompanies(Array.isArray(comps) ? comps : (comps.items || []));
    });
  }, []);

  const handleGenerate = async () => {
    if (!regId || !compId || !deptId) return;
    setLoading(true);
    try {
      const data = await api.sop.generate({ regulation_id: Number(regId), company_id: Number(compId), department_id: Number(deptId) });
      setSop(data);
      setActiveTab('sop');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <motion.div variants={itemVariants} initial="hidden" animate="visible">
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-3">
          <FileCog className="w-8 h-8 text-primary-500" />
          Auto SOP & Workflow Generator
        </h1>
        <p className="text-surface-500 dark:text-surface-400 mt-2">
          Instantly convert complex regulatory text into actionable, step-by-step Standard Operating Procedures.
        </p>
      </motion.div>

      {/* Input Selection */}
      <motion.div variants={itemVariants} initial="hidden" animate="visible" className="glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Target Regulation</label>
            <select className="w-full input-field" value={regId} onChange={e => setRegId(Number(e.target.value) || '')}>
              <option value="">Select...</option>
              {regulations.map(r => <option key={r.id} value={r.id}>{r.regulation_number}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Company Context</label>
            <select className="w-full input-field" value={compId} onChange={e => setCompId(Number(e.target.value) || '')}>
              <option value="">Select...</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Department</label>
            <select className="w-full input-field" value={deptId} onChange={e => setDeptId(Number(e.target.value) || '')}>
              <option value="">Select...</option>
              <option value="1">Legal</option>
              <option value="2">Compliance</option>
              <option value="3">IT & Security</option>
            </select>
          </div>
          <button 
            onClick={handleGenerate}
            disabled={loading || !regId || !compId || !deptId}
            className="btn-primary py-3 w-full"
          >
            {loading ? 'Generating...' : 'Generate SOP'}
          </button>
        </div>
      </motion.div>

      {/* Results */}
      {sop && (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="glass-card overflow-hidden flex flex-col min-h-[600px]">
          {/* Tabs */}
          <div className="flex border-b border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/50 px-6">
            <button 
              className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === 'sop' ? 'border-primary-500 text-primary-600' : 'border-transparent text-surface-500 hover:text-surface-700'}`}
              onClick={() => setActiveTab('sop')}
            >
              <FileCog className="w-4 h-4 inline-block mr-2" />
              SOP Document
            </button>
            <button 
              className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === 'workflow' ? 'border-primary-500 text-primary-600' : 'border-transparent text-surface-500 hover:text-surface-700'}`}
              onClick={() => setActiveTab('workflow')}
            >
              <Layers className="w-4 h-4 inline-block mr-2" />
              Workflow Diagram
            </button>
            <button 
              className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeTab === 'checklist' ? 'border-primary-500 text-primary-600' : 'border-transparent text-surface-500 hover:text-surface-700'}`}
              onClick={() => setActiveTab('checklist')}
            >
              <CheckSquare className="w-4 h-4 inline-block mr-2" />
              Checklists & Timelines
            </button>
            <div className="ml-auto py-3">
              <button className="btn-secondary text-sm flex items-center gap-2"><Download className="w-4 h-4" /> Export PDF</button>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-8 flex-1 bg-white dark:bg-surface-900">
            {activeTab === 'sop' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose dark:prose-invert max-w-4xl mx-auto">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {sop.sop_content}
                </ReactMarkdown>
              </motion.div>
            )}

            {activeTab === 'workflow' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center space-y-8">
                <div className="w-full max-w-4xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl p-8 overflow-x-auto">
                  <Mermaid chart={sop.workflow_diagram} />
                </div>
              </motion.div>
            )}

            {activeTab === 'checklist' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2"><CheckSquare className="w-5 h-5 text-green-500"/> Compliance Checklist</h3>
                  <ul className="space-y-3">
                    {sop.compliance_checklist.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 bg-surface-50 dark:bg-surface-800 p-3 rounded-lg">
                        <input type="checkbox" className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500" />
                        <span className="text-sm font-medium text-surface-700 dark:text-surface-200">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-amber-500"/> Timeline</h3>
                  <div className="space-y-4">
                    {sop.timeline.map((item, i) => (
                      <div key={i} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-amber-500 rounded-full mt-1.5" />
                          {i !== sop.timeline.length - 1 && <div className="w-px h-full bg-surface-200 dark:bg-surface-700 my-1" />}
                        </div>
                        <div className="pb-4">
                          <p className="text-sm font-bold text-surface-900 dark:text-white">{item.milestone}</p>
                          <p className="text-xs text-surface-500">{item.day}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 mt-4">
                   <h3 className="text-lg font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-blue-500"/> Approval Flow</h3>
                   <div className="flex items-center gap-4 flex-wrap">
                     {sop.approval_flow.map((role, i) => (
                       <div key={i} className="flex items-center gap-4">
                         <div className="px-4 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium text-sm">
                           {role}
                         </div>
                         {i !== sop.approval_flow.length - 1 && <span className="text-surface-400">→</span>}
                       </div>
                     ))}
                   </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
