import React, { useState, useMemo, useEffect } from 'react';
import { 
  Upload, FileText, CheckCircle2, AlertTriangle, AlertCircle, 
  Sparkles, ShieldCheck, RefreshCw, ZoomIn, ZoomOut, Eye,
  ArrowRight, Download, Search, CheckSquare, Square,
  Building2, Receipt, Scale, ExternalLink, HelpCircle,
  FileCode, Layers, Info
} from 'lucide-react';
import { getAuthHeaders } from '../../services/database';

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

interface DocumentAuditorProps {
  onConsultPathway?: (prompt: string) => void;
}

// Sample pre-configured datasets for instant testing
const SAMPLE_DATASETS = [
  {
    id: 'bank_statement',
    name: 'Corporate Bank Statement',
    subtitle: 'HDFC Bank - Apex Logistics Pvt Ltd',
    badge: 'Section 40A(3) & 194C',
    icon: Building2,
    fileName: 'Apex_Logistics_HDFC_Statement_Q3.pdf',
    textContent: `HDFC BANK CURRENT ACCOUNT STATEMENT - APEX LOGISTICS PVT LTD
Account No: 50200048192841 | IFSC: HDFC0000240 | Period: 01-Oct-2025 to 31-Dec-2025

Txn Date   | Description / Particulars                     | Chq/Ref No   | Debit (₹)   | Credit (₹)    | Balance (₹)
02-10-2025 | Inward NEFT from Tata Motors Ltd - Freight     | TATA982138   | -           | 14,50,000.00  | 21,30,000.00
10-10-2025 | Cash withdrawal self bearer cheque for depot   | CHQ-402911   | 48,000.00   | -             | 20,82,000.00
18-10-2025 | Payment to Fleet Master Transporters (Contract)| NEFT-992140  | 1,80,000.00 | -             | 19,02,000.00
25-10-2025 | Payment to MicroPack India (MSME UDYAM-MH-01)  | IMPS-881204  | 95,000.00   | -             | 18,07,000.00
05-11-2025 | Management consulting fee to S. Sharma         | NEFT-441209  | 75,000.00   | -             | 17,32,000.00
15-11-2025 | GST Challan Payment PMT-06 (GSTIN27AABC1234F)  | CPIN-889102  | 1,12,000.00 | -             | 16,20,000.00
28-11-2025 | Cash purchase of office furniture & fittings   | CASH-VCH-81  | 35,000.00   | -             | 15,85,000.00
08-12-2025 | Inward NEFT from Mahindra Logistics - Clearing | MAH-771920   | -           | 8,90,000.00   | 24,75,000.00
15-12-2025 | Payment to Advocate R. K. Agarwal - Legal Fee  | NEFT-112093  | 60,000.00   | -             | 24,15,000.00
22-12-2025 | Delayed vendor settlement - packaging material | RTGS-551902  | 1,45,000.00 | -             | 22,70,000.00`
  },
  {
    id: 'gstr2b_purchase',
    name: 'GSTR-2B vs Books ITC Register',
    subtitle: 'Input Tax Credit Reconciliation',
    badge: 'Section 16(4) & RCM',
    icon: Receipt,
    fileName: 'GSTR2B_Purchase_Recon_FY2526.pdf',
    textContent: `GSTR-2B vs PURCHASE REGISTER STATUTORY RECONCILIATION
Entity: ZENITH TECH SYSTEMS PVT LTD | GSTIN: 27AABCT9981K1ZT | Tax Period: FY 2025-26 Q3

Inv Date   | Supplier Name & GSTIN                   | Invoice No  | Invoice Value | Eligible ITC | Status in GSTR-2B
04-10-2025 | CloudFlare India Pvt Ltd (27AACCC1122D) | INV-99120   | ₹4,72,000     | ₹72,000      | Auto-Populated (Matched)
12-10-2025 | Apex Hardware Suppliers (27AAACH4455E)  | INV-0418    | ₹2,36,000     | ₹36,000      | Missing in 2B (GSTR-1 Default)
19-10-2025 | Precision Security Services (27BBBPS119)| INV-8812    | ₹1,18,000     | ₹18,000      | RCM Applicable - Unpaid
02-11-2025 | Metro Print Logistics (27AABCM7788P)    | INV-1049    | ₹88,500       | ₹13,500      | Value Mismatch (Book ₹18k)
18-11-2025 | Nova Tech Solutions (27AAACN5522F)      | INV-3391    | ₹6,49,000     | ₹99,000      | Matched in GSTR-2B
25-11-2025 | Delta Marketing Associates              | CASH-BILL   | ₹65,000       | ₹0           | Cash Purchase (No GSTIN)`
  },
  {
    id: 'msme_cash_ledger',
    name: 'MSME & Vendor Aging Ledger',
    subtitle: 'Section 43B(h) & Section 40A(3)',
    badge: 'Statutory Add-backs',
    icon: Scale,
    fileName: 'Vendor_Aging_MSME_Ledger_2026.pdf',
    textContent: `VENDOR OUTSTANDING & STATUTORY EXPENSE AGING SCHEDULE
Entity: ORION MANUFACTURING LLP | Assessment Year 2026-27

Bill Date  | Vendor Name (Entity Classification)     | Bill Ref   | Amount (₹)   | Days Overdue | Statutory Risk Category
15-08-2025 | QuickMold Dies (Micro Enterprise UDYAM) | QM-4412    | 1,25,000.00  | 68 Days      | Section 43B(h) Disallowance
28-09-2025 | Shree Ram Transport (Cash disbursement) | VCH-882    | 42,000.00    | Paid in Cash | Section 40A(3) 100% Addback
05-10-2025 | TechConsult Systems (Professional Fee)  | TC-109     | 90,000.00    | 45 Days      | Section 194J TDS Default (30%)
12-11-2025 | Precision Tools (Small Enterprise)      | PT-8821    | 2,10,000.00  | 52 Days      | Section 43B(h) Mandatory Add-back
20-11-2025 | Global Freight Express (NEFT Paid)      | GFE-409    | 1,60,000.00  | Current      | Reconciled with GSTR-2B`
  }
];

export const DocumentAuditor: React.FC<DocumentAuditorProps> = ({ onConsultPathway }) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [auditStep, setAuditStep] = useState<string>('Reading document...');
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [activeTab, setActiveTab] = useState<'discrepancies' | 'compliance' | 'checklist'>('discrepancies');
  const [selectedDiscrepancy, setSelectedDiscrepancy] = useState<number | null>(null);
  const [stageView, setStageView] = useState<'preview' | 'ledger'>('preview');
  const [filterRisk, setFilterRisk] = useState<'ALL' | 'HIGH' | 'MISMATCH' | 'MATCHED' | 'MISSING'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [remediatedIds, setRemediatedIds] = useState<Record<number, boolean>>({});

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const processSelectedFile = (selectedFile: File) => {
    setError(null);
    setFile(selectedFile);

    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setFileUrl(objectUrl);

    // Read file
    const reader = new FileReader();
    const isTextFile = selectedFile.type.includes('text') || selectedFile.type.includes('csv') || selectedFile.name.endsWith('.txt') || selectedFile.name.endsWith('.csv');
    
    if (isTextFile) {
      reader.onload = () => {
        const text = reader.result as string;
        setTextContent(text);
        const base64 = btoa(unescape(encodeURIComponent(text)));
        setBase64Data(base64);
      };
      reader.readAsText(selectedFile);
    } else {
      reader.onload = () => {
        const fullResult = reader.result as string;
        const base64 = fullResult.split(',')[1] || fullResult;
        setBase64Data(base64);
        setTextContent('');
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const loadSampleDataset = (sample: typeof SAMPLE_DATASETS[0]) => {
    setError(null);
    setTextContent(sample.textContent);
    const blob = new Blob([sample.textContent], { type: 'text/plain' });
    const mockFile = new File([blob], sample.fileName, { type: 'text/plain' });
    setFile(mockFile);
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFileUrl(URL.createObjectURL(blob));
    setBase64Data(btoa(unescape(encodeURIComponent(sample.textContent))));
  };

  const triggerAudit = async () => {
    if (!file && !textContent) {
      setError('Please select or upload a financial document or load a sample scenario.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSelectedDiscrepancy(null);
    setAuditStep('Ingesting document data stream...');

    const stepInterval = setInterval(() => {
      setAuditStep(prev => {
        if (prev.includes('Ingesting')) return 'Reconstructing arithmetical ledger table...';
        if (prev.includes('Reconstructing')) return 'Cross-auditing Section 40A(3), 194C/J TDS & Section 43B(h)...';
        if (prev.includes('Cross-auditing')) return 'Synthesizing statutory risk dossier & defense strategy...';
        return 'Finalizing forensic verification...';
      });
    }, 1200);

    try {
      const response = await fetch('/api/audit-document', {
        method: 'POST',
        credentials: 'same-origin',
        headers: getAuthHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          base64Data,
          fileName: file?.name || 'document.pdf',
          mimeType: file?.type || 'application/pdf',
          textContent: textContent || undefined
        }),
      });

      clearInterval(stepInterval);
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        const text = await response.text().catch(() => '');
        throw new Error(text.length > 0 ? text.slice(0, 150) : `Statutory auditing service error (status ${response.status})`);
      }
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Statutory auditing failed. Please check your credentials or document size.');
      }

      setReport(data);
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err.message || 'An unexpected error occurred during document processing.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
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
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[9px] font-black tracking-wider uppercase">
            <AlertTriangle size={10} /> Mismatch
          </span>
        );
      case 'MISSING':
        return (
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[9px] font-black tracking-wider uppercase">
            <AlertCircle size={10} /> Unverified
          </span>
        );
      default:
        return null;
    }
  };

  const getRiskColor = (risk: Discrepancy['risk_level']) => {
    switch (risk) {
      case 'HIGH': return 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/10';
      case 'MEDIUM': return 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'LOW': return 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      default: return 'text-slate-500 border-slate-200';
    }
  };

  // Filtered discrepancies
  const filteredDiscrepancies = useMemo(() => {
    if (!report?.discrepancies) return [];
    return report.discrepancies.filter((item, idx) => {
      const matchesSearch = searchQuery.trim() === '' || 
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.amount.toString().includes(searchQuery);

      if (!matchesSearch) return false;

      if (filterRisk === 'ALL') return true;
      if (filterRisk === 'HIGH') return item.risk_level === 'HIGH';
      if (filterRisk === 'MISMATCH') return item.status === 'MISMATCH';
      if (filterRisk === 'MATCHED') return item.status === 'MATCHED';
      if (filterRisk === 'MISSING') return item.status === 'MISSING';
      return true;
    });
  }, [report, filterRisk, searchQuery]);

  // Forensic Health Index calculation
  const complianceScore = useMemo(() => {
    if (!report?.discrepancies || report.discrepancies.length === 0) return 90;
    const highRisks = report.discrepancies.filter(d => d.risk_level === 'HIGH').length;
    const mediumRisks = report.discrepancies.filter(d => d.risk_level === 'MEDIUM').length;
    const score = Math.max(25, 100 - (highRisks * 18) - (mediumRisks * 8));
    return score;
  }, [report]);

  // Tax disallowance exposure sum
  const totalExposure = useMemo(() => {
    if (!report?.discrepancies) return 0;
    return report.discrepancies
      .filter(d => d.risk_level === 'HIGH' || d.status === 'MISMATCH')
      .reduce((sum, d) => sum + d.amount, 0);
  }, [report]);

  const handleConsultOnFindings = () => {
    if (!report || !onConsultPathway) return;
    const prompt = `Please provide senior CA statutory advisory on the forensic audit findings for "${file?.name || 'Financial Document'}":\n- Summary: ${report.summary.overallHealth}\n- Total Exposure Identified: ₹${totalExposure.toLocaleString('en-IN')}\n- High-Risk Transactions: ${report.discrepancies.filter(d => d.risk_level === 'HIGH').map(d => `${d.description} (₹${d.amount})`).join(', ')}\n- Statutory Sections Flagged: ${report.compliance_flags.map(f => f.section).join(', ')}.\nWhat is the step-by-step audit defense, rectification protocol, and statutory filing remedy?`;
    onConsultPathway(prompt);
  };

  const handleDraftLegalNoticeDefense = () => {
    if (!report || !onConsultPathway) return;
    const prompt = `Draft a formal statutory defense memorandum / response letter to the Assessing Officer regarding audit observations under Section 40A(3), Section 194C, and Section 43B(h) for "${file?.name || 'Financial Statement'}", citing relevant CBDT circulars, judicial precedents, and factual business justifications.`;
    onConsultPathway(prompt);
  };

  const handleExportJson = () => {
    if (!report) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `forensic_audit_${file?.name ? file.name.replace(/\.[^/.]+$/, "") : "report"}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetInputs = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(null);
    setFileUrl(null);
    setBase64Data(null);
    setTextContent('');
    setIsLoading(false);
    setReport(null);
    setError(null);
    setZoom(100);
    setActiveTab('discrepancies');
    setSelectedDiscrepancy(null);
    setSearchQuery('');
    setFilterRisk('ALL');
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto p-2 text-slate-800 dark:text-slate-200">
        <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-10 text-center shadow-lg flex flex-col items-center justify-center space-y-6 animate-fade-in">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-slate-200 dark:border-white/5 border-t-brand-500 animate-spin" />
            <ShieldCheck size={28} className="text-brand-500 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-2 max-w-md">
            <h4 className="text-sm font-black uppercase tracking-wider text-slate-950 dark:text-white">Executing Forensic Statutory Audit</h4>
            <p className="text-xs text-brand-600 dark:text-brand-400 font-bold animate-pulse">
              {auditStep}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium pt-2">
              Cross-referencing transactions against Section 40A(3) cash limits, TDS rates u/s 194C/194J, MSME 45-day thresholds u/s 43B(h), and GST Input Tax Credit rules.
            </p>
          </div>
          <div className="w-full max-w-sm bg-slate-50 dark:bg-white/5 rounded-2xl p-4 border border-slate-200 dark:border-white/5 text-left space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              <span>Target File</span>
              <span className="text-slate-900 dark:text-white font-mono truncate max-w-[160px]">{file?.name || 'Document'}</span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              <span>Auditor Intelligence Core</span>
              <span className="text-emerald-500">Gemini 3.8 / CA Engine</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Upload & Configuration View
  if (!report) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto p-1 text-slate-800 dark:text-slate-200 animate-fade-in">
        <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/5 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shadow-xs shrink-0">
                <ShieldCheck size={26} />
              </div>
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  Forensic PDF & Document Auditor
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Live Engine
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Multi-page statutory audit, table reconstruction, and tax non-compliance detection for Indian entities.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Scenario Pre-loads */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-500" /> One-Click Statutory Scenarios (Click to Load)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SAMPLE_DATASETS.map((sample) => {
                const IconComponent = sample.icon;
                const isCurrent = file?.name === sample.fileName;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSampleDataset(sample)}
                    className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between group cursor-pointer ${
                      isCurrent
                        ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-500/10 shadow-sm'
                        : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50/60 dark:bg-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="p-2 rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 group-hover:scale-105 transition-transform">
                        <IconComponent size={16} />
                      </div>
                      <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                        {sample.badge}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{sample.name}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5 truncate">{sample.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drag & Drop Upload Zone */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 cursor-pointer transition-all text-center relative ${
              file 
                ? 'border-brand-500 bg-brand-500/5 shadow-inner' 
                : 'border-slate-200 dark:border-white/10 hover:border-brand-500/50 bg-slate-50/40 dark:bg-white/[0.02]'
            }`}
          >
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.xlsx,.txt"
              id="forensic-doc-upload"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="forensic-doc-upload" className="cursor-pointer block space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/10 mx-auto flex items-center justify-center text-slate-500 group-hover:scale-110 shadow-sm transition-transform">
                <Upload size={24} className="text-brand-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {file ? (
                    <span className="text-brand-600 dark:text-brand-400 font-mono flex items-center justify-center gap-1.5">
                      <FileText size={14} /> {file.name}
                    </span>
                  ) : (
                    'Drag & drop financial PDF, bank statement, or ledger here, or click to browse'
                  )}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1">
                  Supports PDF statements, scanned invoices, GSTR-2B exports, and transaction CSVs up to 20MB
                </p>
              </div>
            </label>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold animate-fade-in">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Trigger */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
              <Info size={13} className="text-brand-500 shrink-0" />
              Direct tax, TDS, and GST compliance audit engine u/s 40A(3), 194C/J & 43B(h).
            </div>
            <button
              onClick={triggerAudit}
              disabled={!file && !textContent}
              className="w-full sm:w-auto px-7 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:hover:scale-100 transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer shrink-0"
            >
              <Sparkles size={14} /> Run Forensic Statutory Audit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Audited State View
  return (
    <div className="space-y-6 max-w-7xl mx-auto p-1 text-slate-800 dark:text-slate-200 animate-fade-in">
      
      {/* Top Banner KPI Summary Bar */}
      <div className="bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Audit Verdict: {file?.name || 'Document'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                  complianceScore >= 80 
                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                    : complianceScore >= 60 
                      ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' 
                      : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                }`}>
                  {complianceScore >= 80 ? 'Low Statutory Risk' : complianceScore >= 60 ? 'Moderate Exposure' : 'Immediate Remediation Required'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 line-clamp-1">
                {report.summary.overallHealth}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onConsultPathway && (
              <button
                onClick={handleConsultOnFindings}
                className="px-3.5 py-2 rounded-xl bg-brand-600 dark:bg-brand-500 text-white dark:text-black text-[9px] font-black uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                title="Send findings to Senior CA consultation chat"
              >
                <Sparkles size={12} /> Consult CA
              </button>
            )}
            <button
              onClick={handleExportJson}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 border border-slate-200 dark:border-white/10 cursor-pointer"
              title="Download structured JSON report"
            >
              <Download size={12} /> Export Dossier
            </button>
            <button
              onClick={handleResetInputs}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
              title="Auditor Reset"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* 4 Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-white/5">
          <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200/80 dark:border-white/5">
            <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Total Credits</span>
            <p className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
              {formatCurrency(report.summary.totalCredits)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200/80 dark:border-white/5">
            <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Total Debits</span>
            <p className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200 mt-0.5">
              {formatCurrency(report.summary.totalDebits)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200/80 dark:border-white/5">
            <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Estimated Tax / Exposure</span>
            <p className="text-xs sm:text-sm font-black text-rose-500 mt-0.5">
              {formatCurrency(report.summary.totalTaxLiability || totalExposure)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200/80 dark:border-white/5">
            <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Compliance Health</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs sm:text-sm font-black text-brand-600 dark:text-brand-400 font-mono">
                {complianceScore}/100
              </span>
              <div className="flex-1 h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    complianceScore >= 80 ? 'bg-emerald-500' : complianceScore >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${complianceScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Stage (Document Preview / Table) vs Right Stage (Matrix / Flags) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT PANEL: Document Stage (Live View vs Reconciled Table) */}
        <div className="lg:col-span-6 flex flex-col bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm min-h-[580px]">
          
          {/* Stage Controls */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/5 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-white/10 p-0.5 rounded-xl">
              <button
                onClick={() => setStageView('preview')}
                className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  stageView === 'preview'
                    ? 'bg-white dark:bg-black text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Live Document
              </button>
              <button
                onClick={() => setStageView('ledger')}
                className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  stageView === 'ledger'
                    ? 'bg-white dark:bg-black text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Reconstructed Ledger ({report.discrepancies.length})
              </button>
            </div>

            {stageView === 'preview' && (
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setZoom(Math.max(50, zoom - 10))} 
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut size={13} />
                </button>
                <span className="text-[9px] font-mono text-slate-400 font-bold w-7 text-center">{zoom}%</span>
                <button 
                  onClick={() => setZoom(Math.min(150, zoom + 10))}
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn size={13} />
                </button>
              </div>
            )}
          </div>

          {/* Stage Body */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar flex items-start justify-center bg-slate-50 dark:bg-black/50">
            {stageView === 'preview' ? (
              fileUrl && file?.type === 'application/pdf' ? (
                <iframe 
                  src={fileUrl} 
                  title="Uploaded PDF View" 
                  className="w-full h-[520px] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm"
                />
              ) : fileUrl && file?.type?.startsWith('image/') ? (
                <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }} className="transition-transform">
                  <img src={fileUrl} alt="Document Preview" className="max-w-full rounded-2xl border border-slate-200 dark:border-white/10 shadow-md" />
                </div>
              ) : (
                <div 
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                  className="w-full max-w-lg bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-2xl shadow-md p-5 font-mono text-[10px] text-slate-700 dark:text-slate-300 space-y-3 transition-transform"
                >
                  <div className="border-b border-slate-200 dark:border-white/5 pb-2 flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase">
                    <span>{file?.name || 'Raw Ledger Data'}</span>
                    <span>Statutory Preserved</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-[9px] text-slate-600 dark:text-slate-400 max-h-[440px] overflow-y-auto custom-scrollbar leading-relaxed">
                    {textContent || report.discrepancies.map(d => `${d.date} | ${d.description} | ₹${d.amount.toLocaleString('en-IN')} [${d.status}]`).join('\n')}
                  </pre>
                </div>
              )
            ) : (
              // Reconstructed Ledger Table View
              <div className="w-full space-y-2 font-mono text-[10px]">
                <div className="grid grid-cols-12 gap-1 font-bold text-slate-400 uppercase pb-2 border-b border-slate-200 dark:border-white/10 px-2">
                  <div className="col-span-3">Date</div>
                  <div className="col-span-6">Description / Particulars</div>
                  <div className="col-span-3 text-right">Amount (₹)</div>
                </div>
                <div className="space-y-1 max-h-[460px] overflow-y-auto custom-scrollbar">
                  {report.discrepancies.map((item, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => {
                        setSelectedDiscrepancy(idx);
                        setActiveTab('discrepancies');
                      }}
                      className={`grid grid-cols-12 gap-1 p-2 rounded-xl cursor-pointer transition-all border ${
                        selectedDiscrepancy === idx 
                          ? 'bg-brand-500/10 border-brand-500/40 text-slate-950 dark:text-white' 
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="col-span-3 truncate text-slate-400">{item.date}</div>
                      <div className="col-span-6 truncate font-medium">{item.description}</div>
                      <div className="col-span-3 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(item.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Audit Findings, Matrix & Compliance Flags */}
        <div className="lg:col-span-6 flex flex-col bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-white/10 rounded-3xl p-5 shadow-sm space-y-4">
          
          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-white/5 gap-4">
            <button
              onClick={() => setActiveTab('discrepancies')}
              className={`pb-2.5 text-xs font-black uppercase tracking-wider transition-all border-b-2 -mb-px flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'discrepancies'
                  ? 'border-brand-500 text-slate-950 dark:text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Discrepancies ({report.discrepancies.length})
            </button>
            <button
              onClick={() => setActiveTab('compliance')}
              className={`pb-2.5 text-xs font-black uppercase tracking-wider transition-all border-b-2 -mb-px flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'compliance'
                  ? 'border-brand-500 text-slate-950 dark:text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Statutory Sections ({report.compliance_flags.length})
            </button>
            <button
              onClick={() => setActiveTab('checklist')}
              className={`pb-2.5 text-xs font-black uppercase tracking-wider transition-all border-b-2 -mb-px flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'checklist'
                  ? 'border-brand-500 text-slate-950 dark:text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Remediation Action Plan
            </button>
          </div>

          {/* Tab 1: Discrepancy Matrix */}
          {activeTab === 'discrepancies' && (
            <div className="space-y-3 flex-1 flex flex-col">
              
              {/* Search & Filter Bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search descriptions, amounts, sections..."
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div className="flex items-center gap-1">
                  {(['ALL', 'HIGH', 'MISMATCH', 'MATCHED'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilterRisk(f)}
                      className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                        filterRisk === f
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-black'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
                {filteredDiscrepancies.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs font-medium">
                    No discrepancies matching the active filter criteria.
                  </div>
                ) : (
                  filteredDiscrepancies.map((item, idx) => {
                    const isSelected = selectedDiscrepancy === idx;
                    return (
                      <div 
                        key={idx}
                        onClick={() => setSelectedDiscrepancy(isSelected ? null : idx)}
                        className={`p-3.5 border rounded-2xl transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-brand-50/20 dark:bg-brand-500/5 border-brand-500/50 shadow-xs' 
                            : 'bg-slate-50/40 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <span className="text-[9px] font-mono font-bold text-slate-400">{item.date}</span>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.description}</h5>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="text-xs font-black text-slate-950 dark:text-white">{formatCurrency(item.amount)}</span>
                            {getStatusBadge(item.status)}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/5 space-y-2 animate-slide-down">
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Risk Assessment:</span>
                              <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${getRiskColor(item.risk_level)}`}>
                                {item.risk_level} Risk
                              </span>
                            </div>
                            <div className="bg-white/80 dark:bg-black/40 p-2.5 rounded-xl border border-slate-200/80 dark:border-white/5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                              {item.note}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Compliance Flags */}
          {activeTab === 'compliance' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
              {report.compliance_flags.map((item, idx) => (
                <div 
                  key={idx}
                  className="p-4 border border-rose-500/20 bg-rose-500/5 rounded-2xl space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg text-[9px] font-black uppercase tracking-widest">
                      {item.section}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-400">Statutory Infraction</span>
                  </div>

                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Identified Gap:</span>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {item.issue}
                    </p>
                  </div>

                  <div className="bg-white/70 dark:bg-black/50 p-3 rounded-xl border border-slate-200/60 dark:border-white/5">
                    <span className="text-[9px] font-black uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1 mb-1">
                      <Sparkles size={11} /> Legal & CFO Defense Strategy:
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {item.remediation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Remediation Checklist */}
          {activeTab === 'checklist' && (
            <div className="space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
              <div className="p-3 bg-brand-500/5 border border-brand-500/15 rounded-2xl text-xs text-brand-700 dark:text-brand-300 font-medium">
                Review and track your statutory defense items before filing your audit reports or IT/GST returns.
              </div>
              {report.compliance_flags.map((flag, idx) => {
                const isDone = !!remediatedIds[idx];
                return (
                  <div
                    key={idx}
                    onClick={() => setRemediatedIds(prev => ({ ...prev, [idx]: !prev[idx] }))}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isDone 
                        ? 'bg-emerald-500/5 border-emerald-500/30' 
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0 text-brand-500">
                      {isDone ? <CheckSquare size={16} className="text-emerald-500" /> : <Square size={16} className="text-slate-400" />}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">{flag.section}</span>
                        {isDone && <span className="text-[8px] font-black uppercase text-emerald-500">Verified</span>}
                      </div>
                      <p className={`text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {flag.remediation}
                      </p>
                    </div>
                  </div>
                );
              })}

              {onConsultPathway && (
                <div className="pt-2">
                  <button
                    onClick={handleDraftLegalNoticeDefense}
                    className="w-full py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Scale size={14} /> Draft Legal Defense Memorandum
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quick Footer Action Bar */}
          <div className="pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-400">
            <span>Verified under Finance Act 2026</span>
            <button
              onClick={triggerAudit}
              className="text-brand-600 dark:text-brand-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw size={11} /> Re-run Audit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentAuditor;
