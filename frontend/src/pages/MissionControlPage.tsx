import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Rocket, CheckCircle2, Loader2, ChevronDown, ChevronUp, Zap, Shield, FileText, Download, Target, Users, Calendar, AlertTriangle, Layers, Table, Network } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';

const Mermaid = ({ chart }: { chart: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (containerRef.current) {
      // Clear previous content
      containerRef.current.innerHTML = '';
      const id = 'mermaid-svg-' + Math.random().toString(36).substring(7);
      mermaid.render(id, chart)
        .then(({ svg }) => {
          if (containerRef.current) {
            containerRef.current.innerHTML = svg;
          }
        })
        .catch(e => console.error("Mermaid Render Error:", e));
    }
  }, [chart]);
  
  return <div ref={containerRef} className="flex justify-center w-full overflow-x-auto" />;
};

interface AgentStatus {
  id: number;
  name: string;
  status: 'pending' | 'running' | 'completed';
  message?: string;
  output?: any;
}

const INITIAL_AGENTS: AgentStatus[] = [
  { id: 1, name: 'Document Parser Agent', status: 'pending' },
  { id: 2, name: 'Clause Analysis Agent', status: 'pending' },
  { id: 3, name: 'Regulation Comparison Agent', status: 'pending' },
  { id: 4, name: 'Policy Impact Agent', status: 'pending' },
  { id: 5, name: 'SOP Generation Agent', status: 'pending' },
  { id: 6, name: 'Workflow Agent', status: 'pending' },
  { id: 7, name: 'Digital Twin Agent', status: 'pending' },
  { id: 8, name: 'Knowledge Graph Agent', status: 'pending' },
  { id: 9, name: 'Executive Report Agent', status: 'pending' },
  { id: 10, name: 'Board Presentation Agent', status: 'pending' },
  { id: 11, name: 'Compliance Decision Agent', status: 'pending' },
  { id: 12, name: 'Operational Execution Agent', status: 'pending' },
];

export default function MissionControlPage() {
  const [searchParams] = useSearchParams();
  const [agents, setAgents] = useState<AgentStatus[]>(INITIAL_AGENTS);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [regulations, setRegulations] = useState<any[]>([]);
  const [selectedReg, setSelectedReg] = useState<string>(searchParams.get('regId') || '');
  const [expandedAgent, setExpandedAgent] = useState<number | null>(null);
  const [executionPlan, setExecutionPlan] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('summary');

  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    api.regulations.list().then(res => {
      setRegulations(Array.isArray(res) ? res : res.items || []);
    });
    mermaid.initialize({ startOnLoad: false, theme: 'base' });
  }, []);

  const handleStartMission = () => {
    if (isExecuting) return;
    setAgents(INITIAL_AGENTS.map(a => ({ ...a, status: 'pending', output: null, message: '' })));
    setIsExecuting(true);
    setIsComplete(false);
    setExecutionPlan(null);
    setExpandedAgent(null);
    setActiveTab('summary');

    const es = new EventSource(`/api/orchestrator/stream?regulation_id=${selectedReg}`);
    eventSourceRef.current = es;

    es.addEventListener('agent_status', (e) => {
      const data = JSON.parse(e.data);
      setAgents(prev => prev.map(a => {
        if (a.id === data.id) {
          return { ...a, status: data.status, message: data.message || a.message, output: data.output || a.output };
        }
        return a;
      }));
    });

    es.addEventListener('mission_complete', (e) => {
      const data = JSON.parse(e.data);
      setExecutionPlan(data);
      setIsComplete(true);
      setIsExecuting(false);
      es.close();
    });

    es.addEventListener('error', (e) => {
      console.error("Orchestrator error:", e);
      alert("An error occurred during orchestration. Please check the logs.");
      setIsExecuting(false);
      es.close();
    });

    es.onerror = () => {
      setIsExecuting(false);
      es.close();
    };
  };

  useEffect(() => {
    return () => eventSourceRef.current?.close();
  }, []);

  const downloadCSV = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const handleExportCSV = () => {
    if (!executionPlan) return;
    const header = "Task,Owner,Department,Priority,Due Date,Dependencies,Status\\n";
    const rows = executionPlan.ownership_matrix.map((row: any) => 
      `${row.task},${row.owner},${row.department},${row.priority},${row.due},${row.dependencies},${row.status}`
    ).join("\\n");
    downloadCSV("ownership_matrix.csv", header + rows);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const renderAgentOutput = (agent: AgentStatus) => {
    if (!agent.output) return <p className="text-sm text-surface-500 italic">No output available.</p>;
    if (agent.id === 5) {
      return (
        <div className="space-y-6">
          {agent.output.workflow_diagram && (
            <div className="bg-surface-50 dark:bg-surface-900 p-4 rounded-xl overflow-x-auto">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-surface-500 mb-4">Workflow Architecture</h4>
              <Mermaid chart={agent.output.workflow_diagram} />
            </div>
          )}
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{agent.output.sop_content}</ReactMarkdown>
          </div>
        </div>
      );
    }
    if (agent.id === 11) {
      return (
        <div className="prose dark:prose-invert max-w-none">
           <ReactMarkdown remarkPlugins={[remarkGfm]}>{agent.output.response}</ReactMarkdown>
        </div>
      );
    }
    return (
      <div className="bg-surface-900 text-green-400 p-4 rounded-xl overflow-x-auto font-mono text-xs">
        <pre>{JSON.stringify(agent.output, null, 2)}</pre>
      </div>
    );
  };

  const tabs = [
    { id: 'summary', label: 'Executive Summary', icon: Target },
    { id: 'departments', label: 'Department Plans', icon: Layers },
    { id: 'matrix', label: 'Ownership Matrix', icon: Table },
    { id: 'timeline', label: 'Calendar', icon: Calendar },
    { id: 'resources', label: 'Resources', icon: Users },
    { id: 'risk', label: 'Risk Mitigation', icon: AlertTriangle },
    { id: 'workflow', label: 'Approval Workflow', icon: Network },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto printable-area">
      {/* Header */}
      <div className="mb-10 text-center space-y-4 no-print">
        <div className="inline-flex items-center justify-center p-4 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full mb-2 shadow-lg shadow-primary-500/20">
          <Rocket className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-extrabold text-surface-900 dark:text-white tracking-tight">AI Mission Control</h1>
        <p className="text-lg text-surface-500 dark:text-surface-400 max-w-2xl mx-auto">
          Agentic Compliance from Regulatory Text to Operational Action.
        </p>
      </div>

      {/* Control Panel */}
      <div className="glass-card p-6 mb-12 flex flex-col md:flex-row gap-4 items-center justify-between border-primary-500/30 shadow-xl shadow-primary-500/10 no-print relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-purple-500/5 pointer-events-none" />
        <div className="flex-1 w-full relative z-10">
          <label className="block text-sm font-semibold text-surface-700 dark:text-surface-300 mb-2">Target Regulation</label>
          <select 
            value={selectedReg}
            onChange={(e) => setSelectedReg(e.target.value)}
            disabled={isExecuting}
            className="input-field w-full md:max-w-md bg-white dark:bg-surface-950"
          >
            <option value="">-- Select Regulation --</option>
            {regulations.map((r: any) => <option key={r.id} value={r.id}>{r.regulation_number || r.title}</option>)}
          </select>
        </div>
        <div className="relative z-10 w-full md:w-auto">
          <button 
            onClick={handleStartMission} 
            disabled={isExecuting}
            className={cn("btn-primary w-full md:w-auto px-8 py-3 text-base shadow-lg shadow-primary-500/30", isExecuting && "opacity-70 cursor-not-allowed")}
          >
            {isExecuting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Orchestrating Agents...</> : <><Zap className="w-5 h-5 mr-2" /> Analyze Regulation</>}
          </button>
        </div>
      </div>

      {/* Pipeline */}
      {!isComplete && (
        <div className="space-y-4 mb-16 no-print">
          {agents.map((agent, index) => {
            const isActive = agent.status === 'running';
            const isDone = agent.status === 'completed';
            const isPending = agent.status === 'pending';
            const isExpanded = expandedAgent === agent.id;

            return (
              <motion.div 
                key={agent.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                className={cn(
                  "glass-card overflow-hidden transition-all duration-300 border",
                  isActive ? "border-primary-500 shadow-lg shadow-primary-500/20 scale-[1.02]" : "border-surface-200 dark:border-surface-700",
                  isDone ? "bg-surface-50 dark:bg-surface-800/30" : ""
                )}
              >
                <div className="p-5 flex items-center gap-4">
                  <div className="shrink-0">
                    {isDone ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : isActive ? <Loader2 className="w-6 h-6 text-primary-500 animate-spin" /> : <div className="w-6 h-6 rounded-full border-2 border-surface-300 border-dashed" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={cn("font-semibold text-base transition-colors", isActive ? "text-primary-600" : isDone ? "text-surface-900 dark:text-white" : "text-surface-500")}>
                        {agent.name}
                      </h3>
                      <span className="text-xs font-mono font-medium text-surface-400 uppercase tracking-widest">{agent.status}</span>
                    </div>
                    {isActive && agent.message && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="flex h-2 w-2 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                        </span>
                        <p className="text-sm font-mono text-primary-600 animate-pulse">{agent.message}</p>
                      </div>
                    )}
                    {isDone && (
                      <div className="w-full bg-surface-200 h-1.5 rounded-full mt-3 overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.5 }} className="bg-emerald-500 h-full rounded-full" />
                      </div>
                    )}
                  </div>
                  {isDone && (
                    <button 
                      onClick={() => setExpandedAgent(isExpanded ? null : agent.id)}
                      className="shrink-0 p-2 text-surface-500 hover:text-surface-900 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                    >
                      {isExpanded ? 'Collapse' : 'View Details'}
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  )}
                </div>
                <AnimatePresence>
                  {isExpanded && isDone && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-surface-200 bg-white dark:bg-surface-900">
                      <div className="p-6">{renderAgentOutput(agent)}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Operational Execution Center */}
      <AnimatePresence>
        {isComplete && executionPlan && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-surface-950 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-800 overflow-hidden"
          >
            {/* Implementation Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-8 h-8 opacity-90" />
                  <h2 className="text-3xl font-extrabold tracking-tight">Operational Execution Center</h2>
                </div>
                <p className="text-emerald-100 max-w-2xl opacity-90">Fully automated compliance implementation blueprint generated by 12 AI agents from raw regulatory text.</p>
              </div>
              <div className="flex gap-3 no-print">
                <button onClick={handleExportCSV} className="btn-secondary bg-white/10 hover:bg-white/20 border-white/20 text-white flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Export CSV
                </button>
                <button onClick={handleExportPDF} className="btn-primary bg-white text-emerald-700 hover:bg-surface-50 border-transparent flex items-center gap-2">
                  <Download className="w-4 h-4" /> Export PDF
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900/50 p-2 flex overflow-x-auto gap-2 no-print">
              {tabs.map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap",
                    activeTab === t.id ? "bg-white dark:bg-surface-800 text-emerald-600 dark:text-emerald-400 shadow-sm border border-surface-200 dark:border-surface-700" : "text-surface-600 hover:bg-surface-200 dark:hover:bg-surface-800"
                  )}
                >
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </div>

            <div className="p-8 min-h-[500px]">
              {/* TAB: SUMMARY */}
              {activeTab === 'summary' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="p-6 rounded-2xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                      <span className="text-xs font-bold text-surface-500 uppercase tracking-wider block mb-2">Overall Readiness</span>
                      <span className="text-3xl font-black text-emerald-500">{executionPlan.executive_summary.readiness}</span>
                    </div>
                    <div className="p-6 rounded-2xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                      <span className="text-xs font-bold text-surface-500 uppercase tracking-wider block mb-2">Difficulty</span>
                      <span className="text-3xl font-black text-rose-500">{executionPlan.executive_summary.difficulty}</span>
                    </div>
                    <div className="p-6 rounded-2xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                      <span className="text-xs font-bold text-surface-500 uppercase tracking-wider block mb-2">Est. Budget</span>
                      <span className="text-3xl font-black text-primary-500">{executionPlan.executive_summary.budget}</span>
                    </div>
                    <div className="p-6 rounded-2xl bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800">
                      <span className="text-xs font-bold text-surface-500 uppercase tracking-wider block mb-2">Timeline</span>
                      <span className="text-3xl font-black text-amber-500">{executionPlan.executive_summary.timeline}</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-900/30">
                      <h4 className="text-sm font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> Critical Risks</h4>
                      <ul className="space-y-3">
                        {executionPlan.executive_summary.critical_risks.map((r: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 text-rose-900 dark:text-rose-200"><div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-900/30">
                      <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Target className="w-4 h-4"/> Top 5 Immediate Actions</h4>
                      <ul className="space-y-3">
                        {executionPlan.executive_summary.top_actions.map((a: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 text-emerald-900 dark:text-emerald-200"><div className="w-5 h-5 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">{i+1}</div>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-primary-50 dark:bg-primary-900/10 border border-primary-200 dark:border-primary-800/30">
                    <h4 className="text-sm font-bold text-primary-700 dark:text-primary-400 uppercase tracking-wider mb-2">Final AI Recommendation</h4>
                    <p className="text-primary-900 dark:text-primary-100 text-lg leading-relaxed font-medium">"{executionPlan.executive_summary.recommendation}"</p>
                  </div>
                </div>
              )}

              {/* TAB: MATRIX */}
              {activeTab === 'matrix' && (
                <div className="animate-in fade-in">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-surface-200 dark:border-surface-800 text-surface-500 text-xs uppercase tracking-wider">
                          <th className="py-4 px-4 font-semibold">Task</th>
                          <th className="py-4 px-4 font-semibold">Owner</th>
                          <th className="py-4 px-4 font-semibold">Dept</th>
                          <th className="py-4 px-4 font-semibold">Priority</th>
                          <th className="py-4 px-4 font-semibold">Due Date</th>
                          <th className="py-4 px-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {executionPlan.ownership_matrix.map((row: any, i: number) => (
                          <tr key={i} className="border-b border-surface-100 dark:border-surface-800/50 hover:bg-surface-50 dark:hover:bg-surface-900/50">
                            <td className="py-4 px-4 font-medium text-surface-900 dark:text-white">{row.task}</td>
                            <td className="py-4 px-4 text-surface-600">{row.owner}</td>
                            <td className="py-4 px-4"><span className="px-2.5 py-1 rounded-full bg-surface-100 dark:bg-surface-800 text-xs font-medium">{row.department}</span></td>
                            <td className="py-4 px-4">
                              <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold", row.priority === 'High' ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700")}>{row.priority}</span>
                            </td>
                            <td className="py-4 px-4 font-mono text-xs">{row.due}</td>
                            <td className="py-4 px-4 text-surface-500 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" />{row.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB: TIMELINE */}
              {activeTab === 'timeline' && (
                <div className="animate-in fade-in max-w-2xl mx-auto py-8">
                  <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-surface-200 before:to-transparent">
                    {executionPlan.compliance_calendar.map((item: any, i: number) => (
                      <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-surface-950 bg-emerald-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-card p-4 rounded-xl border border-surface-200 dark:border-surface-800 shadow-sm">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-bold text-surface-900 dark:text-white">{item.milestone}</h4>
                            <span className="text-xs font-mono font-semibold text-emerald-600">{item.date}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: RESOURCES */}
              {activeTab === 'resources' && (
                <div className="animate-in fade-in h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={executionPlan.resource_allocation} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="department" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="left" orientation="left" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis yAxisId="right" orientation="right" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Legend />
                      <Bar yAxisId="left" dataKey="hours" name="Required Hours" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar yAxisId="right" dataKey="budget" name="Budget (INR)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* TAB: WORKFLOW */}
              {activeTab === 'workflow' && (
                <div className="animate-in fade-in flex justify-center py-8">
                  <div className="bg-surface-50 dark:bg-surface-900 p-8 rounded-2xl border border-surface-200 dark:border-surface-800">
                    <Mermaid chart={executionPlan.approval_workflow} />
                  </div>
                </div>
              )}

               {/* TAB: DEPARTMENTS & RISK FALLBACK */}
               {(activeTab === 'departments' || activeTab === 'risk') && (
                <div className="animate-in fade-in flex flex-col items-center justify-center py-20 text-surface-500">
                  <Layers className="w-12 h-12 mb-4 opacity-20" />
                  <p>Detailed breakdown available in exported CSV.</p>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
