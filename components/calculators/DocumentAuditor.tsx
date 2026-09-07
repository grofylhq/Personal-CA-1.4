import React, { useState } from 'react';
import { 
  Upload, FileText, CheckCircle2, AlertTriangle, AlertCircle, 
  Sparkles, ShieldCheck, RefreshCw, ZoomIn, ZoomOut, Eye,
  ArrowRight, FileSpreadsheet, Lock, HelpCircle
} from 'lucide-react';

interface AuditSummary {
  overallHealth: string;
  totalCredits: number;
  totalDebits: number;
  totalTaxLiability: number;
}

interface Discrepancy {
  date: string;
  description: string;
  amount: number;
  status: 'MATCHED' | 'MISMATCH' | 'MISSING';
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  note: string;
}

interface ComplianceFlag {
  section: string;
  issue: string;
  remediation: string;
}

interface AuditReport {
  summary: AuditSummary;
  discrepancies: Discrepancy[];
  compliance_flags: ComplianceFlag[];
  fileUri?: string;
  cacheName?: string;
}

const DocumentAuditor: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [activeTab, setActiveTab] = useState<'discrepancies' | 'compliance'>('discrepancies');
  const [selectedDiscrepancy, setSelectedDiscrepancy] = useState<number | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processFile = (selectedFile: File) => {
    if (selectedFile.type !== 'application/pdf') {
      setError('Please upload a valid PDF document.');
      return;
    }
    setError(null);
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setBase64Data(base64);
    };
    reader.onerror = () => {
      setError('Failed to read document data.');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerAudit = async () => {
    if (!base64Data || !file) return;

    setIsLoading(true);
    setError(null);
    setSelectedDiscrepancy(null);

    try {
      const response = await fetch('/api/audit-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          base64Data,
          fileName: file.name,
          mimeType: file.type,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Statutory auditing failed. Please check your credentials or document size.');
      }

      setReport(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during document processing.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: Discrepancy['status']) => {
    switch (status) {
      case 'MATCHED':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-black tracking-wider uppercase">
            <CheckCircle2 size={10} /> Matched
          </span>
        );
      case 'MISMATCH':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[9px] font-black tracking-wider uppercase">
            <AlertTriangle size={10} /> Mismatch
          </span>
        );
      case 'MISSING':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[9px] font-black tracking-wider uppercase">
            <AlertCircle size={10} /> Compliance Risk
          </span>
        );
      default:
        return null;
    }
  };

  const getRiskColor = (risk: Discrepancy['risk_level']) => {
    switch (risk) {
      case 'HIGH': return 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/5';
      case 'MEDIUM': return 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5';
      case 'LOW': return 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
      default: return 'text-slate-500 border-slate-200';
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (isLoading) {
    return (
    <div className="space-y-6 max-w-6xl mx-auto p-1 text-slate-800 dark:text-slate-200">
        <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-12 text-center max-w-md mx-auto shadow-sm flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-100 dark:border-white/5 border-t-brand-500 animate-spin" />
            <ShieldCheck size={20} className="text-brand-500 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-950 dark:text-white">Executing Forensic Reconciliation</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-xs mx-auto leading-relaxed font-medium">
              Activating AI Document parsing. Preserving table dimensions, auditing CASH u/s 40A(3), checking TDS deductibility, and performing ledger cross-referencing...
            </p>
          </div>
          <div className="w-full bg-slate-50 dark:bg-slate-950 rounded-xl p-3 border border-slate-100 dark:border-white/5">
            <div className="flex items-center justify-between text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">
              <span>Status</span>
              <span className="text-brand-500">Context Caching Enabled</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
    <div className="space-y-6 max-w-6xl mx-auto p-1 text-slate-800 dark:text-slate-200">
        <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-8 text-center max-w-2xl mx-auto shadow-sm space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">Forensic Document Auditor</h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium max-w-md mx-auto mt-1 leading-relaxed">
              Upload bank statements, statutory GST ledgers, or GSTR-2B PDFs for automatic table reconstruction, discrepancy identification, and direct tax compliance audits.
            </p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-all ${
              file 
                ? 'border-brand-500 bg-brand-50/10 dark:bg-brand-500/5' 
                : 'border-slate-200 dark:border-white/5 hover:border-brand-500/50 bg-slate-50/50 dark:bg-slate-950/25'
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              id="pdf-upload"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="pdf-upload" className="cursor-pointer block space-y-3">
              <Upload className="mx-auto text-slate-400 dark:text-slate-600 animate-bounce" size={32} />
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {file ? file.name : 'Drag & drop bank / tax PDF here, or click to select'}
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Supports PDF formats up to 10MB</p>
            </label>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-500/15 border border-rose-500/20 text-rose-500 text-xs font-medium text-left">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 justify-center pt-2">
            <button
              onClick={triggerAudit}
              disabled={!file}
              className="w-full sm:w-auto px-6 py-3.5 bg-brand-600 dark:bg-brand-500 text-white dark:text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:opacity-95 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-md shrink-0"
            >
              <Sparkles size={14} /> Initialize Forensic Audit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Underneath here, report is guaranteed to be non-null!
  const handleResetInputs = () => {
    setFile(null);
    setBase64Data(null);
    setIsLoading(false);
    setReport(null);
    setError(null);
    setZoom(100);
    setActiveTab('discrepancies');
    setSelectedDiscrepancy(null);
  };

    return (
    <div className="space-y-6 max-w-6xl mx-auto p-1 text-slate-800 dark:text-slate-200">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
        
        {/* LEFT PANEL: PDF Viewer (Simulated High Fidelity Workspace Document Stage) */}
        <div className="lg:col-span-5 flex flex-col bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden min-h-[500px]">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-[#080808] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FileText size={16} className="text-brand-500 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-white truncate" title={file?.name}>
                {file?.name || 'Document.pdf'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setZoom(Math.max(50, zoom - 10))} 
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <ZoomOut size={12} />
              </button>
              <span className="text-[9px] font-mono text-slate-400 font-bold w-8 text-center">{zoom}%</span>
              <button 
                onClick={() => setZoom(Math.min(150, zoom + 10))}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <ZoomIn size={12} />
              </button>
            </div>
          </div>

          {/* Document Sheet Area */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar flex items-start justify-center bg-slate-100 dark:bg-neutral-900/40">
            <div 
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center', transition: 'transform 0.2s' }}
              className="w-full max-w-md bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-2xl shadow-md p-6 font-mono text-[9px] text-slate-600 dark:text-slate-400 space-y-4"
            >
              {/* Simulated Paper Header */}
              <div className="border-b border-slate-100 dark:border-white/5 pb-4 text-center space-y-1">
                <div className="text-[11px] font-bold tracking-tight text-slate-800 dark:text-white uppercase">STATUTORY TRANSACTION REPORT</div>
                <div className="text-[8px] text-slate-400">PAGE 1 OF 2 • AUDITED ON FINANCE_ACT_2026</div>
              </div>

              {/* Simulated Ledger Table Structure */}
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-1 font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-white/10 pb-1.5 uppercase">
                  <div className="col-span-3">Date</div>
                  <div className="col-span-6">Particulars / Description</div>
                  <div className="col-span-3 text-right">Amount (₹)</div>
                </div>

                {report.discrepancies.map((item, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setSelectedDiscrepancy(idx)}
                    className={`grid grid-cols-12 gap-1 py-1.5 border-b border-slate-100 dark:border-white/5 cursor-pointer transition-all rounded px-1 -mx-1 ${
                      selectedDiscrepancy === idx 
                        ? 'bg-brand-500/10 border-brand-500/30' 
                        : 'hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="col-span-3">{item.date}</div>
                    <div className="col-span-6 truncate font-medium text-slate-800 dark:text-slate-300">{item.description}</div>
                    <div className="col-span-3 text-right font-semibold text-slate-900 dark:text-white">{formatCurrency(item.amount)}</div>
                  </div>
                ))}

                <div className="pt-2 text-center text-[8px] text-slate-400">
                  [+++ END OF EXTRACTED TABLE STRUCTURE +++]
                </div>
              </div>

              {/* Simulated Metadata Block */}
              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl space-y-1 text-slate-500 border border-slate-100 dark:border-white/5">
                <div className="font-bold text-[8px] uppercase tracking-wider text-slate-400">Metadata Extraction</div>
                <div>Doc Type: {file?.type || 'application/pdf'}</div>
                <div>File Size: {((file?.size || 0)/1024).toFixed(1)} KB</div>
                {report.fileUri && (
                  <div className="truncate text-brand-500 select-all">Audit ID: {report.fileUri.split('/').pop()}</div>
                )}
              </div>
            </div>
          </div>

          {/* Document Controls */}
          <div className="p-3 bg-white dark:bg-[#080808] border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
            <button 
              onClick={handleResetInputs}
              className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
            >
              Reset Inputs
            </button>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">AI parsing preserved</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Audit Findings, Risk Logs & Compliance Remediation */}
        <div className="lg:col-span-7 flex flex-col bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-sm space-y-6">
          
          {/* Summary KPI Block */}
          <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-100 dark:border-white/5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-brand-500" /> Audit Executive Summary
            </h4>
            <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-300">
              {report.summary.overallHealth}
            </p>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200/50 dark:border-white/5">
              <div className="space-y-0.5">
                <div className="text-[8px] font-black uppercase tracking-wider text-slate-400">Total Credits</div>
                <div className="text-xs md:text-sm font-black text-emerald-500">{formatCurrency(report.summary.totalCredits)}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[8px] font-black uppercase tracking-wider text-slate-400">Total Debits</div>
                <div className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-200">{formatCurrency(report.summary.totalDebits)}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[8px] font-black uppercase tracking-wider text-slate-400">Tax Liability</div>
                <div className="text-xs md:text-sm font-black text-rose-500">{formatCurrency(report.summary.totalTaxLiability)}</div>
              </div>
            </div>
          </div>

          {/* Tab Controllers */}
          <div className="flex border-b border-slate-100 dark:border-white/5 pb-0.5">
            <button
              onClick={() => setActiveTab('discrepancies')}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 -mb-px ${
                activeTab === 'discrepancies'
                  ? 'border-brand-500 text-slate-900 dark:text-white font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Discrepancy Matrix ({report.discrepancies.length})
            </button>
            <button
              onClick={() => setActiveTab('compliance')}
              className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 -mb-px ${
                activeTab === 'compliance'
                  ? 'border-brand-500 text-slate-900 dark:text-white font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Statutory Gaps ({report.compliance_flags.length})
            </button>
          </div>

          {/* Tab content area */}
          <div className="flex-1 overflow-y-auto max-h-[350px] custom-scrollbar pr-1">
            
            {activeTab === 'discrepancies' ? (
              <div className="space-y-3">
                {report.discrepancies.map((item, idx) => (
                  <div 
                    key={idx}
                    onClick={() => setSelectedDiscrepancy(selectedDiscrepancy === idx ? null : idx)}
                    className={`p-4 border rounded-2xl transition-all cursor-pointer ${
                      selectedDiscrepancy === idx 
                        ? 'bg-slate-50 dark:bg-white/5 border-brand-500/50' 
                        : 'bg-slate-50/30 dark:bg-white/5 border-slate-100 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[9px] font-mono font-bold text-slate-400">{item.date}</span>
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{item.description}</h5>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-black text-slate-950 dark:text-white">{formatCurrency(item.amount)}</span>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>

                    {/* Dropdown Audit observations */}
                    {selectedDiscrepancy === idx && (
                      <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/5 space-y-3 animate-slide-down">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Risk Assessment:</span>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border uppercase tracking-widest ${getRiskColor(item.risk_level)}`}>
                            {item.risk_level} Risk
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Auditor Insight:</span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                            {item.note}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {report.compliance_flags.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-4 border border-rose-500/10 bg-rose-500/5 dark:bg-rose-500/5 rounded-2xl space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-[9px] font-black uppercase tracking-widest">
                        {item.section}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statutory Flag</span>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-[9px] font-black uppercase tracking-wider text-rose-500">Noted Gaps:</span>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                        {item.issue}
                      </p>
                    </div>

                    <div className="space-y-1 bg-white/50 dark:bg-black/40 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                      <span className="text-[9px] font-black uppercase tracking-wider text-brand-500 flex items-center gap-1">
                        <Sparkles size={10} /> Remediation & Defense Strategy:
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                        {item.remediation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Dock */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#0c0c0c]">
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold text-center sm:text-left">
              Select discrepancies to review their insights, or re-run anytime.
            </div>
            <button 
              onClick={triggerAudit}
              disabled={isLoading}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-50 text-white dark:text-black rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <RefreshCw size={10} /> Re-run Reconciliation
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DocumentAuditor;
