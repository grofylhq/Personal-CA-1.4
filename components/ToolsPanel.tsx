
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TOOLS } from '../constants';
import { 
  Calculator, TrendingUp, FileText, Activity, Calendar, 
  X, ArrowRight, Home, Percent, Coins, PieChart, BarChart2, TrendingDown, Scale, ChevronLeft, Lock, Landmark, ShieldCheck, Target, Sparkles,
  Maximize2, Minimize2
} from 'lucide-react';
import GSTCalculator from './calculators/GSTCalculator';
import SIPCalculator from './calculators/SIPCalculator';
import IncomeTaxEstimator from './calculators/IncomeTaxEstimator';
import HRACalculator from './calculators/HRACalculator';
import LoanEMICalculator from './calculators/LoanEMI';
import StartupRunway from './calculators/StartupRunway';
import CAGRCalculator from './calculators/CAGRCalculator';
import MarginCalculator from './calculators/MarginCalculator';
import BreakEvenCalculator from './calculators/BreakEvenCalculator';
import InflationCalculator from './calculators/InflationCalculator';
import ComplianceCalendar from './calculators/ComplianceCalendar';
import CapitalGainsCalculator from './calculators/CapitalGainsCalculator';
import NPSCalculator from './calculators/NPSCalculator';
import GratuityCalculator from './calculators/GratuityCalculator';
import FDCalculator from './calculators/FDCalculator';
import ELSSCalculator from './calculators/ELSSCalculator';
import GoalWizard from './calculators/GoalWizard';
import TaxMinimizer from './calculators/TaxMinimizer';
import DepreciationCalculator from './calculators/DepreciationCalculator';
import LeaseVsBuyCalculator from './calculators/LeaseVsBuyCalculator';
import StartupOpportunities from './calculators/StartupOpportunities';
import DocumentAuditor from './calculators/DocumentAuditor';
import { Logo } from './Logo';
import { UserProfile } from '../types';
import { ModulePathway } from './ModulePathway';

interface ToolsPanelProps {
  isOpen: boolean;
  activeToolId: string | null;
  onClose: () => void;
  onSelectTool: (id: string) => void;
  toolData: any;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onConsultPathway: (prompt: string) => void;
  isConsultationSidebarOpen?: boolean;
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({ 
  isOpen, activeToolId, onClose, onSelectTool, toolData, profile, onUpdateProfile, onConsultPathway, isConsultationSidebarOpen 
}) => {
  const [isExpandedWidth, setIsExpandedWidth] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    // Reset expand mode when opening tool panel
    if (!isOpen) {
      setIsExpandedWidth(false);
    }
  }, [isOpen]);

  const getPanelWidthClass = () => {
    if (isExpandedWidth) {
      if (isConsultationSidebarOpen) {
        return 'md:left-0 lg:left-72 md:w-auto right-0';
      }
      return 'md:left-0 md:w-full right-0';
    }
    if (activeToolId) {
      return 'sm:w-[88vw] sm:max-w-[740px] lg:w-[780px] xl:w-[900px]';
    }
    return 'sm:w-[420px] md:w-[460px] lg:w-[480px]';
  };

  const getIcon = (iconName: string, active: boolean) => {
    const props = { 
      size: 20, 
      className: `transition-colors duration-300 ${active ? 'text-brand-600' : 'text-slate-400 dark:text-slate-500 group-hover:text-brand-600 dark:group-hover:text-brand-400'}` 
    };
    
    switch (iconName) {
      case 'Calculator': return <Calculator {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'FileText': return <FileText {...props} />;
      case 'Activity': return <Activity {...props} />;
      case 'Calendar': return <Calendar {...props} />;
      case 'Home': return <Home {...props} />;
      case 'Percent': return <Percent {...props} />;
      case 'Coins': return <Coins {...props} />;
      case 'PieChart': return <PieChart {...props} />;
      case 'BarChart2': return <BarChart2 {...props} />;
      case 'TrendingDown': return <TrendingDown {...props} />;
      case 'Scale': return <Scale {...props} />;
      case 'Lock': return <Lock {...props} />;
      case 'Landmark': return <Landmark {...props} />;
      case 'ShieldCheck': return <ShieldCheck {...props} />;
      case 'Target': return <Target {...props} />;
      default: return <Calculator {...props} />;
    }
  };

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'gst_calculator': return <GSTCalculator initialData={toolData} />;
      case 'sip_planner': return <SIPCalculator initialData={toolData} profile={profile} onUpdateProfile={onUpdateProfile} onConsultPathway={onConsultPathway} />;
      case 'income_tax_estimator': return <IncomeTaxEstimator initialData={toolData} profile={profile} />;
      case 'hra_calculator': return <HRACalculator initialData={toolData} />;
      case 'loan_emi': return <LoanEMICalculator initialData={toolData} profile={profile} onUpdateProfile={onUpdateProfile} />;
      case 'startup_runway': return <StartupRunway initialData={toolData} />;
      case 'cagr_calculator': return <CAGRCalculator initialData={toolData} />;
      case 'margin_calculator': return <MarginCalculator initialData={toolData} />;
      case 'break_even': return <BreakEvenCalculator initialData={toolData} />;
      case 'inflation_calculator': return <InflationCalculator initialData={toolData} />;
      case 'compliance_calendar': return <ComplianceCalendar profile={profile} onUpdateProfile={onUpdateProfile} />;
      case 'capital_gains_calculator': return <CapitalGainsCalculator initialData={toolData} profile={profile} onConsultPathway={(prompt) => { onConsultPathway(prompt); onClose(); }} />;
      case 'nps_calculator': return <NPSCalculator initialData={toolData} />;
      case 'gratuity_calculator': return <GratuityCalculator initialData={toolData} />;
      case 'fd_calculator': return <FDCalculator initialData={toolData} />;
      case 'elss_calculator': return <ELSSCalculator initialData={toolData} profile={profile} onUpdateProfile={onUpdateProfile} />;
      case 'tax_minimizer': return <TaxMinimizer initialData={toolData} profile={profile} onUpdateProfile={onUpdateProfile} />;
      case 'depreciation_calculator': return <DepreciationCalculator initialData={toolData} />;
      case 'lease_vs_buy': return <LeaseVsBuyCalculator initialData={toolData} />;
      case 'goal_wizard': return <GoalWizard profile={profile} onUpdateProfile={onUpdateProfile} />;
      case 'startup_opportunities': return <StartupOpportunities onConsultCFO={(prompt) => { onConsultPathway(prompt); onClose(); }} />;
      case 'document_auditor': return <DocumentAuditor />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-96 text-center px-6 animate-fade-in">
            <div className="w-24 h-24 rounded-3xl bg-slate-50 dark:bg-slate-850 flex items-center justify-center mb-6 shadow-inner text-slate-300 dark:text-slate-600">
               <Calculator size={40} />
            </div>
            <h3 className="text-lg font-display font-bold text-slate-800 dark:text-white mb-2">Interface Pending</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-[250px] leading-relaxed">
              The {TOOLS.find(t => t.id === activeToolId)?.name} interface is currently under development.
            </p>
          </div>
        );
    }
  };

  const categories = Array.from(new Set(TOOLS.map(t => t.category)));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 bg-slate-900/20 dark:bg-black/65 backdrop-blur-[2px] z-40 cursor-pointer"
            onClick={onClose}
          />

          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 36, mass: 1 }}
            className={`fixed inset-y-0 right-0 z-50 w-full ${getPanelWidthClass()} bg-white dark:bg-black shadow-2xl transition-all duration-300`}
          >
            <div className="h-full flex flex-col bg-white dark:bg-black border-l border-slate-200 dark:border-white/[0.08] transition-colors">
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-white/[0.08] flex justify-between items-center gap-2 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md sticky top-0 z-20 pt-safe">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {activeToolId ? (
                <button 
                  onClick={() => onSelectTool('')} 
                  className="min-w-[44px] min-h-[44px] -ml-1.5 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-[#141414] text-slate-600 dark:text-slate-300 transition-colors shrink-0 cursor-pointer active:scale-95"
                  title="Back to financial tools list"
                  aria-label="Back to financial tools list"
                >
                  <ChevronLeft size={22} />
                </button>
              ) : (
                <Logo size={38} className="shadow-lg rounded-xl shrink-0" />
              )}
              
              <div className="min-w-0">
                <h2 className="font-display font-bold text-slate-900 dark:text-white text-sm sm:text-base md:text-lg leading-tight uppercase tracking-tight truncate">
                  {activeToolId === 'startup_opportunities' ? 'Startup Hub · Opportunities' : (activeToolId ? TOOLS.find(t => t.id === activeToolId)?.name : 'Financial Tools')}
                </h2>
                {!activeToolId ? (
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-medium truncate">22 Statutory &amp; Financial Utilities</p>
                ) : (
                  <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-zinc-500 truncate">
                    {TOOLS.find(t => t.id === activeToolId)?.category?.replace('_', ' ') || 'Statutory Utility'}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setIsExpandedWidth(!isExpandedWidth)}
                className="hidden sm:flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl text-xs font-mono font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141414] transition-all border border-slate-200 dark:border-white/10 cursor-pointer"
                title={isExpandedWidth ? "Restore drawer width" : "Expand workspace to full width"}
                aria-label={isExpandedWidth ? "Restore drawer width" : "Expand workspace to full width"}
              >
                {isExpandedWidth ? (
                  <>
                    <Minimize2 size={14} />
                    <span className="hidden lg:inline">Compact</span>
                  </>
                ) : (
                  <>
                    <Maximize2 size={14} />
                    <span className="hidden lg:inline">Expand</span>
                  </>
                )}
              </button>
              
              <button 
                onClick={onClose} 
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141414] transition-all cursor-pointer active:scale-95"
                title="Close panel"
                aria-label="Close panel"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Category Filter Pills (Apple Segmented Style) */}
          {!activeToolId && (
            <div className="px-4 sm:px-6 py-2.5 border-b border-slate-100 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#0a0a0a] overflow-x-auto scrollbar-none flex items-center gap-1.5 shrink-0">
              {['all', ...categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative z-10 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-mono font-medium capitalize whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    selectedCategory === cat
                      ? 'text-white dark:text-black font-bold'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {selectedCategory === cat && (
                    <motion.div
                      layoutId="activeToolsCategoryPill"
                      className="absolute inset-0 bg-slate-900 dark:bg-white rounded-full shadow-xs"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{cat === 'all' ? 'All Utilities' : cat.replace('_', ' ')}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar cq-workspace @container">
            <AnimatePresence mode="wait" initial={false}>
              {activeToolId ? (
                <motion.div
                  key={`tool-${activeToolId}`}
                  initial={{ opacity: 0, x: 28, scale: 0.985, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: 28, scale: 0.985, filter: 'blur(6px)' }}
                  transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
                  className="p-3.5 sm:p-6 md:p-8 pb-24 max-w-5xl mx-auto"
                >
                  {renderActiveTool()}
                </motion.div>
              ) : (
                <motion.div
                  key="tools-index"
                  initial={{ opacity: 0, x: -24, scale: 0.985, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, x: -24, scale: 0.985, filter: 'blur(6px)' }}
                  transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
                  className="p-4 sm:p-6 pb-24 space-y-6"
                >
                  {/* UNIQUE STARTUP OPPORTUNITIES PROMO CARD with Apple Sheen */}
                  {(selectedCategory === 'all' || selectedCategory === 'business') && (
                    <motion.div 
                      whileHover={{ y: -3, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 rounded-2xl p-4 text-white shadow-xl relative overflow-hidden group border border-amber-500/30 dark:border-amber-500/20 animate-fade-in shrink-0 apple-sheen-sweep cursor-pointer"
                    >
                      {/* Glowing amber/gold blur effects */}
                      <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />
                      <div className="absolute -left-12 -top-12 w-28 h-28 bg-amber-600/5 rounded-full blur-2xl" />
                      <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
                      
                      <div className="relative space-y-3.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 bg-amber-500/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-amber-500/20">
                            <Sparkles size={10} className="animate-pulse text-amber-400" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-amber-300">Ecosystem Intelligence</span>
                          </div>
                          <span className="text-[8px] bg-gradient-to-r from-amber-500 to-yellow-600 text-neutral-950 font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-sm">
                            India Portal
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h3 className="font-display font-black text-base leading-tight uppercase tracking-tight text-white bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
                            Startup Opportunities Hub
                          </h3>
                          <p className="text-[11px] text-neutral-300 leading-normal font-medium">
                            Real-time DPIIT grants, elite accelerators, and premier VC programs.
                          </p>
                        </div>

                        <button
                          onClick={() => onSelectTool('startup_opportunities')}
                          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-350 hover:to-yellow-450 active:scale-98 text-neutral-950 font-black text-[11px] uppercase tracking-wider rounded-xl transition-all shadow-[0_3px_15px_rgba(245,158,11,0.2)] group/btn border border-amber-300/30 cursor-pointer"
                        >
                          <span className="text-neutral-950 font-black">Explore Opportunities</span>
                          <ArrowRight size={12} className="text-neutral-950 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {categories
                    .filter(cat => selectedCategory === 'all' || selectedCategory === cat)
                    .map((cat, idx) => (
                    <motion.div 
                      key={cat} 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.3 }}
                      className="space-y-3"
                    >
                      <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-zinc-400 px-2 flex items-center gap-2">
                        <span>{cat.replace('_', ' ')}</span>
                        <span className="h-[1px] flex-1 bg-slate-200 dark:bg-white/10" />
                      </h3>
                      
                      <div className="space-y-2.5">
                        {TOOLS.filter(t => t.category === cat).map((tool) => (
                          <motion.button
                            key={tool.id}
                            whileHover={{ y: -3, scale: 1.012 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: "spring", stiffness: 380, damping: 25 }}
                            onClick={() => onSelectTool(tool.id)}
                            className="w-full flex items-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0a0a0a] border border-slate-200/80 dark:border-white/[0.08] hover:border-brand-500/40 dark:hover:border-white/20 shadow-xs hover:shadow-md transition-colors group text-left relative overflow-hidden cursor-pointer apple-card"
                          >
                            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-white/10 flex items-center justify-center shadow-xs group-hover:scale-110 group-hover:bg-brand-500/10 dark:group-hover:bg-[#1f1f1f] transition-all duration-300 shrink-0 relative z-10">
                              {getIcon(tool.icon, false)}
                            </div>
                            
                            <div className="ml-3.5 flex-1 min-w-0 relative z-10">
                              <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                                {tool.name}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1 font-medium">
                                {tool.description}
                              </p>
                            </div>
                            
                            <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-[#141414] flex items-center justify-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0 ml-2 relative z-10">
                               <ArrowRight size={13} className="text-slate-700 dark:text-zinc-300" />
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </>
      )}
    </AnimatePresence>
  );
};

export default ToolsPanel;
