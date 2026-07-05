import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle, Calendar, AlertTriangle, Building, File, Upload, Save, FilePlus, Rocket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { getStatusColor, cn } from '@/lib/utils';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [parsedRegulation, setParsedRegulation] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
  });

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError(null);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.regulations.upload(formData);
      
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setParsedRegulation(response);
        setUploading(false);
      }, 500);
    } catch (err: any) {
      clearInterval(interval);
      const detail = err.response?.data?.detail;
      let errorMsg = 'Failed to upload and parse regulation.';
      if (typeof detail === 'string') {
        errorMsg = detail;
      } else if (Array.isArray(detail)) {
        errorMsg = detail.map((d: any) => typeof d === 'object' ? (d.msg || JSON.stringify(d)) : String(d)).join('; ');
      } else if (detail && typeof detail === 'object') {
        errorMsg = detail.msg || JSON.stringify(detail);
      }
      setError(errorMsg);
      setUploading(false);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setFile(null);
    setParsedRegulation(null);
    setProgress(0);
    setError(null);
  };

  // Helper to safely convert any value to a displayable string
  const safeString = (val: any): string => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val;
    return JSON.stringify(val);
  };

  // Helper to safely get an array from a field
  const safeArray = (val: any): any[] => {
    if (Array.isArray(val)) return val;
    return [];
  };

  // Safe accessors for parsedRegulation
  const regNumber = parsedRegulation?.regulation_number || 'UNKNOWN';
  const regCategory = parsedRegulation?.category || 'General';
  const regStatus = parsedRegulation?.status || 'draft';
  const regTitle = parsedRegulation?.title || 'Untitled Regulation';
  const regSummary = parsedRegulation?.summary || 'No summary available.';
  const obligations = safeArray(parsedRegulation?.obligations);
  const deadlines = safeArray(parsedRegulation?.deadlines);
  const penalties = safeArray(parsedRegulation?.penalties);
  const affectedEntities = safeArray(parsedRegulation?.affected_entities);
  const departments = safeArray(parsedRegulation?.departments);
  const requiredDocs = safeArray(parsedRegulation?.required_documents);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-surface-900 dark:text-white">Upload Regulation</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-1">
          Upload SEBI circulars, master directions, or notifications to automatically extract obligations.
        </p>
      </div>

      {!parsedRegulation ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {error && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-2xl p-12 transition-all duration-200 ease-in-out cursor-pointer flex flex-col items-center justify-center min-h-[400px]",
              isDragActive 
                ? "border-primary-500 bg-primary-50 dark:bg-primary-900/10" 
                : "border-surface-300 dark:border-surface-700 hover:border-primary-400 hover:bg-surface-50 dark:hover:bg-surface-800/50"
            )}
          >
            <input {...getInputProps()} />
            
            <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mb-6">
              <UploadCloud className="w-10 h-10" />
            </div>
            
            <h3 className="text-xl font-semibold mb-2 text-surface-900 dark:text-white">
              {isDragActive ? 'Drop the file here' : 'Drag & drop your regulation file here'}
            </h3>
            
            <p className="text-surface-500 dark:text-surface-400 mb-8 text-center max-w-sm">
              Supports PDF, DOCX, and TXT files up to 20MB. The AI engine will automatically parse the document.
            </p>
            
            <button className="btn-secondary flex items-center gap-2" type="button">
              <FilePlus className="w-4 h-4" />
              Browse Files
            </button>
          </div>

          {file && (
            <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-medium text-surface-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">{file.name}</h4>
                  <p className="text-xs text-surface-500 dark:text-surface-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>

              <div className="flex-1 max-w-md w-full px-4">
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-surface-500 font-medium">
                      <span>Analyzing with AI...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-primary-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleUpload}
                disabled={uploading}
                className={cn(
                  "btn-primary flex items-center gap-2 justify-center whitespace-nowrap",
                  uploading && "opacity-70 cursor-not-allowed"
                )}
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Process Document
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-6 h-6" />
              <h2 className="text-lg font-semibold text-surface-900 dark:text-white">Document Parsed Successfully</h2>
            </div>
            <div className="flex gap-3">
              <button onClick={handleReset} className="btn-secondary">Upload Another</button>
              <button 
                className="btn-primary flex items-center gap-2"
                onClick={() => navigate(`/mission-control?regId=${parsedRegulation?.id}`)}
              >
                <Rocket className="w-4 h-4" />
                Analyze in Mission Control
              </button>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-900/50">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                  {regNumber}
                </span>
                <span className="badge bg-surface-200 text-surface-700 dark:bg-surface-700 dark:text-surface-300">
                  {regCategory}
                </span>
                <span className={getStatusColor(regStatus)}>
                  {regStatus.toUpperCase()}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-surface-900 dark:text-white mb-2">
                {regTitle}
              </h3>
              <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
                {regSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 bg-white dark:bg-surface-800">
              {/* Obligations */}
              <div className="space-y-4 col-span-1 md:col-span-2 lg:col-span-1">
                <h4 className="flex items-center gap-2 font-semibold text-surface-900 dark:text-white">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Key Obligations
                </h4>
                <ul className="space-y-3">
                  {obligations.map((obl: any, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-surface-600 dark:text-surface-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{safeString(obl)}</span>
                    </li>
                  ))}
                  {obligations.length === 0 && (
                    <p className="text-sm text-surface-400 italic">No obligations extracted.</p>
                  )}
                </ul>
              </div>

              {/* Deadlines */}
              <div className="space-y-4">
                <h4 className="flex items-center gap-2 font-semibold text-surface-900 dark:text-white">
                  <Calendar className="w-4 h-4 text-amber-500" />
                  Deadlines
                </h4>
                <ul className="space-y-3">
                  {deadlines.map((dl: any, i: number) => (
                    <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-900/50">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-surface-900 dark:text-white">
                          {typeof dl === 'object' && dl !== null ? (dl.description || safeString(dl)) : safeString(dl)}
                        </p>
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
                          {typeof dl === 'object' && dl !== null ? (dl.date || '') : ''}
                        </p>
                      </div>
                    </li>
                  ))}
                  {deadlines.length === 0 && (
                    <p className="text-sm text-surface-400 italic">No deadlines identified.</p>
                  )}
                </ul>
              </div>

              {/* Penalties & Meta */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 font-semibold text-surface-900 dark:text-white">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    Penalties
                  </h4>
                  <ul className="space-y-2">
                    {penalties.map((pen: any, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-surface-600 dark:text-surface-300">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                        <span>{safeString(pen)}</span>
                      </li>
                    ))}
                    {penalties.length === 0 && (
                      <p className="text-sm text-surface-400 italic">No penalties stated.</p>
                    )}
                  </ul>
                </div>

                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 font-semibold text-surface-900 dark:text-white">
                    <Building className="w-4 h-4 text-blue-500" />
                    Affected Entities & Depts
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {affectedEntities.map((ent: any, i: number) => (
                      <span key={`ent-${i}`} className="badge bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-300">
                        {safeString(ent)}
                      </span>
                    ))}
                    {departments.map((dep: any, i: number) => (
                      <span key={`dep-${i}`} className="badge bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {safeString(dep)}
                      </span>
                    ))}
                    {affectedEntities.length === 0 && departments.length === 0 && (
                      <p className="text-sm text-surface-400 italic">None identified.</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 font-semibold text-surface-900 dark:text-white">
                    <File className="w-4 h-4 text-emerald-500" />
                    Required Documents
                  </h4>
                  <ul className="space-y-2">
                    {requiredDocs.map((doc: any, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-surface-600 dark:text-surface-300">
                        <FileText className="w-4 h-4 shrink-0 text-surface-400" />
                        <span>{safeString(doc)}</span>
                      </li>
                    ))}
                    {requiredDocs.length === 0 && (
                      <p className="text-sm text-surface-400 italic">No documents listed.</p>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
