import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, Receipt, Globe, Plus, Trash2, Copy, Check, FileText, 
  Info, ShieldCheck, HelpCircle, Scale, Building, Sparkles,
  Camera, Upload, FileSpreadsheet, Loader2, History, Save, AlertCircle
} from 'lucide-react';
import { FinancialTooltip } from '../FinancialTooltip';
import { formatIndianUnits, clampSafe, LIMITS } from '../../utils/numberLimits';
import { getAuthHeaders } from '../../services/database';

interface GSTItem {
  id: string;
  desc: string;
  price: number;
  qty: number;
  rate: number;
  hsnCode?: string;
}

interface GSTCalculatorProps {
  initialData?: any;
}

// Popular SAC / HSN Codes and GST Rates in India
const GST_RATE_PRESETS = [
  { rate: 5, label: 'Goods / Transport (5%)', desc: 'Household goods, basic foods, rail/cab services' },
  { rate: 12, label: 'Standard Goods / Business (12%)', desc: 'Computers, processed foods, business class air tickets' },
  { rate: 18, label: 'Standard Services / IT (18%)', desc: 'Software development, consulting, legal, hotels, electronics' },
  { rate: 28, label: 'Luxury / Sin Goods (28%)', desc: 'Automobiles, carbonated drinks, high-end hotels' },
  { rate: 0, label: 'Exempt / Nil (0%)', desc: 'Fresh milk, vegetables, books, medical services u/s exemptions' }
];

const GSTCalculator: React.FC<GSTCalculatorProps> = ({ initialData }) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'invoice' | 'composition'>('quick');

  // Quick mode state
  const [amount, setAmount] = useState<number>(initialData?.amount || 0);
  const [rate, setRate] = useState<number>(initialData?.rate || 18);
  const [type, setType] = useState<'exclusive' | 'inclusive'>(initialData?.type || 'exclusive');
  const [isInterState, setIsInterState] = useState<boolean>(false);
  const [isRcm, setIsRcm] = useState<boolean>(false); // Reverse Charge Mechanism
  
  const [result, setResult] = useState<{ 
    net: number; 
    gst: number; 
    cgst: number; 
    sgst: number; 
    igst: number; 
    total: number;
    rcmDutyText?: string;
  } | null>(null);

  // Invoice mode state
  const [invoiceItems, setInvoiceItems] = useState<GSTItem[]>([]);
  const [newItemDesc, setNewItemDesc] = useState<string>('');
  const [newItemPrice, setNewItemPrice] = useState<number>(0);
  const [newItemQty, setNewItemQty] = useState<number>(1);
  const [newItemRate, setNewItemRate] = useState<number>(18);
  const [newItemHsn, setNewItemHsn] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  // OCR Scanner State
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [vendorName, setVendorName] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  
  // Live Camera Stream State
  const [showLiveCamera, setShowLiveCamera] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Saved Invoices History State
  const [savedInvoices, setSavedInvoices] = useState<any[]>([]);

  // Composition Scheme state
  const [annualTurnover, setAnnualTurnover] = useState<number>(0); // 0 default for clean slate
  const [taxpayerCategory, setTaxpayerCategory] = useState<'manufacturer' | 'restaurant' | 'trader_other' | 'service_provider'>('trader_other');

  // Load saved invoices from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('personal_ca_saved_gst_invoices');
      if (saved) {
        setSavedInvoices(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Error reading saved invoices from localStorage:", e);
    }
  }, []);

  const saveInvoicesToStorage = (updatedList: any[]) => {
    setSavedInvoices(updatedList);
    try {
      localStorage.setItem('personal_ca_saved_gst_invoices', JSON.stringify(updatedList));
    } catch (e) {
      console.error("Error writing saved invoices to localStorage:", e);
    }
  };

  const handleResetInputs = () => {
    setAmount(0);
    setRate(18);
    setType('exclusive');
    setIsInterState(false);
    setIsRcm(false);
    setInvoiceItems([]);
    setNewItemDesc('');
    setNewItemPrice(0);
    setNewItemQty(1);
    setNewItemRate(18);
    setNewItemHsn('');
    setAnnualTurnover(0);
    setVendorName('');
    setInvoiceDate('');
    setInvoiceNumber('');
    setScannerError(null);
    stopCamera();
  };

  // OCR Scanner APIs and Stream controllers
  const startCamera = async () => {
    setScannerError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      setShowLiveCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera acquisition failed:", err);
      setScannerError("Camera access was denied or is not available. Please use the 'Upload File' option!");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowLiveCamera(false);
  };

  const captureFrame = async () => {
    if (!videoRef.current) return;
    try {
      setIsScanning(true);
      setScannerError(null);
      
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64Image = dataUrl.split(',')[1];
        
        stopCamera();
        await scanInvoiceAPI(base64Image, 'image/jpeg');
      }
    } catch (err: any) {
      console.error("Capture failed:", err);
      setScannerError("Failed to capture image frame from video stream.");
      setIsScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScannerError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const result = event.target?.result as string;
        if (result) {
          const base64Image = result.split(',')[1];
          await scanInvoiceAPI(base64Image, file.type);
        }
      } catch (err: any) {
        setScannerError("Failed to process uploaded file.");
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const scanInvoiceAPI = async (base64Image: string, mimeType: string) => {
    try {
      const response = await fetch('/api/scan-invoice', {
        method: 'POST',
        credentials: 'same-origin',
        headers: getAuthHeaders({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({ base64Image, mimeType })
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        const text = await response.text().catch(() => '');
        throw new Error(text.length > 0 ? text.slice(0, 150) : 'Invoice scanning returned invalid response format.');
      }

      const resData = await response.json();
      if (resData.success && resData.data) {
        const parsed = resData.data;
        
        const mappedItems: GSTItem[] = (parsed.items || []).map((item: any, idx: number) => ({
          id: `${Date.now()}_${idx}`,
          desc: item.desc || "Scanned Item",
          price: Number(item.price) || 0,
          qty: Number(item.qty) || 1,
          rate: Number(item.rate) || 18,
          hsnCode: item.hsnCode ? String(item.hsnCode) : undefined
        }));

        setInvoiceItems(mappedItems);
        if (parsed.vendorName) setVendorName(parsed.vendorName);
        if (parsed.invoiceDate) setInvoiceDate(parsed.invoiceDate);
        if (parsed.invoiceNumber) setInvoiceNumber(parsed.invoiceNumber);

        if (resData.warning) {
          setScannerError(resData.warning);
        } else {
          setSaveSuccessMessage("Invoice scanned and parsed successfully!");
          setTimeout(() => setSaveSuccessMessage(null), 4000);
        }
      } else {
        setScannerError(resData.error || "Could not extract any clear line items from this image.");
      }
    } catch (err: any) {
      console.error("OCR API error:", err);
      setScannerError("AI Scanning service encountered an error.");
    } finally {
      setIsScanning(false);
    }
  };

  const saveActiveInvoiceToLog = () => {
    if (invoiceItems.length === 0) return;
    
    const activeInvoice = {
      id: Date.now().toString(),
      vendorName: vendorName || 'Self / Standard GST',
      invoiceDate: invoiceDate || new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      invoiceNumber: invoiceNumber || `GST-${Math.floor(Math.random() * 9000 + 1000)}`,
      items: invoiceItems,
      totals: {
        totalNet: totals.totalNet,
        totalGST: totals.totalGST,
        grandTotal: totals.grandTotal
      },
      scannedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedLog = [activeInvoice, ...savedInvoices];
    saveInvoicesToStorage(updatedLog);
    setSaveSuccessMessage("Invoice saved successfully to local compliance logs!");
    setTimeout(() => setSaveSuccessMessage(null), 4000);
  };

  const exportInvoiceToCSV = (items: GSTItem[], meta?: { vendor?: string; date?: string; num?: string }) => {
    if (items.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    
    // Title & Metadata Block
    csvContent += `GST TAX INVOICE COMPLIANCE LOG\n`;
    csvContent += `Vendor/Supplier,${(meta?.vendor || 'Self/Standard').replace(/"/g, '""')}\n`;
    csvContent += `Invoice Date,${meta?.date || 'N/A'}\n`;
    csvContent += `Invoice Number,${meta?.num || 'N/A'}\n`;
    csvContent += `Generated On,${new Date().toLocaleString()}\n`;
    csvContent += `Supply Type,${isInterState ? 'Inter-state (IGST)' : 'Intra-state (CGST + SGST)'}\n\n`;
    
    // Headers
    csvContent += "S.No,Item Description,HSN/SAC Code,Unit Rate (INR),Quantity,GST Rate (%),Taxable Value (Net),CGST Component,SGST Component,IGST Component,Line Total\n";
    
    items.forEach((item, index) => {
      const net = item.price * item.qty;
      const gst = (net * item.rate) / 100;
      const cgst = isInterState ? 0 : gst / 2;
      const sgst = isInterState ? 0 : gst / 2;
      const igst = isInterState ? gst : 0;
      const total = net + gst;
      
      csvContent += `${index + 1},"${item.desc.replace(/"/g, '""')}",${item.hsnCode || 'N/A'},${item.price},${item.qty},${item.rate}%,${net},${cgst},${sgst},${igst},${total}\n`;
    });
    
    // Totals row
    const sumNet = items.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
    const sumGst = items.reduce((acc, curr) => acc + ((curr.price * curr.qty) * curr.rate / 100), 0);
    const sumCgst = isInterState ? 0 : sumGst / 2;
    const sumSgst = isInterState ? 0 : sumGst / 2;
    const sumIgst = isInterState ? sumGst : 0;
    const sumTotal = sumNet + sumGst;
    
    csvContent += `\n`;
    csvContent += `,,,,,Totals,${sumNet},${sumCgst},${sumSgst},${sumIgst},${sumTotal}\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GST_Invoice_${meta?.num || 'record'}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    calculateQuick();
  }, [amount, rate, type, isInterState, isRcm]);

  const calculateQuick = () => {
    let net = 0, gst = 0, total = 0;
    if (type === 'exclusive') {
      net = amount;
      gst = (amount * rate) / 100;
      total = net + gst;
    } else {
      total = amount;
      net = (amount * 100) / (100 + rate);
      gst = total - net;
    }

    const cgst = isInterState || isRcm ? 0 : gst / 2;
    const sgst = isInterState || isRcm ? 0 : gst / 2;
    const igst = isInterState && !isRcm ? gst : 0;

    let rcmDutyText = '';
    if (isRcm) {
      rcmDutyText = `RCM Applies: As a recipient, you must pay ₹${gst.toLocaleString()} directly to the Government on behalf of the supplier. You cannot charge this in your outward invoice, but can claim Input Tax Credit (ITC) if eligible.`;
    }

    setResult({ net, gst, cgst, sgst, igst, total, rcmDutyText });
  };

  const addInvoiceItem = () => {
    if (!newItemDesc.trim() || newItemPrice <= 0) return;
    const item: GSTItem = {
      id: Date.now().toString(),
      desc: newItemDesc,
      price: newItemPrice,
      qty: newItemQty,
      rate: newItemRate,
      hsnCode: newItemHsn.trim() || undefined
    };
    setInvoiceItems([...invoiceItems, item]);
    setNewItemDesc('');
    setNewItemPrice(0);
    setNewItemQty(1);
    setNewItemHsn('');
  };

  const removeInvoiceItem = (id: string) => {
    setInvoiceItems(invoiceItems.filter(item => item.id !== id));
  };

  const getInvoiceTotals = () => {
    let totalNet = 0;
    let totalGST = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;
    let grandTotal = 0;

    invoiceItems.forEach(item => {
      const itemNet = item.price * item.qty;
      const itemGST = (itemNet * item.rate) / 100;
      const itemTotal = itemNet + itemGST;

      totalNet += itemNet;
      totalGST += itemGST;
      if (isInterState) {
        totalIGST += itemGST;
      } else {
        totalCGST += itemGST / 2;
        totalSGST += itemGST / 2;
      }
      grandTotal += itemTotal;
    });

    return { totalNet, totalGST, totalCGST, totalSGST, totalIGST, grandTotal };
  };

  const totals = getInvoiceTotals();

  const handleCopyInvoice = () => {
    const lines = [
      `=== GST TAX INVOICE SUMMARY ===`,
      `Destination: ${isInterState ? 'Inter-state (IGST)' : 'Intra-state (CGST + SGST)'}`,
      `---------------------------------`,
      ...invoiceItems.map((item, i) => 
        `${i+1}. ${item.desc} ${item.hsnCode ? `[HSN: ${item.hsnCode}]` : ''} | Price: ₹${item.price} | Qty: ${item.qty} | GST: ${item.rate}% | Line Total: ₹${((item.price * item.qty) * (1 + item.rate / 100)).toFixed(2)}`
      ),
      `---------------------------------`,
      `Net Taxable Value: ₹${totals.totalNet.toFixed(2)}`,
      isInterState 
        ? `IGST: ₹${totals.totalIGST.toFixed(2)}`
        : `CGST: ₹${totals.totalCGST.toFixed(2)}\nSGST: ₹${totals.totalSGST.toFixed(2)}`,
      `Total Tax liability: ₹${totals.totalGST.toFixed(2)}`,
      `Grand Total (Inclusive of GST): ₹${totals.grandTotal.toFixed(2)}`,
      `=================================`
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Composition Scheme Calculations
  const isCompositionEligible = annualTurnover <= 15000000; // Under Section 10: limit is 1.5 Crore (75 Lakhs for Special Category States)
  
  const getCompositionRate = () => {
    switch (taxpayerCategory) {
      case 'manufacturer': return { rate: 1, text: '1% (0.5% CGST + 0.5% SGST) of turnover' };
      case 'restaurant': return { rate: 5, text: '5% (2.5% CGST + 2.5% SGST) of turnover' };
      case 'trader_other': return { rate: 1, text: '1% (0.5% CGST + 0.5% SGST) of taxable supplies' };
      case 'service_provider': return { rate: 6, text: '6% (3% CGST + 3% SGST) of turnover u/s 10(2A)' };
    }
  };

  const compositionData = getCompositionRate();
  const compositionTax = (annualTurnover * compositionData.rate) / 100;

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
         <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Statutory GST Hub</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Invoice generator, RCM, & Composition analytics</p>
         </div>
         <div className="flex items-center gap-3">
            <button 
              onClick={handleResetInputs}
              className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
            >
              Reset Inputs
            </button>
            <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
               <Receipt size={20} />
            </div>
         </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200/50 dark:border-slate-800 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('quick')} 
          className={`flex-1 min-h-[42px] px-2.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${activeTab === 'quick' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
        >
          Quick GST
        </button>
        <button 
          onClick={() => setActiveTab('invoice')} 
          className={`flex-1 min-h-[42px] px-2.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${activeTab === 'invoice' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
        >
          Itemized Invoice
        </button>
        <button 
          onClick={() => setActiveTab('composition')} 
          className={`flex-1 min-h-[42px] px-2.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${activeTab === 'composition' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
        >
          Composition
        </button>
      </div>

      {/* Global Supply Location selector (Shared between Quick & Invoice mode) */}
      {activeTab !== 'composition' && (
        <div className="grid grid-cols-1 @sm:grid-cols-2 sm:grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl">
          <div className="flex items-center justify-between @sm:border-r sm:border-r border-slate-200/50 dark:border-slate-850 @sm:pr-4 sm:pr-4">
             <div className="flex items-center gap-2.5 min-w-0">
                <Globe size={16} className="text-indigo-500 shrink-0" />
                <div className="min-w-0">
                   <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Inter-State Supply</span>
                      <FinancialTooltip term="Inter-State Supply" iconOnly={true} />
                   </div>
                   <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-1 truncate">
                     {isInterState ? 'IGST Applicable (Outside State)' : 'CGST + SGST (Local State)'}
                   </p>
                </div>
             </div>
             <button 
               onClick={() => setIsInterState(!isInterState)}
               className={`w-11 h-6 rounded-full p-0.5 transition-colors ${isInterState ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'} relative shrink-0 cursor-pointer ml-2`}
               aria-label="Toggle Inter-State Supply"
             >
               <div className={`w-5 h-5 bg-white rounded-full transition-transform ${isInterState ? 'translate-x-5' : 'translate-x-0'}`}></div>
             </button>
          </div>

          <div className="flex items-center justify-between @sm:pl-4 sm:pl-4 pt-2 @sm:pt-0 sm:pt-0 border-t @sm:border-t-0 sm:border-t-0 border-slate-200/50 dark:border-slate-850">
             <div className="flex items-center gap-2.5 min-w-0">
                <Scale size={16} className="text-indigo-500 shrink-0" />
                <div className="min-w-0">
                   <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Reverse Charge (RCM)</span>
                      <FinancialTooltip term="Reverse Charge (RCM)" iconOnly={true} />
                   </div>
                   <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-1 truncate">
                     {isRcm ? 'Recipient pays tax directly' : 'Supplier files standard GST'}
                   </p>
                </div>
             </div>
             <button 
               disabled={activeTab === 'invoice'}
               onClick={() => setIsRcm(!isRcm)}
               className={`w-11 h-6 rounded-full p-0.5 transition-colors ${isRcm ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'} relative shrink-0 disabled:opacity-40 cursor-pointer ml-2`}
               aria-label="Toggle Reverse Charge Mechanism"
             >
               <div className={`w-5 h-5 bg-white rounded-full transition-transform ${isRcm ? 'translate-x-5' : 'translate-x-0'}`}></div>
             </button>
          </div>
        </div>
      )}

      {/* QUICK MODE */}
      {activeTab === 'quick' && (
        <div className="space-y-5 animate-fade-in">
          <div className="grid grid-cols-1 @sm:grid-cols-2 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Amount (₹)</label>
                {amount > 0 && (
                  <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
                    {formatIndianUnits(amount)}
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold pointer-events-none">₹</span>
                <input 
                  type="number" 
                  inputMode="decimal"
                  max={LIMITS.TURNOVER_MAX}
                  maxLength={15}
                  value={amount === 0 ? '' : amount} 
                  placeholder="0"
                  onChange={(e) => setAmount(e.target.value === '' ? 0 : clampSafe(parseFloat(e.target.value) || 0, 0, LIMITS.TURNOVER_MAX))}
                  className="w-full min-h-[44px] pl-7 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono font-bold tabular-nums text-sm outline-none dark:text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1 px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pricing Treatment</span>
                <FinancialTooltip term="GST Exclusive" iconOnly={true} />
              </div>
              <div className="flex bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl min-h-[44px]">
                 <button onClick={() => setType('exclusive')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${type === 'exclusive' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>GST Exclusive</button>
                 <button onClick={() => setType('inclusive')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${type === 'inclusive' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>GST Inclusive</button>
              </div>
            </div>
          </div>

          {/* Quick presets and slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tax Rate: {rate}%</label>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 5, 12, 18, 28].map(r => (
                <button
                  key={r}
                  onClick={() => setRate(r)}
                  className={`min-h-[44px] py-2 text-xs font-mono font-bold tabular-nums rounded-xl border transition-all cursor-pointer ${rate === r ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900' : 'bg-slate-50 dark:bg-slate-900 border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  {r}%
                </button>
              ))}
            </div>
          </div>

          {result && (
            <div className="space-y-4">
              <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Receipt size={100} /></div>
                
                <div className="flex flex-col @sm:flex-row sm:flex-row justify-between @sm:items-end sm:items-end gap-3 mb-6 border-b border-white/10 pb-4">
                   <div className="min-w-0">
                      <span className="text-slate-400 text-[10px] uppercase tracking-widest font-bold block mb-1">Total Transaction Price (Inclusive)</span>
                      <span className="text-2xl sm:text-3xl font-mono font-bold text-indigo-400 tabular-nums break-words">₹{result.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                   </div>
                   <div className="@sm:text-right sm:text-right">
                      <span className="text-slate-400 text-[10px] uppercase tracking-widest font-bold block mb-1">Net Base Value</span>
                      <span className="text-base sm:text-lg font-mono font-bold text-white opacity-90 tabular-nums">₹{result.net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                   </div>
                </div>

                <div className="space-y-2.5 text-xs font-mono tabular-nums">
                   <div className="flex justify-between text-slate-400">
                     <span className="font-sans">Total GST Component ({rate}%):</span>
                     <span className="font-bold text-slate-200">₹{result.gst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                   </div>

                   {!isInterState && !isRcm && (
                     <div className="grid grid-cols-1 @xs:grid-cols-2 sm:grid-cols-2 gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="text-[9px] text-slate-400 font-sans uppercase font-black">CGST (Central Tax: {rate/2}%)</p>
                          <p className="text-sm font-mono font-bold mt-0.5 text-indigo-300 tabular-nums">₹{result.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-sans uppercase font-black">SGST (State Tax: {rate/2}%)</p>
                          <p className="text-sm font-mono font-bold mt-0.5 text-indigo-300 tabular-nums">₹{result.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                     </div>
                   )}

                   {isInterState && !isRcm && (
                     <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 font-sans uppercase font-black">IGST (Integrated Tax: {rate}%)</span>
                        <span className="text-sm font-mono font-bold text-indigo-300 tabular-nums">₹{result.igst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                     </div>
                   )}

                   {isRcm && (
                     <div className="p-3.5 bg-brand-500/10 border border-brand-500/20 text-brand-300 rounded-xl leading-relaxed text-[11px] font-sans font-medium">
                        {result.rcmDutyText}
                     </div>
                   )}
                </div>
              </div>

              {/* Statutory Presets helpful guide info */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                   <Info size={11} className="text-indigo-500" /> GST Treatment Classifications
                 </p>
                 <div className="grid grid-cols-1 gap-2">
                    {GST_RATE_PRESETS.map((p, idx) => (
                      <div key={idx} className="flex justify-between items-start text-xs border-b border-slate-200/50 dark:border-slate-850 pb-1.5 last:border-0 last:pb-0">
                         <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">{p.label}</span>
                            <p className="text-[10px] text-slate-400">{p.desc}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ITEMIZED INVOICE MODE */}
      {activeTab === 'invoice' && (
        <div className="space-y-5 animate-fade-in pb-6">
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes scan-bounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(8.5rem); }
            }
            .animate-scan-bounce {
              animation: scan-bounce 2s infinite ease-in-out;
            }
          `}} />

          {/* Success toast notification */}
          {saveSuccessMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 rounded-xl flex items-center gap-2 text-xs font-semibold animate-fade-in shadow-xs">
              <Check size={14} className="text-emerald-500 shrink-0" />
              <span>{saveSuccessMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* COLUMN 1: AI Invoice OCR Scanner & Log History */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={14} className="text-indigo-500 animate-pulse" /> AI Invoice OCR Scanner
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    Instantly load invoice data. Scan with your camera or upload a file. The AI engine extracts lines, prices, and matches GST rates automatically.
                  </p>
                </div>

                {/* Scanner panel / Live Stream video */}
                {showLiveCamera ? (
                  <div className="space-y-3">
                    <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800 h-40 flex items-center justify-center">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                      {/* Scanning vertical line visual indicator */}
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-indigo-500 animate-scan-bounce shadow-[0_0_8px_#6366f1]" />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={captureFrame}
                        className="flex-1 py-2 text-[10px] font-black uppercase tracking-widest bg-brand-600 hover:bg-brand-700 text-white rounded-lg transition-all"
                      >
                        Capture Frame
                      </button>
                      <button
                        onClick={stopCamera}
                        className="py-2 px-3 text-[10px] font-black uppercase tracking-widest bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 rounded-lg transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {isScanning ? (
                      <div className="flex flex-col items-center justify-center py-8 space-y-2 bg-white dark:bg-slate-850 rounded-xl border border-dashed border-indigo-200/50">
                        <Loader2 size={24} className="text-indigo-500 animate-spin" />
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Extracting Invoice Details...</span>
                        <span className="text-[9px] text-slate-400">AI OCR is parsing HSN codes & GST taxes</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={startCamera}
                          className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-slate-100/50 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-800 transition-all text-slate-700 dark:text-slate-300 hover:border-indigo-100 dark:hover:border-slate-700 shadow-xs group"
                        >
                          <Camera size={18} className="text-indigo-500 mb-1 group-hover:scale-110 transition-transform" />
                          <span className="text-[10px] font-bold">Use Camera</span>
                        </button>

                        <label className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-slate-100/50 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-800 transition-all text-slate-700 dark:text-slate-300 hover:border-indigo-100 dark:hover:border-slate-700 shadow-xs cursor-pointer group">
                          <Upload size={18} className="text-indigo-500 mb-1 group-hover:scale-110 transition-transform" />
                          <span className="text-[10px] font-bold">Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    {scannerError && (
                      <div className="p-2.5 bg-rose-500/5 border border-rose-500/10 rounded-xl flex items-start gap-2 text-[10px] text-rose-600 dark:text-rose-400 leading-normal">
                        <AlertCircle size={12} className="shrink-0 mt-0.5" />
                        <span>{scannerError}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Parsed Metadata Display/Inputs */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/40 dark:border-white/5">
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold tracking-wider">Vendor/Supplier</span>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    placeholder="M/S Standard Corp"
                    className="w-full px-2 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-medium outline-none dark:text-white"
                  />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold tracking-wider">Invoice Date</span>
                  <input
                    type="text"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    placeholder="e.g. 17-Jul-2026"
                    className="w-full px-2 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-medium outline-none dark:text-white"
                  />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold tracking-wider">Invoice No.</span>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="e.g. INV-2026-01"
                    className="w-full px-2 py-1.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-medium outline-none dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* COLUMN 2: Manual Line Item Editor */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Plus size={14} className="text-indigo-500" /> Add Supply Line Item
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase px-1">Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Graphic Designing Services" 
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 px-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">HSN / SAC Code (Optional)</span>
                    <FinancialTooltip term="HSN / SAC Code" iconOnly={true} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="e.g. 998311" 
                    value={newItemHsn}
                    onChange={(e) => setNewItemHsn(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Unit Rate (₹)</label>
                    {newItemPrice > 0 && (
                      <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatIndianUnits(newItemPrice)}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold pointer-events-none">₹</span>
                    <input 
                      type="number" 
                      max={LIMITS.PRICE_PER_UNIT_MAX}
                      maxLength={14}
                      value={newItemPrice || ''}
                      onChange={(e) => setNewItemPrice(clampSafe(parseFloat(e.target.value) || 0, 0, LIMITS.PRICE_PER_UNIT_MAX))}
                      placeholder="0.00"
                      className="w-full pl-5 pr-2 py-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Quantity</label>
                    {newItemQty > 0 && (
                      <span className="text-[9px] font-mono font-bold text-slate-500">
                        {newItemQty.toLocaleString()} units
                      </span>
                    )}
                  </div>
                  <input 
                    type="number" 
                    max={LIMITS.QUANTITY_MAX}
                    maxLength={7}
                    value={newItemQty === 0 ? '' : newItemQty}
                    placeholder="1"
                    onChange={(e) => setNewItemQty(e.target.value === '' ? 0 : clampSafe(parseInt(e.target.value) || 0, 0, LIMITS.QUANTITY_MAX))}
                    onBlur={() => setNewItemQty(clampSafe(newItemQty || 1, 1, LIMITS.QUANTITY_MAX))}
                    className="w-full px-3 py-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase px-1">GST Bracket</label>
                  <select 
                    value={newItemRate}
                    onChange={(e) => setNewItemRate(Number(e.target.value))}
                    className="w-full px-2 py-2.5 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white font-bold"
                  >
                    <option value={18}>18% (Services)</option>
                    <option value={12}>12% (IT Goods)</option>
                    <option value={5}>5% (Transport)</option>
                    <option value={28}>28% (Luxury)</option>
                    <option value={0}>0% (Exempt)</option>
                  </select>
                </div>
              </div>

              <button 
                onClick={addInvoiceItem}
                className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-black font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-xs"
              >
                <Plus size={14} />
                Append Line Item
              </button>
            </div>
          </div>

          {/* Active invoice list */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Itemized Supply Schedule</label>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {invoiceItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs italic bg-slate-50 dark:bg-slate-900/20 border border-dashed rounded-xl">
                  No line items created yet. Scan an invoice above or input manual lines.
                </div>
              ) : (
                invoiceItems.map((item) => {
                  const itemNet = item.price * item.qty;
                  const itemGST = (itemNet * item.rate) / 100;
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl gap-3 shadow-xs hover:border-indigo-100 dark:hover:border-slate-700 transition-all">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">{item.desc}</p>
                          {item.hsnCode && (
                            <span className="text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono px-1.5 py-0.5 rounded">HSN: {item.hsnCode}</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 font-medium">
                          ₹{item.price.toLocaleString()} × {item.qty} units | Rate: {item.rate}% GST (+₹{itemGST.toLocaleString()})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-xs text-slate-950 dark:text-white">
                          ₹{(itemNet + itemGST).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <button 
                          onClick={() => removeInvoiceItem(item.id)}
                          className="text-slate-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Invoice Summary Output */}
          {invoiceItems.length > 0 && (
            <div className="relative group animate-fade-in">
              <div className="absolute inset-0 bg-indigo-600 rounded-[2.5rem] blur opacity-5 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white p-6 rounded-[2rem] shadow-md flex flex-col gap-4">
                <div className="flex flex-wrap justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400 uppercase font-semibold tracking-widest pb-3 border-b border-slate-200 dark:border-slate-850 gap-2">
                   <span className="flex items-center gap-1.5"><FileText size={14} className="text-indigo-500" /> Statutory Invoice summary</span>
                   <div className="flex items-center gap-3">
                     <button 
                       onClick={saveActiveInvoiceToLog}
                       className="flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-black hover:bg-emerald-500/10 py-1.5 px-3 rounded-xl bg-emerald-500/5 transition-colors border border-emerald-500/10"
                     >
                       <Save size={12} />
                       Save Log
                     </button>
                     <button 
                       onClick={() => exportInvoiceToCSV(invoiceItems, { vendor: vendorName, date: invoiceDate, num: invoiceNumber })}
                       className="flex items-center gap-1.5 text-[10px] text-indigo-600 dark:text-indigo-400 font-black hover:bg-indigo-500/10 py-1.5 px-3 rounded-xl bg-indigo-500/5 transition-colors border border-indigo-500/10"
                     >
                       <FileSpreadsheet size={12} />
                       Export Excel
                     </button>
                     <button 
                       onClick={handleCopyInvoice}
                       className="flex items-center gap-1.5 text-[10px] text-brand-600 dark:text-brand-300 font-black hover:bg-brand-500/10 py-1.5 px-3 rounded-xl bg-brand-500/5 transition-colors border border-brand-500/10"
                     >
                       {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                       {copied ? 'Copied' : 'Copy Summary'}
                     </button>
                   </div>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Taxable Base Value (Net Supply Price)</span>
                    <span className="font-mono font-bold">₹{totals.totalNet.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  {!isInterState ? (
                    <div className="space-y-1 border-y border-dashed border-slate-200 dark:border-slate-850 py-2.5">
                      <div className="flex justify-between text-slate-400">
                        <span>Central GST (CGST Component)</span>
                        <span className="font-mono text-indigo-500 font-semibold">₹{totals.totalCGST.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>State GST (SGST Component)</span>
                        <span className="font-mono text-indigo-500 font-semibold">₹{totals.totalSGST.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between border-y border-dashed border-slate-200 dark:border-slate-850 py-2.5 text-slate-400">
                      <span>Integrated GST (IGST Component)</span>
                      <span className="font-mono text-indigo-500 font-semibold">₹{totals.totalIGST.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-extrabold text-slate-800 dark:text-slate-200 pt-1.5">
                    <span>Aggregated Tax Liability</span>
                    <span className="text-slate-900 dark:text-white">₹{totals.totalGST.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  <div className="h-px bg-slate-100 dark:bg-slate-800 w-full my-2"></div>
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Grand Total</span>
                      <span className="text-[9px] text-slate-400 italic font-medium">Inclusive of all duties</span>
                    </div>
                    <span className="font-display font-black text-2xl text-slate-950 dark:text-white tracking-tight">₹{totals.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Compliance Records History */}
          {savedInvoices.length > 0 && (
            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5"><History size={14} className="text-indigo-500" /> Compliance Records & Saved Invoices</span>
                <span className="text-[10px] text-slate-400 normal-case font-medium">{savedInvoices.length} entries saved</span>
              </h4>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {savedInvoices.map((inv) => (
                  <div key={inv.id} className="flex flex-wrap items-center justify-between p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl gap-2 hover:border-indigo-100 dark:hover:border-slate-700 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-[11px] text-slate-800 dark:text-slate-200 truncate">{inv.vendorName}</span>
                        {inv.invoiceNumber && (
                          <span className="text-[8px] bg-indigo-50 dark:bg-indigo-950 text-indigo-500 font-mono px-1 py-0.5 rounded">Inv: {inv.invoiceNumber}</span>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1">
                        {inv.invoiceDate} • {inv.items?.length || 0} items • Net: ₹{inv.totals?.totalNet?.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[11px] text-slate-950 dark:text-white mr-1">
                        ₹{inv.totals?.grandTotal?.toLocaleString()}
                      </span>
                      <button
                        onClick={() => {
                          setInvoiceItems(inv.items || []);
                          setVendorName(inv.vendorName || '');
                          setInvoiceDate(inv.invoiceDate || '');
                          setInvoiceNumber(inv.invoiceNumber || '');
                          setSaveSuccessMessage(`Loaded invoice #${inv.invoiceNumber} into active schedule.`);
                          setTimeout(() => setSaveSuccessMessage(null), 3000);
                        }}
                        className="text-[9px] bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 font-bold px-2 py-1 rounded"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => {
                          const filtered = savedInvoices.filter(i => i.id !== inv.id);
                          saveInvoicesToStorage(filtered);
                        }}
                        className="text-slate-400 hover:text-rose-500 p-1 rounded-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* COMPOSITION SCHEME OPTION */}
      {activeTab === 'composition' && (
        <div className="space-y-5 animate-fade-in">
          <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex items-start gap-3">
             <Sparkles size={16} className="text-indigo-500 mt-0.5 shrink-0" />
             <div className="text-[11px] text-indigo-700 dark:text-indigo-300 leading-relaxed font-medium">
                <span className="font-bold">What is Composition Scheme?</span> It is a simple, hassle-free statutory scheme for small taxpayers (Turnover &le; ₹1.5 Crore) where they pay a flat rate of turnover as tax and file quarterly returns, bypassing complex compliance. 
             </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
               <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expected Annual Turnover</span>
                     <FinancialTooltip term="Annual Turnover" iconOnly={true} />
                  </div>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">₹{annualTurnover.toLocaleString()}</span>
               </div>
               <input 
                 type="range" min="500000" max="20000000" step="250000"
                 value={annualTurnover} 
                 onChange={(e) => setAnnualTurnover(Number(e.target.value))} 
                 className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
               />
               <div className="flex justify-between text-[8px] text-slate-400 font-bold uppercase tracking-widest px-1">
                  <span>5 Lakhs</span>
                  <span>1.5 Crore (Limit)</span>
                  <span>2 Crores</span>
               </div>
            </div>

            <div className="space-y-1">
               <div className="flex items-center gap-1 mb-1.5 px-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Taxpayer Business Category</span>
                  <FinancialTooltip term="Composition Scheme" iconOnly={true} />
               </div>
               <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'trader_other', label: 'Traders & Retailers (1%)' },
                    { id: 'manufacturer', label: 'Manufacturers (1%)' },
                    { id: 'restaurant', label: 'Restaurants (5%)' },
                    { id: 'service_provider', label: 'Service Providers (6%)' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setTaxpayerCategory(cat.id as any)}
                      className={`py-2.5 px-3 text-left rounded-xl border text-[11px] font-bold transition-all ${taxpayerCategory === cat.id ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-slate-900' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'}`}
                    >
                      {cat.label}
                    </button>
                  ))}
               </div>
            </div>

            {/* Eligibility result */}
            <div className={`p-4 rounded-2xl border ${isCompositionEligible ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-800 dark:text-emerald-400' : 'bg-rose-500/5 border-rose-500/10 text-rose-800 dark:text-rose-400'}`}>
               <div className="flex items-start gap-3">
                  {isCompositionEligible ? (
                    <>
                      <Check size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-bold">Turnover Eligible for Composition</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-1">
                          Since your annual turnover of ₹{annualTurnover.toLocaleString()} is below the statutory limit of <strong>₹1.5 Crores</strong> (₹50 Lakhs for pure service providers), you are fully eligible to opt for the GST Composition Scheme.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Trash2 size={18} className="text-rose-500 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-bold">Ineligible for Composition (Turnover Exceeded)</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-1">
                          Your turnover exceeds the statutory cap of <strong>₹1.5 Crores</strong>. You must register under the <strong>Standard GST regime</strong> and file regular monthly returns (GSTR-1, GSTR-3B) with standard tax brackets.
                        </p>
                      </div>
                    </>
                  )}
               </div>
            </div>

            {isCompositionEligible && (
              <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 dark:border-slate-800 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden">
                <p className="text-[10px] text-brand-300 font-extrabold uppercase tracking-widest mb-1">Estimated Flat Composition Tax</p>
                <p className="text-3xl font-display font-black">₹{compositionTax.toLocaleString()}</p>
                <div className="h-px bg-white/10 dark:bg-slate-850 my-4" />
                <div className="text-[11px] font-medium space-y-1.5 text-slate-300">
                  <div className="flex justify-between">
                    <span>Tax Formula / Rate:</span>
                    <span className="font-bold text-white">{compositionData.rate}% Flat</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Central GST (CGST Share):</span>
                    <span>₹{(compositionTax / 2).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>State GST (SGST Share):</span>
                    <span>₹{(compositionTax / 2).toLocaleString()}</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-normal italic leading-relaxed pt-2">
                    * Composition Tax is paid out-of-pocket by the business; you are strictly forbidden from collecting this tax from clients or raising GST Tax Invoices.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GSTCalculator;
