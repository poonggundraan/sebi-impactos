import { useState, useEffect } from 'react';
import { Search, Filter, Calendar, FileText, ChevronRight, X, GitCompare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';
import { getStatusColor, formatDate, cn, truncate } from '@/lib/utils';
import type { Regulation } from '@/types';

export default function RegulationLibraryPage() {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedReg, setSelectedReg] = useState<Regulation | null>(null);

  const categories = ['All', 'Listing', 'Insider Trading', 'Corporate Actions', 'Takeover', 'Mutual Funds'];

  useEffect(() => {
    fetchRegulations();
  }, []);

  const fetchRegulations = async () => {
    try {
      setLoading(true);
      const res = await api.regulations.list();
      setRegulations(res);
    } catch (error) {
      console.error('Failed to fetch regulations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRegulations = regulations.filter(reg => {
    const matchesSearch = reg.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          reg.regulation_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || reg.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-surface-900 dark:text-white flex items-center gap-2">
            Regulation Library
            <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 ml-2">
              {regulations.length} Total
            </span>
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            Browse, search, and analyze all SEBI regulations and circulars.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-surface-800 p-4 rounded-2xl border border-surface-200 dark:border-surface-700 shadow-sm">
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-surface-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10 bg-surface-50 dark:bg-surface-900/50"
            placeholder="Search by title, number, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                selectedCategory === cat 
                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                  : "text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-700"
              )}
            >
              {cat}
            </button>
          ))}
          
          <div className="h-6 w-px bg-surface-200 dark:bg-surface-700 mx-2" />
          
          <button className="p-2 text-surface-500 hover:bg-surface-100 rounded-lg dark:hover:bg-surface-700 transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="glass-card h-64 animate-pulse bg-surface-100 dark:bg-surface-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRegulations.map((reg, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={reg.id}
              onClick={() => setSelectedReg(reg)}
              className="glass-card-hover p-5 flex flex-col cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded-md">
                  {reg.regulation_number}
                </span>
                <span className={cn("badge", getStatusColor(reg.status))}>
                  {reg.status.toUpperCase()}
                </span>
              </div>
              
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white leading-tight mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {reg.title}
              </h3>
              
              <p className="text-sm text-surface-500 dark:text-surface-400 mb-4 flex-1">
                {truncate(reg.summary || '', 120)}
              </p>
              
              <div className="pt-4 border-t border-surface-100 dark:border-surface-700/50 flex items-center justify-between text-xs text-surface-500 dark:text-surface-400">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {reg.effective_date ? formatDate(reg.effective_date) : 'N/A'}
                </div>
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  {reg.category}
                </div>
              </div>
            </motion.div>
          ))}
          
          {filteredRegulations.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <FileText className="w-12 h-12 text-surface-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-surface-900 dark:text-white">No regulations found</h3>
              <p className="text-surface-500">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      )}

      {/* Slide-over detail panel */}
      <AnimatePresence>
        {selectedReg && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-surface-900/20 backdrop-blur-sm z-40"
            onClick={() => setSelectedReg(null)}
          />
        )}
        {selectedReg && (
            <motion.div
              key="panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white dark:bg-surface-900 shadow-2xl z-50 flex flex-col border-l border-surface-200 dark:border-surface-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900/50">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-primary-600 bg-primary-50 dark:bg-primary-900/30 dark:text-primary-400 px-2.5 py-1 rounded-md">
                    {selectedReg.regulation_number}
                  </span>
                  <span className={cn("badge", getStatusColor(selectedReg.status))}>
                    {selectedReg.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition-colors" title="Compare">
                    <GitCompare className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setSelectedReg(null)}
                    className="p-2 text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-surface-900 dark:text-white mb-3">
                    {selectedReg.title}
                  </h2>
                  <p className="text-surface-600 dark:text-surface-300 leading-relaxed">
                    {selectedReg.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                    <p className="text-xs text-surface-500 mb-1 font-medium uppercase tracking-wider">Effective Date</p>
                    <p className="text-sm font-semibold text-surface-900 dark:text-white">
                      {selectedReg.effective_date ? formatDate(selectedReg.effective_date) : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                    <p className="text-xs text-surface-500 mb-1 font-medium uppercase tracking-wider">Category</p>
                    <p className="text-sm font-semibold text-surface-900 dark:text-white">{selectedReg.category}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4 border-b border-surface-200 dark:border-surface-800 pb-2">
                    Key Obligations
                  </h3>
                  <ul className="space-y-3">
                    {(Array.isArray(selectedReg.obligations) ? selectedReg.obligations : []).map((obl, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-surface-700 dark:text-surface-300 bg-surface-50/50 dark:bg-surface-800/30 p-3 rounded-lg">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                        <span>{typeof obl === 'string' ? obl : JSON.stringify(obl)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4 border-b border-surface-200 dark:border-surface-800 pb-2">
                    Deadlines
                  </h3>
                  <ul className="space-y-3">
                    {(Array.isArray(selectedReg.deadlines) ? selectedReg.deadlines : []).map((dl: any, i) => (
                      <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30">
                        <Calendar className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-surface-900 dark:text-white">{typeof dl === 'object' && dl !== null ? dl.description : String(dl)}</p>
                          <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">{typeof dl === 'object' && dl !== null ? dl.date : ''}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4 border-b border-surface-200 dark:border-surface-800 pb-2">
                    Penalties
                  </h3>
                  <ul className="space-y-2 text-sm text-surface-700 dark:text-surface-300">
                    {(Array.isArray(selectedReg.penalties) ? selectedReg.penalties : []).map((pen, i) => (
                      <li key={i} className="flex items-start gap-2">
                         <span className="text-red-500 font-bold shrink-0">•</span>
                         <span>{typeof pen === 'string' ? pen : JSON.stringify(pen)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
