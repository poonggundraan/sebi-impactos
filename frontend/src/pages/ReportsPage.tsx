import { useState, useEffect } from 'react';
import { FileText, Download, Eye, Clock, CheckCircle2, AlertCircle, Calendar, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';
import { cn, formatDate } from '@/lib/utils';
import type { Report, Company } from '@/types';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  
  // Form state
  const [reportType, setReportType] = useState('compliance');
  const [companyId, setCompanyId] = useState<string>('');
  const [reportTitle, setReportTitle] = useState('');

  const reportTypes = [
    { id: 'compliance', name: 'Compliance Report', desc: 'Detailed view of completed and pending tasks', icon: CheckCircle2, color: 'text-emerald-500' },
    { id: 'risk', name: 'Risk Analysis', desc: 'Predictive risk assessment and exposure', icon: AlertCircle, color: 'text-red-500' },
    { id: 'executive', name: 'Executive Summary', desc: 'High-level dashboard snapshot for board members', icon: Building2, color: 'text-blue-500' },
    { id: 'audit', name: 'Audit Report', desc: 'Comprehensive data for internal/external audit', icon: FileText, color: 'text-purple-500' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reportsRes, companiesRes] = await Promise.all([
        api.reports.list(),
        api.companies.list()
      ]);
      setReports(reportsRes);
      setCompanies(companiesRes);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle) return;

    setGenerating(true);
    try {
      const res = await api.reports.generate({
        title: reportTitle,
        report_type: reportType,
        company_id: companyId ? Number(companyId) : undefined
      });
      
      // Artificial delay to show generating state
      setTimeout(() => {
        setReports([res, ...reports]);
        setGenerating(false);
        setReportTitle('');
      }, 2000);
    } catch (error) {
      console.error(error);
      setGenerating(false);
    }
  };

  const handleDownload = async (id: number, title: string) => {
    try {
      const res = await api.reports.download(id);
      
      // In a real app, this would trigger a file download.
      // For this prototype, we'll download the JSON data as a file.
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", `${title.replace(/\s+/g, '_').toLowerCase()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-surface-900 dark:text-white flex items-center gap-3">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          Reports & Analytics
        </h1>
        <p className="text-surface-500 dark:text-surface-400 mt-2 text-lg">
          Generate comprehensive compliance reports, risk assessments, and executive summaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Generate Report Form */}
        <div className="lg:col-span-1 space-y-6">
          <form onSubmit={handleGenerate} className="glass-card p-6 flex flex-col gap-6 sticky top-24">
            <h3 className="font-semibold text-surface-900 dark:text-white">Generate New Report</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Report Type</label>
                <div className="grid grid-cols-1 gap-3">
                  {reportTypes.map(type => (
                    <div 
                      key={type.id}
                      onClick={() => setReportType(type.id)}
                      className={cn(
                        "p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3",
                        reportType === type.id 
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20" 
                          : "border-surface-200 dark:border-surface-700 hover:border-primary-300 bg-white dark:bg-surface-800"
                      )}
                    >
                      <type.icon className={cn("w-5 h-5 shrink-0 mt-0.5", type.color)} />
                      <div>
                        <p className={cn("text-sm font-semibold", reportType === type.id ? "text-primary-700 dark:text-primary-300" : "text-surface-900 dark:text-white")}>
                          {type.name}
                        </p>
                        <p className="text-xs text-surface-500 mt-0.5">{type.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Target Organization (Optional)</label>
                <select 
                  className="input-field"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                >
                  <option value="">All Organizations</option>
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Report Title</label>
                <input 
                  type="text" 
                  required
                  className="input-field"
                  placeholder="e.g. Q3 Compliance Summary"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={generating || !reportTitle}
              className="w-full btn-primary py-3 flex justify-center items-center gap-2 mt-4"
            >
              {generating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Report'
              )}
            </button>
          </form>
        </div>

        {/* Reports List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-surface-200 dark:border-surface-800 flex justify-between items-center bg-surface-50/50 dark:bg-surface-900/50">
              <h3 className="font-semibold text-surface-900 dark:text-white">Generated Reports</h3>
              <div className="flex gap-2">
                <span className="badge bg-surface-200 text-surface-700 dark:bg-surface-800 dark:text-surface-300">
                  {reports.length} Total
                </span>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-50 dark:bg-surface-900/80 text-xs uppercase text-surface-500 font-semibold">
                  <tr>
                    <th className="p-4">Report Details</th>
                    <th className="p-4">Target</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-200 dark:divide-surface-800">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-surface-500">Loading reports...</td>
                    </tr>
                  ) : reports.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-surface-500">No reports generated yet.</td>
                    </tr>
                  ) : (
                    reports.map((report) => (
                      <motion.tr 
                        key={report.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={cn("p-2 rounded-lg bg-surface-100 dark:bg-surface-800", reportTypes.find(t=>t.id===report.report_type)?.color)}>
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-surface-900 dark:text-white">{report.title}</p>
                              <div className="flex items-center gap-2 mt-1 text-xs text-surface-500">
                                <span className="capitalize">{report.report_type} Report</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {formatDate(report.created_at)}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          {report.company_id ? (
                            <span className="text-sm text-surface-700 dark:text-surface-300 flex items-center gap-1.5">
                              <Building2 className="w-4 h-4 text-surface-400" />
                              {companies.find(c => c.id === report.company_id)?.name || `Company #${report.company_id}`}
                            </span>
                          ) : (
                            <span className="badge bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400">All Orgs</span>
                          )}
                        </td>
                        <td className="p-4">
                          {report.status === 'ready' ? (
                            <span className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center gap-1 w-fit">
                              <CheckCircle2 className="w-3 h-3" /> Ready
                            </span>
                          ) : report.status === 'generating' ? (
                            <span className="badge bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 flex items-center gap-1 w-fit">
                              <Clock className="w-3 h-3 animate-spin" /> Generating
                            </span>
                          ) : (
                            <span className="badge bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 w-fit">Failed</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => setSelectedReport(report)}
                              disabled={report.status !== 'ready'}
                              className="p-2 text-surface-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors disabled:opacity-50"
                              title="View"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => handleDownload(report.id, report.title)}
                              disabled={report.status !== 'ready'}
                              className="p-2 text-surface-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors disabled:opacity-50"
                              title="Download JSON"
                            >
                              <Download className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Report Viewer Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-surface-900/40 backdrop-blur-sm"
              onClick={() => setSelectedReport(null)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-surface-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950">
                <div>
                  <h2 className="text-xl font-bold text-surface-900 dark:text-white">{selectedReport.title}</h2>
                  <p className="text-sm text-surface-500 flex items-center gap-2 mt-1">
                    <span className="capitalize">{selectedReport.report_type} Report</span> • 
                    {formatDate(selectedReport.created_at)}
                  </p>
                </div>
                <button onClick={() => setSelectedReport(null)} className="btn-secondary">Close</button>
              </div>
              
              <div className="p-8 overflow-y-auto flex-1 font-mono text-sm whitespace-pre-wrap text-surface-800 dark:text-surface-300 bg-surface-50 dark:bg-surface-950/50">
                {JSON.stringify(selectedReport.content, null, 2)}
              </div>
              
              <div className="p-6 border-t border-surface-200 dark:border-surface-800 flex justify-end bg-white dark:bg-surface-900">
                <button 
                  onClick={() => handleDownload(selectedReport.id, selectedReport.title)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download as JSON
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
