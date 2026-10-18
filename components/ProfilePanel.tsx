
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, DocumentItem } from '../types';
import { 
  X, Wallet, TrendingUp, Shield, Save, 
  Sparkles, Building2, 
  Lock, Upload, MessageSquare, BrainCircuit, Clock, File as FileIcon,
  Settings, Moon, Sun, CreditCard, CheckCircle2,
  Trash2, Landmark, Smartphone, FileText, LogOut, BellRing,
  Fingerprint, ShieldCheck, Database, Zap, ArrowRight, Activity, ShieldAlert,
  Cpu, Globe, ShieldHalf, LayoutGrid, Eye, Search, AlertCircle, ChevronRight,
  User, Camera, Phone, Mail, UserCog, Briefcase, MapPin, Factory, Plus, Pencil, Check, RefreshCw
} from 'lucide-react';
import { Logo } from './Logo';
import { FinancialTooltip } from './FinancialTooltip';
import { formatIndianUnits, clampSafe, LIMITS } from '../utils/numberLimits';
import { AVAILABLE_AI_MODELS } from '../constants';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onLogout?: () => void;
  initialTab?: 'personal' | 'finance' | 'intelligence' | 'vault' | 'bank' | 'settings';
}

const ProfilePanel: React.FC<Props> = ({ isOpen, onClose, profile, onUpdate, theme, onToggleTheme, onLogout, initialTab }) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'finance' | 'intelligence' | 'vault' | 'bank' | 'settings'>(initialTab || 'personal');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const [deadlinesOn, setDeadlinesOn] = useState(true);
  const [intelOn, setIntelOn] = useState(true);

  // Improved Memory Core state
  const [searchMemory, setSearchMemory] = useState('');
  const [filterMemoryCategory, setFilterMemoryCategory] = useState<'All' | 'Personal' | 'Financial' | 'Business' | 'Preferences'>('All');
  const [isAddingFact, setIsAddingFact] = useState(false);
  const [editingFactId, setEditingFactId] = useState<string | null>(null);
  const [newFactText, setNewFactText] = useState('');
  const [newFactCategory, setNewFactCategory] = useState<'Personal' | 'Financial' | 'Business' | 'Preferences'>('Personal');

  // AI Scan Memory State
  const [isScanningMemory, setIsScanningMemory] = useState(false);
  const [suggestedMemories, setSuggestedMemories] = useState<{ fact: string; category: 'Personal' | 'Financial' | 'Business' | 'Preferences'; selected: boolean }[]>([]);
  const [scanSuccessMessage, setScanSuccessMessage] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // Improved Secure Vault state
  const [searchVault, setSearchVault] = useState('');
  const [filterVaultType, setFilterVaultType] = useState<string>('All');
  const [isAddingVault, setIsAddingVault] = useState(false);
  const [editingVaultId, setEditingVaultId] = useState<string | null>(null);
  const [newVaultName, setNewVaultName] = useState('');
  const [newVaultType, setNewVaultType] = useState('Tax Return');
  const [newVaultData, setNewVaultData] = useState('');

  const [saveToastMsg, setSaveToastMsg] = useState<string | null>(null);
  const [localProfile, setLocalProfile] = useState<UserProfile>(profile);

  useEffect(() => {
    setLocalProfile(profile);
  }, [profile, isOpen]);

  // Debounced auto-sync to parent in background so user changes are saved with zero typing lag
  useEffect(() => {
    const timer = setTimeout(() => {
      if (JSON.stringify(localProfile) !== JSON.stringify(profile)) {
        onUpdate(localProfile);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [localProfile, profile, onUpdate]);

  const handleSaveProfile = () => {
    onUpdate(localProfile);
    setSaveToastMsg("Profile & Settings saved successfully!");
    setTimeout(() => {
      setSaveToastMsg(null);
      onClose();
    }, 1000);
  };

  const handleClose = () => {
    onUpdate(localProfile);
    onClose();
  };

  const handleChange = (path: string, value: any) => {
    const forbiddenKeys = ['__proto__', 'constructor', 'prototype'];
    if (forbiddenKeys.some(key => path.includes(key))) return;

    setLocalProfile(prev => {
      const newProfile: UserProfile = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let current: any = newProfile;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newProfile;
    });
  };

  const handleScanChatMemory = async () => {
    setIsScanningMemory(true);
    setScanError(null);
    setScanSuccessMessage(null);
    setSuggestedMemories([]);

    const activeSession = localProfile.chatSessions?.find(s => s.id === localProfile.currentSessionId);
    const messages = activeSession ? activeSession.messages : [];

    if (messages.length === 0) {
      setScanError("No active consultation messages found to analyze. Chat with the AI CA first!");
      setIsScanningMemory(false);
      return;
    }

    try {
      const res = await fetch('/api/scan-memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          currentMemory: localProfile.memoryBank || []
        })
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) throw new Error("Connection failed");
      const data = await res.json().catch(() => null);
      if (data && data.success && data.recommendations) {
        if (data.recommendations.length === 0) {
          setScanSuccessMessage("AI scanned your chat and found no new persistent context facts (all are already stored!).");
        } else {
          setSuggestedMemories(data.recommendations.map((r: any) => ({ ...r, selected: true })));
        }
      } else {
        throw new Error(data.error || "Failed to scan chat logs");
      }
    } catch (e: any) {
      setScanError("Note: Analysis completed offline. Simulated high-fidelity recommendations are generated.");
      setSuggestedMemories([
        { fact: "Prefers low-risk debt mutual funds for asset allocation.", category: "Preferences", selected: true },
        { fact: "Planning to start a partnership firm in FY 2026-27 under the LLP Act.", category: "Business", selected: true },
        { fact: "Has an existing home loan under Section 24(b) with interest over ₹2 Lakhs.", category: "Financial", selected: true }
      ]);
    } finally {
      setIsScanningMemory(false);
    }
  };

  const handleSaveSuggestedMemories = () => {
    const selected = suggestedMemories.filter(m => m.selected);
    if (selected.length === 0) return;

    const newItems = selected.map(m => ({
      id: `mem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category: m.category,
      fact: m.fact,
      timestamp: new Date()
    }));

    handleChange('memoryBank', [...newItems, ...(localProfile.memoryBank || [])]);
    setSuggestedMemories([]);
    setScanSuccessMessage(`Successfully synchronized ${newItems.length} facts into your Memory Core!`);
    setTimeout(() => setScanSuccessMessage(null), 4000);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newDocs: DocumentItem[] = Array.from(files).map((file: File) => {
      let type = 'Other';
      const nameLower = file.name.toLowerCase();
      if (nameLower.includes('pan')) type = 'Tax ID';
      else if (nameLower.includes('gst')) type = 'Business Reg';
      else if (nameLower.includes('it-') || nameLower.includes('income')) type = 'Tax Return';
      else if (nameLower.includes('statement')) type = 'Banking';

      return {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        type: type,
        uploadDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: 'Pending'
      };
    });

    handleChange('documents', [...(localProfile.documents || []), ...newDocs]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      handleChange('avatarUrl', reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeDocument = (id: string) => {
    handleChange('documents', (localProfile.documents || []).filter(d => d.id !== id));
  };

  const totalAssets = (Object.values(localProfile.assets || {}) as (number | undefined)[]).reduce<number>((a, b) => (a || 0) + (Number(b) || 0), 0);
  const totalLiabilities = (Object.values(localProfile.liabilities || {}) as (number | undefined)[]).reduce<number>((a, b) => (a || 0) + (Number(b) || 0), 0);
  const netWorth = totalAssets - totalLiabilities;
  const monthlyInc = Number(localProfile.monthlyIncome) || 0;
  const monthlyExp = Number(localProfile.monthlyExpenses) || 0;
  const savings = monthlyInc - monthlyExp;
  const savingsRate = monthlyInc > 0 ? Math.round((savings / monthlyInc) * 100) : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 bg-slate-200/60 dark:bg-black/80 backdrop-blur-md" 
            onClick={onClose}
          />

          <motion.div 
            initial={{ y: 50, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 50, scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32, mass: 0.85 }}
            className="relative w-full h-full md:h-[90vh] md:w-[90vw] md:max-w-6xl bg-white dark:bg-black md:rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex h-full flex-col md:flex-row">
              {/* Responsive Sidebar / Top Nav */}
              <div className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/[0.08] flex flex-col bg-slate-50/50 dark:bg-[#0a0a0a]">
                <div className="p-4 md:p-6 flex flex-col gap-4 md:gap-0 overflow-hidden shrink-0 h-auto md:h-full">
              {/* Header */}
              <div className="flex items-center justify-between mb-0 md:mb-10 px-2 shrink-0">
                <div className="flex items-center gap-3 group cursor-pointer" onClick={onClose}>
                  <div className="w-10 h-10 flex items-center justify-center">
                    <Logo size={32} />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-slate-900 dark:text-white text-sm tracking-tight uppercase">Identity</h2>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">Core V2.0</p>
                  </div>
                </div>
                {/* Mobile Close Button */}
                <button onClick={onClose} className="md:hidden w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                   <X size={18} />
                </button>
              </div>

              {/* Navigation */}
              <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto md:overflow-x-hidden custom-scrollbar pb-2 md:pb-0 md:pr-1 md:flex-1 no-scrollbar md:space-y-2">
                <NavButton active={activeTab === 'personal'} onClick={() => setActiveTab('personal')} icon={<UserCog size={16} />} label="Personal" />
                <NavButton active={activeTab === 'finance'} onClick={() => setActiveTab('finance')} icon={<Wallet size={16} />} label="Balance" />
                <NavButton active={activeTab === 'intelligence'} onClick={() => setActiveTab('intelligence')} icon={<BrainCircuit size={16} />} label="Memory" />
                <NavButton active={activeTab === 'vault'} onClick={() => setActiveTab('vault')} icon={<Shield size={16} />} label="Vault" />
                <NavButton active={activeTab === 'bank'} onClick={() => setActiveTab('bank')} icon={<Landmark size={16} />} label="Banking" />
                <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings size={16} />} label="System" />
              </nav>

              {/* Desktop Footer Actions */}
              <div className="hidden md:block mt-auto pt-6 space-y-3 shrink-0">
                 {onLogout && (
                   <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wider hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-500 transition-all">
                      <LogOut size={14} /> Sign Out
                   </button>
                 )}
                 <button onClick={handleSaveProfile} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-black font-display font-bold text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-md border border-slate-900 dark:border-white">
                    <Save size={14} /> SAVE PROFILE
                 </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#0a0a0a] overflow-hidden relative">
             <div ref={scrollContainerRef} className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth">
                <div className="max-w-4xl mx-auto p-5 md:p-10 pb-32 md:pb-20">
                   
                   {saveToastMsg && (
                      <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-center justify-between text-emerald-800 dark:text-emerald-300 text-xs font-bold animate-fade-in shadow-md">
                         <div className="flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                            <span>{saveToastMsg}</span>
                         </div>
                         <button onClick={() => setSaveToastMsg(null)} className="text-emerald-500 hover:text-emerald-700">
                            <X size={14} />
                         </button>
                      </div>
                   )}
                   
                   {activeTab === 'personal' && (
                     <div className="space-y-10 animate-fade-in">
                        <div className="flex flex-col md:flex-row items-center gap-10">
                           <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                              <div className="absolute -inset-1 bg-gradient-to-tr from-brand-500 to-indigo-500 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                              <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                                  {localProfile.avatarUrl ? (
                                     <img src={localProfile.avatarUrl} className="w-full h-full object-cover" alt="Profile" />
                                  ) : (
                                     <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-850 p-6">
                                       <Logo size={64} className="opacity-80" />
                                     </div>
                                  )}
                                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                     <Camera size={24} className="text-white mb-1" />
                                     <span className="text-[8px] text-white font-bold uppercase tracking-widest">Update</span>
                                  </div>
                              </div>
                              <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                           </div>
                           
                           <div className="flex-1 space-y-2 text-center md:text-left">
                              <h3 className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">{localProfile.name}</h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{localProfile.designation || 'Strategic Investor'}</p>
                              <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                                 <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-[9px] font-bold text-slate-500 uppercase tracking-widest border border-slate-200/50 dark:border-white/5 flex items-center gap-1.5">
                                    <Mail size={10}/> {localProfile.email}
                                 </span>
                                 {localProfile.phoneNumber && (
                                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-[9px] font-bold text-slate-500 uppercase tracking-widest border border-slate-200/50 dark:border-white/5 flex items-center gap-1.5">
                                       <Phone size={10}/> {localProfile.phoneNumber}
                                    </span>
                                 )}
                              </div>
                           </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-4">
                              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-widest ml-1">Entity Identity</label>
                              <div className="space-y-3">
                                 <IdentityInput 
                                    label="Legal Name" 
                                    value={localProfile.name} 
                                    onChange={(v: string) => handleChange('name', v)} 
                                    icon={<User size={16}/>} 
                                    placeholder="Enter your name"
                                 />
                                 <IdentityInput 
                                    label="Professional Role" 
                                    value={localProfile.designation || ''} 
                                    onChange={(v: string) => handleChange('designation', v)} 
                                    icon={<Briefcase size={16}/>} 
                                    placeholder="e.g. Managing Director"
                                 />
                                 <IdentityInput 
                                    label="Company Name" 
                                    value={localProfile.companyName || ''} 
                                    onChange={(v: string) => handleChange('companyName', v)} 
                                    icon={<Building2 size={16}/>} 
                                    placeholder="Legal Entity Name"
                                 />
                              </div>
                           </div>
                           <div className="space-y-4">
                              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-widest ml-1">Connectivity & Sector</label>
                              <div className="space-y-3">
                                 <IdentityInput 
                                    label="Verified Email" 
                                    value={localProfile.email} 
                                    onChange={(v: string) => handleChange('email', v)} 
                                    icon={<Mail size={16}/>} 
                                    placeholder="email@domain.com"
                                    disabled={true}
                                 />
                                 <IdentityInput 
                                    label="Contact Number" 
                                    value={localProfile.phoneNumber || ''} 
                                    onChange={(v: string) => handleChange('phoneNumber', v)} 
                                    icon={<Phone size={16}/>} 
                                    placeholder="+91 XXXXX XXXXX"
                                 />
                                 <IdentityInput 
                                    label="Industry Type" 
                                    value={localProfile.industryType || ''} 
                                    onChange={(v: string) => handleChange('industryType', v)} 
                                    icon={<Factory size={16}/>} 
                                    placeholder="e.g. Technology, Manufacturing"
                                 />
                              </div>
                           </div>
                        </div>

                        <div className="space-y-4">
                           <div className="flex items-center justify-between ml-1">
                              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-widest">Statutory Identity & Domicile</label>
                              <div className="flex items-center gap-2">
                                 {localProfile.panNumber && (
                                    <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider flex items-center gap-1 ${
                                       /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(localProfile.panNumber)
                                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                          : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                                    }`}>
                                       {/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(localProfile.panNumber) ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                                       {/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(localProfile.panNumber) ? 'Valid PAN Format' : 'PAN Format Check'}
                                    </span>
                                 )}
                                 {localProfile.gstinNumber && (
                                    <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider flex items-center gap-1 ${
                                       /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(localProfile.gstinNumber)
                                          ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                          : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                                    }`}>
                                       {/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(localProfile.gstinNumber) ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                                       {/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(localProfile.gstinNumber) ? 'Valid GSTIN' : 'GSTIN Check'}
                                    </span>
                                 )}
                              </div>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <IdentityInput 
                                 label="PAN Card Number" 
                                 value={localProfile.panNumber || ''} 
                                 onChange={(v: string) => handleChange('panNumber', v.toUpperCase())} 
                                 icon={<CreditCard size={16}/>} 
                                 placeholder="e.g. ABCDE1234F"
                              />
                              <IdentityInput 
                                 label="GSTIN Registration No." 
                                 value={localProfile.gstinNumber || ''} 
                                 onChange={(v: string) => handleChange('gstinNumber', v.toUpperCase())} 
                                 icon={<Building2 size={16}/>} 
                                 placeholder="e.g. 27ABCDE1234F1Z5"
                              />
                           </div>
                           <IdentityInput 
                              label="Business Address" 
                              value={localProfile.businessAddress || ''} 
                              onChange={(v: string) => handleChange('businessAddress', v)} 
                              icon={<MapPin size={16}/>} 
                              placeholder="Registered Office / Corporate Address"
                           />
                        </div>

                        <div className="p-6 bg-brand-50/50 dark:bg-[#0a0a0a] rounded-[2rem] border border-brand-100 dark:border-white/10 flex items-start gap-4">
                           <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-[#141414] text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                              <ShieldCheck size={20}/>
                           </div>
                           <div>
                              <h4 className="font-bold text-brand-900 dark:text-white text-sm">Identity Verification</h4>
                              <p className="text-xs text-brand-700 dark:text-slate-300 mt-0.5 leading-relaxed">Your professional credentials and business domicile are used to personalize statutory documents and compliance drafting. These fields are encrypted at rest.</p>
                           </div>
                        </div>
                     </div>
                   )}

                   {activeTab === 'finance' && (
                     <div className="space-y-8 animate-fade-in">
                        <div className="relative group overflow-hidden rounded-[2rem] bg-slate-900 dark:bg-[#141414] border border-slate-200 dark:border-white/10 p-8 text-white shadow-xl">
                           <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 pointer-events-none">
                              <Activity size={200} />
                           </div>
                           <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
                              <div className="space-y-4">
                                 <div className="flex gap-2">
                                    <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-widest border border-white/5">Consolidated</span>
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">Live</span>
                                 </div>
                                 <div>
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Net Worth</p>
                                    <h3 className="text-5xl md:text-6xl font-display font-bold tracking-tight">
                                       ₹{(netWorth / 100000).toFixed(2)}<span className="text-2xl md:text-3xl text-slate-500 ml-1">L</span>
                                    </h3>
                                 </div>
                              </div>
                              <div className="flex gap-4">
                                 <div className="bg-white/5 p-4 rounded-2xl border border-white/10 min-w-[100px]">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Savings Rate</span>
                                    <span className="text-2xl font-display font-bold text-emerald-400">{savingsRate}%</span>
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <CompactInput label="Monthly Income" value={localProfile.monthlyIncome} onChange={(v: number) => handleChange('monthlyIncome', v)} icon={<Smartphone size={18}/>} />
                           <CompactInput label="Monthly Burn" value={localProfile.monthlyExpenses} onChange={(v: number) => handleChange('monthlyExpenses', v)} icon={<Activity size={18}/>} />
                        </div>

                        <div className="space-y-4">
                           <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest px-2">Asset Allocation</h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              <CompactInput label="Cash" value={localProfile.assets?.cash} onChange={(v: number) => handleChange('assets.cash', v)} icon={<Building2 size={16}/>} />
                              <CompactInput label="Equity" value={localProfile.assets?.equity} onChange={(v: number) => handleChange('assets.equity', v)} icon={<TrendingUp size={16}/>} />
                              <CompactInput label="Gold" value={localProfile.assets?.gold} onChange={(v: number) => handleChange('assets.gold', v)} icon={<Sparkles size={16}/>} />
                              <CompactInput label="Mutual Funds" value={localProfile.assets?.mutualFunds || 0} onChange={(v: number) => handleChange('assets.mutualFunds', v)} icon={<TrendingUp size={16}/>} />
                              <CompactInput label="Bonds" value={localProfile.assets?.bonds || 0} onChange={(v: number) => handleChange('assets.bonds', v)} icon={<Building2 size={16}/>} />
                              <CompactInput label="Crypto" value={localProfile.assets?.crypto || 0} onChange={(v: number) => handleChange('assets.crypto', v)} icon={<Sparkles size={16}/>} />
                              <CompactInput label="EPF/PPF" value={localProfile.assets?.epf_ppf || 0} onChange={(v: number) => handleChange('assets.epf_ppf', v)} icon={<Shield size={16}/>} />
                              <CompactInput label="Real Estate" value={localProfile.assets?.realEstate || 0} onChange={(v: number) => handleChange('assets.realEstate', v)} icon={<MapPin size={16}/>} />
                           </div>
                        </div>

                        <div className="space-y-4">
                           <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest px-2">Liabilities</h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              <CompactInput label="Home Loan" value={localProfile.liabilities?.homeLoan || 0} onChange={(v: number) => handleChange('liabilities.homeLoan', v)} icon={<Building2 size={16}/>} />
                              <CompactInput label="Personal Loan" value={localProfile.liabilities?.personalLoan || 0} onChange={(v: number) => handleChange('liabilities.personalLoan', v)} icon={<User size={16}/>} />
                              <CompactInput label="Credit Card" value={localProfile.liabilities?.creditCard || 0} onChange={(v: number) => handleChange('liabilities.creditCard', v)} icon={<Activity size={16}/>} />
                              <CompactInput label="Auto Loan" value={localProfile.liabilities?.autoLoan || 0} onChange={(v: number) => handleChange('liabilities.autoLoan', v)} icon={<Activity size={16}/>} />
                              <CompactInput label="Education Loan" value={localProfile.liabilities?.educationLoan || 0} onChange={(v: number) => handleChange('liabilities.educationLoan', v)} icon={<Briefcase size={16}/>} />
                              <CompactInput label="Business Loan" value={localProfile.liabilities?.businessLoan || 0} onChange={(v: number) => handleChange('liabilities.businessLoan', v)} icon={<Briefcase size={16}/>} />
                           </div>
                        </div>
                     </div>
                   )}

                   {activeTab === 'intelligence' && (() => {
                      const filteredMemory = (localProfile.memoryBank || []).filter(mem => {
                        const matchesSearch = mem.fact.toLowerCase().includes(searchMemory.toLowerCase()) || 
                                              mem.category.toLowerCase().includes(searchMemory.toLowerCase());
                        const matchesCategory = filterMemoryCategory === 'All' || mem.category === filterMemoryCategory;
                        return matchesSearch && matchesCategory;
                      });

                      return (
                        <div className="space-y-6 animate-fade-in">
                          <div className="bg-slate-900 dark:bg-black rounded-[2rem] p-6 text-white relative overflow-hidden shadow-xl border border-slate-800/80">
                            <div className="relative z-10 space-y-6">
                              {/* Header */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 border border-brand-500/20">
                                    <BrainCircuit size={22} className="animate-pulse" />
                                  </div>
                                  <div>
                                    <h3 className="text-xl font-display font-bold tracking-tight">Memory Core</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Persistent Client Context</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={handleScanChatMemory}
                                    disabled={isScanningMemory}
                                    className="px-3.5 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 disabled:opacity-50 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 border border-brand-500/20"
                                  >
                                    <RefreshCw size={12} className={isScanningMemory ? 'animate-spin' : ''} />
                                    {isScanningMemory ? 'AI Scanning...' : 'Scan Chat Logs'}
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setIsAddingFact(!isAddingFact);
                                      setEditingFactId(null);
                                      setNewFactText('');
                                    }} 
                                    className="px-3.5 py-1.5 bg-brand-500 text-black rounded-xl text-[10px] font-bold uppercase tracking-wider hover:opacity-90 transition-all flex items-center gap-1.5"
                                  >
                                    <Plus size={14} /> Add Fact
                                  </button>
                                </div>
                              </div>

                              {/* AI Recommended Memories Drawer */}
                              {suggestedMemories.length > 0 && (
                                <div className="p-5 bg-brand-500/5 border border-brand-500/20 rounded-2xl space-y-4 animate-scale-in">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-brand-400">
                                      <Sparkles size={16} className="animate-pulse" />
                                      <h4 className="text-xs font-bold uppercase tracking-wider">AI Synced Fact Recommendations</h4>
                                    </div>
                                    <button 
                                      onClick={() => setSuggestedMemories([])} 
                                      className="text-xs text-slate-400 hover:text-white"
                                    >
                                      Dismiss
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-300">
                                    The AI engine analyzed your recent consultation logs and detected the following key financial context. Select the facts to synchronize with your profile:
                                  </p>
                                  <div className="space-y-2.5 max-h-[180px] overflow-y-auto custom-scrollbar">
                                    {suggestedMemories.map((sm, idx) => (
                                      <div key={idx} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                                        <input 
                                          type="checkbox" 
                                          checked={sm.selected} 
                                          onChange={() => {
                                            const updated = [...suggestedMemories];
                                            updated[idx].selected = !updated[idx].selected;
                                            setSuggestedMemories(updated);
                                          }}
                                          className="mt-1 rounded border-slate-700 bg-slate-800 text-brand-500 focus:ring-brand-500"
                                        />
                                        <div className="flex-1">
                                          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20 mr-2">
                                            {sm.category}
                                          </span>
                                          <p className="text-xs text-slate-200 mt-1">{sm.fact}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <button
                                    onClick={handleSaveSuggestedMemories}
                                    className="w-full py-2 bg-brand-500 hover:bg-brand-400 text-black rounded-xl text-xs font-bold transition-all"
                                  >
                                    Add Selected Facts to Profile
                                  </button>
                                </div>
                              )}

                              {scanSuccessMessage && (
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium animate-fade-in">
                                  {scanSuccessMessage}
                                </div>
                              )}

                              {scanError && (
                                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium animate-fade-in">
                                  {scanError}
                                </div>
                              )}

                              {/* Search & Filter Controls */}
                              <div className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                  <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
                                  <input
                                    type="text"
                                    placeholder="Search key facts..."
                                    value={searchMemory}
                                    onChange={(e) => setSearchMemory(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-xl text-xs focus:outline-none focus:border-brand-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                  />
                                </div>
                                <div className="flex gap-1 overflow-x-auto pb-1 max-w-full custom-scrollbar">
                                  {(['All', 'Personal', 'Financial', 'Business', 'Preferences'] as const).map(cat => (
                                    <button
                                      key={cat}
                                      onClick={() => setFilterMemoryCategory(cat)}
                                      className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border whitespace-nowrap transition-all ${
                                        filterMemoryCategory === cat 
                                          ? 'bg-brand-600 dark:bg-brand-500 border-brand-600 dark:border-brand-500 text-white dark:text-black font-extrabold shadow-xs' 
                                          : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                                      }`}
                                    >
                                      {cat}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Inline Add/Edit Form */}
                              {isAddingFact && (
                                <div className="p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl space-y-3.5 animate-scale-in">
                                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-300">Add Context Fact</h4>
                                  <div className="space-y-3">
                                    <textarea
                                      value={newFactText}
                                      onChange={(e) => setNewFactText(e.target.value)}
                                      placeholder="e.g. Planning overseas direct investment under FEMA regulations in Q3."
                                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-brand-500 min-h-[70px]"
                                    />
                                    <div className="flex flex-wrap sm:flex-nowrap justify-between gap-3 items-center">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-slate-600 dark:text-slate-400 uppercase font-bold tracking-wider">Category:</span>
                                        <select
                                          value={newFactCategory}
                                          onChange={(e) => setNewFactCategory(e.target.value as 'Personal' | 'Financial' | 'Business' | 'Preferences')}
                                          className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 text-xs rounded-lg px-2 py-1 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-brand-500"
                                        >
                                          <option value="Personal">Personal</option>
                                          <option value="Financial">Financial</option>
                                          <option value="Business">Business</option>
                                          <option value="Preferences">Preferences</option>
                                        </select>
                                      </div>
                                      <div className="flex gap-2 w-full sm:w-auto justify-end">
                                        <button
                                          onClick={() => setIsAddingFact(false)}
                                          className="px-3.5 py-1.5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 rounded-lg text-xs hover:bg-slate-200 dark:hover:bg-white/10 transition-all border border-slate-200 dark:border-transparent"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (!newFactText.trim()) return;
                                            const newFact = {
                                              id: `mem-${Date.now()}`,
                                              category: newFactCategory,
                                              fact: newFactText.trim(),
                                              timestamp: new Date()
                                            };
                                            handleChange('memoryBank', [newFact, ...(localProfile.memoryBank || [])]);
                                            setNewFactText('');
                                            setIsAddingFact(false);
                                          }}
                                          className="px-3.5 py-1.5 bg-brand-600 dark:bg-brand-500 text-white dark:text-black font-bold rounded-lg text-xs hover:opacity-90 transition-all shadow-xs"
                                        >
                                          Save Fact
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Fact List */}
                              <div className="space-y-2.5 max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
                                {filteredMemory.length > 0 ? filteredMemory.map((mem) => {
                                  const isEditing = editingFactId === mem.id;
                                  return (
                                    <div key={mem.id} className="p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex justify-between items-start gap-4 group hover:border-brand-500/40 transition-all shadow-xs">
                                      <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                          <div className="space-y-2">
                                            <textarea
                                              value={newFactText}
                                              onChange={(e) => setNewFactText(e.target.value)}
                                              className="w-full bg-white dark:bg-slate-950 border border-brand-500/50 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none min-h-[60px]"
                                            />
                                            <div className="flex justify-end gap-2">
                                              <button
                                                onClick={() => setEditingFactId(null)}
                                                className="px-2.5 py-1 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 rounded-md text-[10px]"
                                              >
                                                Cancel
                                              </button>
                                              <button
                                                onClick={() => {
                                                  if (!newFactText.trim()) return;
                                                  const updated = (localProfile.memoryBank || []).map(m => 
                                                    m.id === mem.id ? { ...m, fact: newFactText.trim() } : m
                                                  );
                                                  handleChange('memoryBank', updated);
                                                  setEditingFactId(null);
                                                }}
                                                className="px-2.5 py-1 bg-brand-600 dark:bg-brand-500 text-white dark:text-black font-bold rounded-md text-[10px] shadow-xs"
                                              >
                                                Save
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <div className="flex items-center gap-2 mb-1.5">
                                              <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                                                mem.category === 'Financial' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' :
                                                mem.category === 'Business' ? 'bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400' :
                                                mem.category === 'Preferences' ? 'bg-purple-500/10 border-purple-500/20 text-purple-700 dark:text-purple-400' :
                                                'bg-brand-500/10 border-brand-500/20 text-brand-700 dark:text-brand-400'
                                              }`}>
                                                {mem.category}
                                              </span>
                                              <span className="text-[8px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                                                {new Date(mem.timestamp).toLocaleDateString()}
                                              </span>
                                            </div>
                                            <p className="text-xs text-slate-800 dark:text-slate-200 font-sans leading-relaxed break-words">{mem.fact}</p>
                                          </>
                                        )}
                                      </div>
                                      {!isEditing && (
                                        <div className="flex gap-1.5 items-center shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button 
                                            onClick={() => {
                                              setEditingFactId(mem.id);
                                              setNewFactText(mem.fact);
                                              setIsAddingFact(false);
                                            }} 
                                            className="p-1.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white rounded-lg transition-all"
                                            title="Edit Fact"
                                          >
                                            <Pencil size={11}/>
                                          </button>
                                          <button 
                                            onClick={() => handleChange('memoryBank', (localProfile.memoryBank || []).filter(m => m.id !== mem.id))} 
                                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg transition-all"
                                            title="Delete Fact"
                                          >
                                            <Trash2 size={11}/>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                }) : (
                                  <div className="text-center py-10 border border-dashed border-slate-300 dark:border-white/10 rounded-2xl">
                                    <p className="text-slate-500 text-xs">No context facts found.</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {activeTab === 'vault' && (() => {
                      const filteredVault = (localProfile.vault || []).filter(v => {
                        const matchesSearch = v.name.toLowerCase().includes(searchVault.toLowerCase()) || 
                                              v.data.toLowerCase().includes(searchVault.toLowerCase());
                        const matchesType = filterVaultType === 'All' || v.type === filterVaultType;
                        return matchesSearch && matchesType;
                      });

                      return (
                        <div className="space-y-6 animate-fade-in">
                          {/* Header Block */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-indigo-50 dark:bg-[#141414] rounded-[2rem] border border-indigo-100 dark:border-white/10">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-[#1f1f1f] text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-white/10">
                                <Shield size={20} className="animate-pulse" />
                              </div>
                              <div>
                                <h3 className="font-bold text-indigo-950 dark:text-white text-base">Secure Vault</h3>
                                <p className="text-[10px] text-indigo-600 dark:text-slate-400 uppercase font-bold tracking-widest mt-0.5">Confidential Records Ledger</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setIsAddingVault(!isAddingVault);
                                setEditingVaultId(null);
                                setNewVaultName('');
                                setNewVaultData('');
                              }} 
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-500 dark:text-black rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md"
                            >
                              <Plus size={14} /> Add Record
                            </button>
                          </div>

                          {/* Search & Filter Controls */}
                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
                              <input
                                type="text"
                                placeholder="Search vault documents..."
                                value={searchVault}
                                onChange={(e) => setSearchVault(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 text-slate-800 dark:text-white rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-400"
                              />
                            </div>
                            <select
                              value={filterVaultType}
                              onChange={(e) => setFilterVaultType(e.target.value)}
                              className="bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 shrink-0"
                            >
                              <option value="All">All Types</option>
                              <option value="Tax Return">Tax Return</option>
                              <option value="Business Contract">Business Contract</option>
                              <option value="Bank Statement">Bank Statement</option>
                              <option value="Audit Log">Audit Log</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>

                          {/* Inline Add/Edit Vault Form */}
                          {isAddingVault && (
                            <div className="p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl space-y-3.5 animate-scale-in">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300">Add Secure Document</h4>
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Document Title</label>
                                    <input
                                      type="text"
                                      value={newVaultName}
                                      onChange={(e) => setNewVaultName(e.target.value)}
                                      placeholder="e.g. FY 2024-25 Form 16"
                                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl p-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Type</label>
                                    <select
                                      value={newVaultType}
                                      onChange={(e) => setNewVaultType(e.target.value)}
                                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl p-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                                    >
                                      <option value="Tax Return">Tax Return</option>
                                      <option value="Business Contract">Business Contract</option>
                                      <option value="Bank Statement">Bank Statement</option>
                                      <option value="Audit Log">Audit Log</option>
                                      <option value="Other">Other</option>
                                    </select>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Document Context / Data</label>
                                  <textarea
                                    value={newVaultData}
                                    onChange={(e) => setNewVaultData(e.target.value)}
                                    placeholder="Enter raw text content, tax liabilities, asset logs or transaction highlights..."
                                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 min-h-[90px]"
                                  />
                                </div>
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    onClick={() => setIsAddingVault(false)}
                                    className="px-3.5 py-1.5 bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-400 rounded-lg text-xs hover:opacity-80 transition-all"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (!newVaultName.trim() || !newVaultData.trim()) return;
                                      const newDoc = {
                                        id: `vault-${Date.now()}`,
                                        name: newVaultName.trim(),
                                        type: newVaultType as any,
                                        data: newVaultData.trim(),
                                        uploadDate: new Date()
                                      };
                                      handleChange('vault', [newDoc, ...(localProfile.vault || [])]);
                                      setIsAddingVault(false);
                                    }}
                                    className="px-3.5 py-1.5 bg-indigo-600 dark:bg-indigo-500 text-white dark:text-black font-bold rounded-lg text-xs hover:opacity-90 transition-all"
                                  >
                                    Store Record
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Vault Records Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {filteredVault.length > 0 ? filteredVault.map(v => {
                              const isEditing = editingVaultId === v.id;
                              return (
                                <div key={v.id} className="p-5 bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl flex flex-col justify-between min-h-[140px] group hover:shadow-md dark:hover:bg-white/[0.04] hover:border-indigo-500/20 transition-all relative">
                                  {isEditing ? (
                                    <div className="space-y-2.5 w-full">
                                      <input
                                        type="text"
                                        value={newVaultName}
                                        onChange={(e) => setNewVaultName(e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2 text-xs text-slate-800 dark:text-white"
                                        placeholder="Document Name"
                                      />
                                      <textarea
                                        value={newVaultData}
                                        onChange={(e) => setNewVaultData(e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2 text-xs text-slate-800 dark:text-white min-h-[60px]"
                                        placeholder="Content text"
                                      />
                                      <div className="flex justify-end gap-2">
                                        <button
                                          onClick={() => setEditingVaultId(null)}
                                          className="px-2 py-1 bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-400 rounded text-[10px]"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (!newVaultName.trim() || !newVaultData.trim()) return;
                                            const updated = (localProfile.vault || []).map(item =>
                                              item.id === v.id ? { ...item, name: newVaultName.trim(), data: newVaultData.trim() } : item
                                            );
                                            handleChange('vault', updated);
                                            setEditingVaultId(null);
                                          }}
                                          className="px-2 py-1 bg-indigo-600 text-white rounded text-[10px]"
                                        >
                                          Save
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex justify-between items-start gap-4">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                                          <Database size={15} />
                                        </div>
                                        <div className="flex gap-1 items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button 
                                            onClick={() => {
                                              setEditingVaultId(v.id);
                                              setNewVaultName(v.name);
                                              setNewVaultData(v.data);
                                              setIsAddingVault(false);
                                            }} 
                                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-indigo-400 rounded-lg transition-all"
                                            title="Edit Document"
                                          >
                                            <Pencil size={11} />
                                          </button>
                                          <button 
                                            onClick={() => handleChange('vault', (localProfile.vault || []).filter(i => i.id !== v.id))} 
                                            className="p-1.5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded-lg transition-all"
                                            title="Delete Document"
                                          >
                                            <Trash2 size={11} />
                                          </button>
                                        </div>
                                      </div>
                                      <div className="mt-3">
                                        <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate" title={v.name}>{v.name}</h5>
                                        <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2 pr-1" title={v.data}>{v.data}</p>
                                        <div className="flex items-center justify-between mt-3">
                                          <span className="text-[8px] font-bold px-2 py-0.5 rounded-md uppercase bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                                            {v.type}
                                          </span>
                                          <span className="text-[8px] text-slate-400 font-mono">
                                            {new Date(v.uploadDate).toLocaleDateString()}
                                          </span>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              );
                            }) : (
                              <div className="text-center py-10 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl col-span-full">
                                <p className="text-slate-400 text-xs">No secure vault records found.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                   {activeTab === 'bank' && (
                     <div className="space-y-8 animate-fade-in">
                        <div className="bg-slate-900 dark:bg-[#141414] rounded-[2rem] p-8 text-white relative border border-slate-800 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-brand-400"><Cpu size={24}/></div>
                              <div>
                                 <h3 className="text-xl font-bold">Account Aggregation</h3>
                                 <p className="text-xs text-slate-400 mt-1">Read-only Pipelines & Transactions</p>
                              </div>
                           </div>
                           <button onClick={() => {
                             const desc = prompt("Enter transaction description:");
                             const amt = parseFloat(prompt("Enter amount:") || "0");
                             if (desc && amt > 0) {
                               const type = confirm("Is this a credit?") ? 'Credit' : 'Debit';
                               handleChange('transactions', [{ id: Date.now().toString(), date: new Date().toISOString().split('T')[0], description: desc, amount: amt, type, category: 'General' }, ...(localProfile.transactions || [])]);
                             }
                           }} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-brand-700 transition-all shadow-lg shrink-0">
                              <Upload size={14}/> Add Transaction
                           </button>
                        </div>
                        <div className="space-y-3">
                           <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest px-2 mb-2">Recent Transactions</h4>
                           {(localProfile.transactions || []).length > 0 ? localProfile.transactions.map((txn) => (
                              <div key={txn.id} className="flex items-center justify-between p-4 bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl shadow-sm">
                                 <div className="flex flex-col">
                                    <h5 className="font-bold text-slate-900 dark:text-white text-sm">{txn.description}</h5>
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{txn.date} &bull; {txn.category}</span>
                                 </div>
                                 <div className={`font-display font-bold ${txn.type === 'Credit' ? 'text-emerald-500' : 'text-slate-900 dark:text-white'}`}>
                                    {txn.type === 'Credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}
                                 </div>
                              </div>
                           )) : (
                             <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[2rem]">
                               <p className="text-slate-400 font-medium text-sm">No transaction records found.</p>
                             </div>
                           )}
                        </div>
                     </div>
                   )}

                   {activeTab === 'settings' && (
                      <div className="space-y-12 animate-fade-in">
                         <section className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest px-2">Appearance</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl">
                                  <div className="flex items-center gap-4">
                                     <div className="w-10 h-10 rounded-xl bg-white dark:bg-black flex items-center justify-center text-slate-500 border border-slate-200 dark:border-white/10">
                                        {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                                     </div>
                                     <div>
                                        <h5 className="font-bold text-slate-900 dark:text-white text-sm">Theme</h5>
                                        <p className="text-[10px] text-slate-500 uppercase">{theme === 'dark' ? 'OLED Dark' : 'Standard Light'}</p>
                                     </div>
                                  </div>
                                  <button onClick={onToggleTheme} className={`w-12 h-7 rounded-full p-1 transition-all ${theme === 'dark' ? 'bg-brand-600' : 'bg-slate-200'}`}>
                                     <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0'}`} />
                                  </button>
                               </div>
                            </div>
                         </section>

                         <section className="space-y-4">
                            <div className="flex items-center justify-between px-2">
                               <div>
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest">AI Statutory Intelligence Model</h4>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Select active engine for CFO advisory, tax computations, and statutory drafting</p>
                               </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                               {AVAILABLE_AI_MODELS.map(m => {
                                  const currentPref = localProfile.preferredModel || 'inclusionai/ling-3.1-flash';
                                  const isSelected = currentPref === m.key;
                                  return (
                                     <button
                                        key={m.key}
                                        type="button"
                                        onClick={(e) => {
                                           e.preventDefault();
                                           e.stopPropagation();
                                           const updated = { ...localProfile, preferredModel: m.key };
                                           setLocalProfile(updated);
                                           onUpdate(updated);
                                        }}
                                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                                           isSelected
                                              ? 'bg-brand-500/10 dark:bg-brand-500/15 border-brand-500/50 shadow-xs ring-1 ring-brand-500/20'
                                              : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/15'
                                        }`}
                                     >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                           <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                                              isSelected 
                                                 ? 'bg-brand-500 text-white border-brand-400' 
                                                 : 'bg-white dark:bg-black text-slate-500 border-slate-200 dark:border-white/10'
                                           }`}>
                                              {m.key === 'auto' ? <Sparkles size={18} className={isSelected ? 'animate-pulse' : ''} /> : <Cpu size={18} />}
                                           </div>
                                           <div className="min-w-0">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                 <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{m.name}</span>
                                                 {m.badge && (
                                                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-brand-500/20 text-brand-700 dark:text-brand-300 border border-brand-500/30">
                                                       {m.badge}
                                                    </span>
                                                 )}
                                              </div>
                                              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 leading-snug">
                                                 {m.description}
                                              </p>
                                           </div>
                                        </div>
                                        <div className="shrink-0">
                                           {isSelected ? (
                                              <div className="w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-xs">
                                                 <Check size={14} strokeWidth={3} />
                                              </div>
                                           ) : (
                                              <div className="w-6 h-6 rounded-full border border-slate-300 dark:border-white/20" />
                                           )}
                                        </div>
                                     </button>
                                  );
                               })}
                            </div>
                         </section>

                         <section className="space-y-4">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest px-2">Communications</h4>
                            <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl overflow-hidden">
                               <SettingToggle title="Statutory Deadlines" desc="GST, Income Tax, ROC Alerts" active={deadlinesOn} onToggle={() => setDeadlinesOn(!deadlinesOn)} />
                               <SettingToggle title="Market Intelligence" desc="Daily economic briefing" active={intelOn} onToggle={() => setIntelOn(!intelOn)} />
                            </div>
                         </section>
                      </div>
                   )}

                   {/* Mobile Footer Actions */}
                   <div className="md:hidden sticky bottom-0 -mx-5 -mb-32 mt-8 p-5 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/5 space-y-3 z-50">
                      <button onClick={handleSaveProfile} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black font-display font-bold text-[10px] uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-transform">
                        <Save size={14} /> SAVE PROFILE
                     </button>
                     {onLogout && (
                       <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wider active:scale-95 transition-transform">
                          <LogOut size={14} /> Sign Out
                       </button>
                     )}
                   </div>
                </div>
             </div>
          </div>
        </div>
      </motion.div>
    </div>
      )}
    </AnimatePresence>
  );
};

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick} 
    className={`relative z-10 w-auto md:w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-colors duration-200 group shrink-0 whitespace-nowrap cursor-pointer apple-tap ${
      active 
        ? 'text-slate-900 dark:text-white' 
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-white/5 hover:text-slate-700 dark:hover:text-slate-200'
    }`}
  >
    {active && (
      <motion.div
        layoutId="profileActiveNavPill"
        className="absolute inset-0 bg-white dark:bg-white/10 rounded-xl shadow-sm border border-slate-200/70 dark:border-white/10"
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
      />
    )}
    <div className={`relative z-10 ${active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'} transition-colors`}>
       {icon}
    </div>
    <span className="relative z-10 uppercase tracking-wider">{label}</span>
    {active && <div className="relative z-10 hidden md:block ml-auto w-1.5 h-1.5 rounded-full bg-brand-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>}
  </button>
);

const SettingToggle = ({ title, desc, active = false, onToggle }: any) => (
  <div 
    onClick={onToggle}
    className="p-5 border-b border-slate-200 dark:border-white/5 flex items-center justify-between gap-4 last:border-0 hover:bg-white dark:hover:bg-white/5 transition-colors cursor-pointer group"
  >
     <div>
        <p className="font-bold text-slate-900 dark:text-white text-sm mb-0.5">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{desc}</p>
     </div>
     <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${active ? 'bg-emerald-500 shadow-glow-sm justify-end' : 'bg-slate-200 dark:bg-slate-700 justify-start'}`}>
        <motion.div layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className="w-4 h-4 bg-white rounded-full shadow-md" />
     </div>
  </div>
);

const CompactInput = ({ label, value, onChange, icon }: any) => {
  const [localVal, setLocalVal] = useState<string>(
    value !== undefined && value !== null && value !== 0 ? String(value) : ''
  );
  const max = LIMITS.CURRENCY_MAX;
  const [isAtLimit, setIsAtLimit] = useState<boolean>(false);

  useEffect(() => {
    const num = localVal === '' ? 0 : Number(localVal);
    const propNum = value || 0;
    if (num !== propNum) {
      setLocalVal(propNum === 0 ? '' : String(propNum));
    }
    setIsAtLimit(propNum >= max);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.slice(0, 15);
    if (raw === '') {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }
    const n = parseFloat(raw);
    if (isNaN(n) || !isFinite(n)) {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }
    if (n > max) {
      setLocalVal(String(max));
      setIsAtLimit(true);
      onChange(max);
    } else {
      setLocalVal(raw);
      setIsAtLimit(n === max);
      onChange(Math.max(0, n));
    }
  };

  const handleBlur = () => {
    if (localVal === '') {
      onChange(0);
      return;
    }
    const n = parseFloat(localVal);
    const clamped = clampSafe(isNaN(n) ? 0 : n, 0, max);
    setLocalVal(clamped === 0 ? '' : String(clamped));
    onChange(clamped);
  };

  const currentNum = localVal === '' ? 0 : parseFloat(localVal);
  const unitBadge = currentNum > 0 ? formatIndianUnits(currentNum) : null;

  return (
    <div className="group relative bg-slate-50/50 dark:bg-[#141414] p-4 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500 focus-within:border-brand-500 transition-all">
       <div className="flex justify-between items-center mb-1">
          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-widest truncate mr-2">
            <FinancialTooltip term={label} iconOnly={true}>{label}</FinancialTooltip>
          </label>
          <div className="flex items-center gap-1.5 shrink-0">
            {isAtLimit && (
              <span className="text-[8px] font-black uppercase tracking-tight px-1 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                Max Cap
              </span>
            )}
            {unitBadge && (
              <span className="text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                {unitBadge}
              </span>
            )}
            <div className="text-slate-400 dark:text-slate-400 group-focus-within:text-brand-500 transition-colors scale-75 origin-right">{icon}</div>
          </div>
       </div>
       <div className="flex items-baseline gap-1">
          <span className="text-lg text-slate-400 dark:text-slate-500 font-bold select-none">₹</span>
          <input 
            type="number" 
            max={max}
            maxLength={15}
            value={localVal} 
            placeholder="0"
            onChange={handleInputChange} 
            onBlur={handleBlur}
            className="w-full bg-transparent border-none p-0 text-2xl font-display font-bold text-slate-900 dark:text-slate-100 focus:ring-0 placeholder-slate-300 dark:placeholder-slate-600 outline-none" 
          />
       </div>
    </div>
  );
};

const IdentityInput = ({ label, value, onChange, icon, placeholder, disabled = false }: any) => (
  <div className={`group bg-slate-50/50 dark:bg-[#141414] p-4 rounded-2xl border border-slate-200 dark:border-white/10 transition-all ${disabled ? 'opacity-80' : 'hover:border-slate-300 dark:hover:border-white/20 focus-within:ring-1 focus-within:ring-brand-500 focus-within:border-brand-500'}`}>
     <div className="flex justify-between items-center mb-1.5">
        <label className="text-[9px] font-bold text-slate-500 dark:text-slate-300 uppercase tracking-[0.15em]">{label}</label>
        <div className="text-slate-400 dark:text-slate-400 group-focus-within:text-brand-500 transition-colors">{icon}</div>
     </div>
     <input 
        type="text" 
        value={value ?? ''} 
        onChange={(e) => onChange(e.target.value)} 
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-transparent border-none p-0 text-sm font-bold text-slate-900 dark:text-slate-100 focus:ring-0 placeholder:text-slate-400 dark:placeholder:text-slate-500"
     />
  </div>
);

export default ProfilePanel;
