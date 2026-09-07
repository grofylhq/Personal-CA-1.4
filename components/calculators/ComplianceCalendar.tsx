import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, Clock, AlertTriangle, Settings2, ShieldCheck, Check, X, Info, 
  Zap, Building2, Briefcase, Landmark, User, Sparkles, Plus, Trash2, 
  HelpCircle, CheckCircle2, Filter, ArrowRight, TrendingUp, Search, Bell, BookOpen
} from 'lucide-react';
import { UserProfile } from '../../types';

interface Props {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

interface TrackDef {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
}

const TRACKS: TrackDef[] = [
  { id: 'Income Tax', name: 'Income Tax', icon: <Landmark size={14}/>, color: 'text-blue-500' },
  { id: 'GST', name: 'GST Registered', icon: <ShieldCheck size={14}/>, color: 'text-brand-500' },
  { id: 'ROC', name: 'ROC (Pvt Ltd/LLP)', icon: <Building2 size={14}/>, color: 'text-indigo-500' },
  { id: 'PF/ESI', name: 'Employer (PF/ESI)', icon: <Briefcase size={14}/>, color: 'text-rose-500' },
  { id: 'MSME', name: 'MSME Registered', icon: <Zap size={14}/>, color: 'text-amber-500' },
];

interface PersonaDef {
  id: string;
  name: string;
  desc: string;
  defaultTracks: string[];
  icon: typeof User;
  badgeColor: string;
}

const PERSONAS: PersonaDef[] = [
  { id: 'salaried', name: 'Salaried Individual', desc: 'Form 16 matching, standard 80C, ITR-1 filing', defaultTracks: ['Income Tax'], icon: User, badgeColor: 'bg-blue-500/10 text-blue-500' },
  { id: 'freelancer', name: 'Freelancer / Professional', desc: 'Presumptive Tax (44ADA), quarterly GST returns', defaultTracks: ['Income Tax', 'GST'], icon: Briefcase, badgeColor: 'bg-emerald-500/10 text-emerald-500' },
  { id: 'trader', name: 'F&O / Crypto Trader', desc: 'Capital Gains, Tax Audit (44AB) turnover tests, ITR-3', defaultTracks: ['Income Tax'], icon: TrendingUp, badgeColor: 'bg-amber-500/10 text-amber-500' },
  { id: 'corporate', name: 'Corporate & LLP', desc: 'Pvt Ltd/LLP statutory filings, ROC returns, TDS, PF/ESI', defaultTracks: ['Income Tax', 'GST', 'ROC', 'PF/ESI', 'MSME'], icon: Building2, badgeColor: 'bg-violet-500/10 text-violet-500' },
];

interface CustomEvent {
  id: string;
  title: string;
  date: string;
  cat: string;
  priority: 'High' | 'Medium' | 'Low';
}

export const ComplianceCalendar: React.FC<Props> = ({ profile, onUpdateProfile }) => {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  
  // Custom tasks persisted in localStorage
  const [customEvents, setCustomEvents] = useState<CustomEvent[]>(() => {
    try {
      const saved = localStorage.getItem(`custom_compliance_events_${profile.id || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Completed items list persisted in localStorage
  const [completedEventIds, setCompletedEventIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`completed_compliance_events_${profile.id || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Custom task form state
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-07-31');
  const [newCat, setNewCat] = useState('Income Tax');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');

  // Interactive Explainer state
  const [activeExplainer, setActiveExplainer] = useState<{ title: string; body: string } | null>(null);

  // Auto-detect the user's best fitting persona
  const autoDetectedPersonaId = useMemo(() => {
    const isCorp = profile.complianceTracks.includes('ROC') || profile.companyName || profile.liabilities?.businessLoan > 0;
    if (isCorp) return 'corporate';
    
    const desLower = (profile.designation || '').toLowerCase();
    const indLower = (profile.industryType || '').toLowerCase();
    
    const isFreelance = desLower.includes('freelance') || desLower.includes('consultant') || desLower.includes('independent') || indLower.includes('consulting') || indLower.includes('freelance');
    if (isFreelance) return 'freelancer';
    
    const isTrader = desLower.includes('trader') || desLower.includes('trading') || desLower.includes('investor') || profile.assets?.equity > 150000;
    if (isTrader) return 'trader';
    
    return 'salaried';
  }, [profile]);

  const [activePersona, setActivePersona] = useState<string>(() => {
    const saved = localStorage.getItem(`active_persona_${profile.id || 'default'}`);
    return saved || autoDetectedPersonaId;
  });

  // Save changes to persona
  const handlePersonaChange = (personaId: string) => {
    setActivePersona(personaId);
    localStorage.setItem(`active_persona_${profile.id || 'default'}`, personaId);
    
    // Auto-align tracks
    const targetPersona = PERSONAS.find(p => p.id === personaId);
    if (targetPersona) {
      onUpdateProfile({
        ...profile,
        complianceTracks: targetPersona.defaultTracks
      });
    }
  };

  // Persist custom events
  useEffect(() => {
    localStorage.setItem(`custom_compliance_events_${profile.id || 'default'}`, JSON.stringify(customEvents));
  }, [customEvents, profile.id]);

  // Persist completed list
  useEffect(() => {
    localStorage.setItem(`completed_compliance_events_${profile.id || 'default'}`, JSON.stringify(completedEventIds));
  }, [completedEventIds, profile.id]);

  // Comprehensive baseline statutory events database (re-aligned to 2026-07)
  const statutoryEvents = useMemo(() => {
    const baseList: { id: string; date: string; title: string; cat: string; priority: string; description: string; isCustom?: boolean; }[] = [
      // PF & ESI
      { id: 'pf-jul-26', date: '15 Jul 2026', title: 'PF & ESI Monthly Contribution', cat: 'PF/ESI', priority: 'High', description: 'Mandatory payment for covered corporate setups. Delayed credit results in severe disallowance of expenditure.' },
      { id: 'pf-aug-26', date: '15 Aug 2026', title: 'PF & ESI Monthly Contribution', cat: 'PF/ESI', priority: 'High', description: 'Deposit contribution for July salaries.' },
      
      // TDS Deposit & Return
      { id: 'tds-dep-jul-26', date: '07 Jul 2026', title: 'TDS/TCS Deposit (June)', cat: 'Income Tax', priority: 'High', description: 'Challan 281 filing for TDS deducted on salaries, contractor fees, and professional payments.' },
      { id: 'tds-dep-aug-26', date: '07 Aug 2026', title: 'TDS/TCS Deposit (July)', cat: 'Income Tax', priority: 'High', description: 'Monthly challan 281 filing.' },
      { id: 'tds-ret-q1-26', date: '31 Jul 2026', title: 'Quarterly TDS Statement Return (Q1)', cat: 'Income Tax', priority: 'High', description: 'Form 26Q & 24Q filing for April-June quarter. Heavy penalty of ₹200/day for delayed submission.' },
      
      // ITR Deadlines
      { id: 'itr-nonaudit-26', date: '31 Jul 2026', title: 'ITR Filing (Non-Audit) FY25-26', cat: 'Income Tax', priority: 'High', description: 'Primary income tax return filing deadline for salaried individuals, traders, and presumptive professional accounts.' },
      { id: 'it-audit-rep-26', date: '30 Sep 2026', title: 'Section 44AB Tax Audit Report', cat: 'Income Tax', priority: 'High', description: 'Filing of tax audit report by CA for business accounts exceeding the ₹10Cr (digital) or ₹2Cr limits.' },
      { id: 'itr-audit-26', date: '31 Oct 2026', title: 'ITR Filing (Audit Cases) FY25-26', cat: 'Income Tax', priority: 'High', description: 'Form ITR-3/5/6 filing for auditing individuals, partnerships, and corporate profiles.' },
      
      // Advance Tax
      { id: 'adv-tax-q1-26', date: '15 Jun 2026', title: 'Advance Tax 1st Instalment (15%)', cat: 'Income Tax', priority: 'Medium', description: 'First instalment of advance tax for estimated income tax liability exceeding ₹10,000.' },
      { id: 'adv-tax-q2-26', date: '15 Sep 2026', title: 'Advance Tax 2nd Instalment (45%)', cat: 'Income Tax', priority: 'High', description: 'Second cumulative advance tax payment. Essential to avoid Sec 234C interest penalties.' },
      { id: 'adv-tax-q3-26', date: '15 Dec 2026', title: 'Advance Tax 3rd Instalment (75%)', cat: 'Income Tax', priority: 'High', description: 'Third cumulative advance tax instalment.' },
      { id: 'adv-tax-q4-26', date: '15 Mar 2027', title: 'Advance Tax 4th Instalment (100%)', cat: 'Income Tax', priority: 'High', description: 'Final cumulative advance tax instalment for FY 2026-27.' },

      // GST Monthly GSTR-1
      { id: 'gst-g1-jul-26', date: '11 Jul 2026', title: 'GSTR-1 Monthly Return (June)', cat: 'GST', priority: 'High', description: 'Outward supplies statement for monthly filers. Vital for counterparty Input Tax Credit (ITC) matching.' },
      { id: 'gst-g1-aug-26', date: '11 Aug 2026', title: 'GSTR-1 Monthly Return (July)', cat: 'GST', priority: 'High', description: 'Outward supplies details filing.' },
      
      // GST Monthly GSTR-3B
      { id: 'gst-g3b-jul-26', date: '20 Jul 2026', title: 'GSTR-3B Tax Filing (June)', cat: 'GST', priority: 'High', description: 'Summary monthly return with final tax liability payment and input tax credit claims.' },
      { id: 'gst-g3b-aug-26', date: '20 Aug 2026', title: 'GSTR-3B Tax Filing (July)', cat: 'GST', priority: 'High', description: 'Monthly self-assessment summary filing and tax payment.' },
      
      // Composition & Quarterly GST
      { id: 'gst-cmp08-jul-26', date: '18 Jul 2026', title: 'CMP-08 Composition Payment (Q1)', cat: 'GST', priority: 'Medium', description: 'Statement and tax payment for composition GST dealers for April-June quarter.' },
      
      // ROC corporate filings
      { id: 'roc-mgt7-26', date: '30 Oct 2026', title: 'ROC Form MGT-7 (Annual Return)', cat: 'ROC', priority: 'Medium', description: 'Statutory return with detailed shareholding structure, transfers, and compliance list.' },
      { id: 'roc-aoc4-26', date: '30 Nov 2026', title: 'ROC Form AOC-4 (Financials)', cat: 'ROC', priority: 'High', description: 'Filing of audited balance sheet, profit & loss, and directors report with Registrar of Companies.' },
      
      // MSME
      { id: 'msme-1-oct-26', date: '31 Oct 2026', title: 'Form MSME-1 Half-Yearly Statement', cat: 'MSME', priority: 'Medium', description: 'Return stating payment outstanding to MSME suppliers exceeding 45 days.' }
    ];

    // Filter by tracks selected in profile
    return baseList.filter(ev => (profile.complianceTracks || []).includes(ev.cat));
  }, [profile.complianceTracks]);

  // Combine statutory events with custom ones
  const allMergedEvents = useMemo(() => {
    const formattedCustom = customEvents.map(ev => ({
      id: ev.id,
      date: ev.date, // expecting "YYYY-MM-DD" from date input
      title: ev.title,
      cat: ev.cat,
      priority: ev.priority,
      description: 'Custom self-added compliance reminder.',
      isCustom: true
    }));

    // Parse date formats helper
    const parseEventDate = (dateStr: string) => {
      // If it is in "YYYY-MM-DD"
      if (dateStr.includes('-')) {
        return new Date(dateStr);
      }
      // Else like "15 Jul 2026"
      return new Date(dateStr);
    };

    const combined = [...statutoryEvents, ...formattedCustom];
    
    // Sort chronologically
    return combined.sort((a, b) => {
      return parseEventDate(a.date).getTime() - parseEventDate(b.date).getTime();
    });
  }, [statutoryEvents, customEvents]);

  // Filter & Search the complete timeline
  const processedEvents = useMemo(() => {
    // Current simulated date: 15 Jul 2026
    const today = new Date('2026-07-15T00:00:00Z');

    return allMergedEvents
      .map(ev => {
        const evDate = ev.date.includes('-') ? new Date(ev.date) : new Date(ev.date);
        const diffDays = Math.ceil((evDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
        const isCompleted = completedEventIds.includes(ev.id);
        
        let status = 'Upcoming';
        if (isCompleted) {
          status = 'Completed';
        } else if (diffDays < 0) {
          status = 'Overdue';
        } else if (diffDays <= 7) {
          status = 'Urgent';
        }

        return {
          ...ev,
          status,
          daysLeft: diffDays,
          formattedDateDisplay: ev.date.includes('-') 
            ? new Date(ev.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
            : ev.date.substring(0, 6)
        };
      })
      .filter(ev => {
        // Text search match
        const matchesSearch = ev.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              ev.cat.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Tab category filter
        if (activeFilter === 'All') return matchesSearch;
        if (activeFilter === 'Overdue') return matchesSearch && ev.status === 'Overdue';
        if (activeFilter === 'Completed') return matchesSearch && ev.status === 'Completed';
        return matchesSearch && ev.cat === activeFilter;
      });
  }, [allMergedEvents, completedEventIds, searchQuery, activeFilter]);

  // Smart Context-Aware Dynamic Alerts Engine (Personalized Context Analysis)
  const smartPersonalAlerts = useMemo(() => {
    const alerts = [];

    // Context variable extraction
    const annualIncome = (profile.monthlyIncome || 0) * 12;
    const isSalaried = activePersona === 'salaried';
    const isFreelancer = activePersona === 'freelancer';
    const isTrader = activePersona === 'trader';
    const isCorporate = activePersona === 'corporate';

    // A. Income Tax Regime Recommendation Alert
    if (annualIncome > 750000) {
      alerts.push({
        id: 'regime-opt',
        type: 'warning',
        title: 'Regime Advice (Budget 2025/26)',
        description: `With estimated annual receipts of ₹${annualIncome.toLocaleString('en-IN')}, check your optimal tax route. The Standard Deduction has been raised to ₹75,000 for the New Regime, giving complete tax relief up to ₹7.75 Lakhs.`,
        badge: 'Optimization',
        action: () => setActiveExplainer({
          title: 'New vs Old Regime (Budget 2025/26 Updates)',
          body: `Budget 2025 has enhanced the New Tax Regime (Section 115BAC) significantly:
1. Standard deduction increased from ₹50,000 to ₹75,000.
2. Zero tax bracket up to ₹7 Lakhs of taxable income, expanding the actual effective zero tax to ₹7.75 Lakhs with standard deduction.
3. If your deductions (Section 80C, 24(b) Home loan interest, 80D medical, HRA) are less than ₹3.5 Lakhs cumulative, the NEW regime yields massive savings.
We suggest compiling tax declarations with our estimator tool for exact comparative modeling.`
        })
      });
    }

    // B. High-Income Advance Tax Warning
    if (annualIncome > 1000000 && !isSalaried) {
      alerts.push({
        id: 'adv-tax-warning',
        type: 'danger',
        title: 'Critical: Advance Tax Interest Penalty',
        description: `Non-salaried profile with income above ₹10 Lakhs. Under Section 234C, 15% of your total estimated tax must be paid by June 15 and 45% by September 15. Check your tax liabilities immediately to avoid 1% monthly interest.`,
        badge: 'Financial Risk',
        action: () => setActiveExplainer({
          title: 'Advance Tax Penalties (Section 234B & 234C)',
          body: `Under the Income Tax Act, if your net tax liability (after TDS credits) exceeds ₹10,000 in a Financial Year, you must pay tax in quarterly installments:
- 15% on or before June 15
- 45% on or before September 15
- 75% on or before December 15
- 100% on or before March 15

Failure to pay triggers:
- Section 234C: 1% simple interest per month on the amount of shortfall for 3 months.
- Section 234B: 1% simple interest per month on the balance tax from April 1 if less than 90% of assessed tax is cleared.`
        })
      });
    }

    // C. Home Loan Interest Certificate
    if (profile.liabilities?.homeLoan > 0) {
      alerts.push({
        id: 'home-loan-80c',
        type: 'success',
        title: 'Home Loan Statutory Benefit Detected',
        description: `Your outstanding home loan of ₹${(profile.liabilities.homeLoan).toLocaleString('en-IN')} entitles you to deduct interest payments up to ₹2,00,000 under Section 24(b). Submit your loan interest certificate now.`,
        badge: 'Tax Saving',
        action: () => setActiveExplainer({
          title: 'Home Loan Deductions (Section 24b & Section 80C)',
          body: `An active housing loan provides premium double-tax benefits:
1. Interest Portion (Section 24b): Deduct up to ₹2,00,000 from your gross total income for self-occupied property. No limit for let-out property.
2. Principal Portion (Section 80C): Deduct principal repayment up to ₹1,50,000 (shared budget with PF, ELSS, insurance).
Action: Collect the formal loan repayment statement from your bank showing interest vs principal break-up, and submit it to block excessive TDS cuts.`
        })
      });
    }

    // D. F&O Turnover Tax Audit applicability (Section 44AB)
    if (isTrader && profile.assets?.equity > 200000) {
      alerts.push({
        id: 'trader-audit-check',
        type: 'info',
        title: 'Derivatives Section 44AB Tax Audit',
        description: `Active equity & digital assets managed. Under the current rule, if trading in Futures & Options (F&O), statutory tax audits are required only if your gross turnover crosses ₹10 Crore, provided 95%+ of transactions are digital.`,
        badge: 'Regulatory',
        action: () => setActiveExplainer({
          title: 'F&O Trading Audits & Section 44AB',
          body: `F&O trade profit/loss is treated as Non-Speculative Business Income. 
- Deadlines: July 31 (No Tax Audit) or October 31 (With Tax Audit).
- Audit Applicability: Required under Sec 44AB if business turnover exceeds ₹10 Crores (since stock exchange trades are 100% digital, satisfying the digital limit). 
- Note: If turnover is below ₹2 Crore (or ₹10 Crore digital) but you have active losses and want to claim/carry forward them while declaring income lower than presumptive tax limits, a tax audit is mandatory.`
        })
      });
    }

    // E. GST Threshold Registration Risk
    if (isFreelancer && annualIncome > 2000000 && !profile.complianceTracks.includes('GST')) {
      alerts.push({
        id: 'gst-threshold-alert',
        type: 'warning',
        title: 'GST Mandatory Registration Threshold',
        description: `Your freelancing/consultancy receipts are estimated at ₹${annualIncome.toLocaleString('en-IN')}. The threshold for mandatory GST registration on services is ₹20 Lakhs. Add GST track to prevent tax non-compliance.`,
        badge: 'GST Violation Risk',
        action: () => setActiveExplainer({
          title: 'GST Registration Thresholds for Services',
          body: `In India, obtaining GST registration is compulsory:
1. For Service Providers: If gross aggregate turnover in a financial year exceeds ₹20 Lakhs (₹10 Lakhs for Special Category Hill States).
2. For Goods Suppliers: If turnover exceeds ₹40 Lakhs.
3. For Inter-State E-commerce Sellers: Mandatory from Rupee one.

Continuing to bill clients once you cross the threshold without registration is an offense. Once registered, you must file periodic GSTR-1 & GSTR-3B statements.`
        })
      });
    }

    // F. Re-sync Bank Feeds to Prevent AIS Reconciliation Discrepancy
    const hasDisconnectedBanks = (profile.linkedAccounts || []).some(acc => acc.status === 'Disconnected');
    if (hasDisconnectedBanks) {
      alerts.push({
        id: 'reconciliation-discrepancy',
        type: 'danger',
        title: 'AIS Interest Discrepancy Risk',
        description: `Disconnected bank feeds detected. Income Tax Department matches savings bank interest automatically from AIS (Annual Information Statement). Reconnect accounts immediately.`,
        badge: 'Data Match',
        action: () => setActiveExplainer({
          title: 'Annual Information Statement (AIS) Interest Matching',
          body: `The Income Tax Department receives high-value statements directly from financial institutions:
- All saving account interest, fixed deposit interest, dividend income, and equity transactions are tracked.
- Under Section 285BB, these are populated in your AIS.
- Discrepancies between your filed ITR and AIS lead to automatic computer-generated system defects and demands under Section 143(1).
- Ensure your connected bank accounts are synchronized so that cumulative interest matches the values recorded by the IT Portal.`
        })
      });
    }

    // G. EPF / PPF Minimum Active Check
    if (profile.assets?.epf_ppf > 0) {
      alerts.push({
        id: 'ppf-dormancy-check',
        type: 'info',
        title: 'PPF Statutory Inactivity Warning',
        description: `An active EPF/PPF ledger asset is in your portfolio. Remember to credit at least ₹500 to PPF before March 31, 2026, to avoid penalty and interest freeze.`,
        badge: 'Portfolio Alert',
        action: () => setActiveExplainer({
          title: 'PPF Minimum Annual Deposit Guidelines',
          body: `Public Provident Fund (PPF) accounts require a statutory minimum deposit of ₹500 in every financial year:
- Failure to deposit before March 31 results in the account being marked "Discontinued".
- Discontinued accounts do not earn tax-exempt interest after the due date.
- Reactivating requires a physical petition, paying a penalty of ₹50 per year of default, and depositing the ₹500 arrear installment per year.`
        })
      });
    }

    return alerts;
  }, [profile, activePersona]);

  // Overall compliance progress indicator
  const overallComplianceProgress = useMemo(() => {
    if (processedEvents.length === 0) return 100;
    const completedCount = processedEvents.filter(ev => ev.status === 'Completed').length;
    return Math.round((completedCount / processedEvents.length) * 100);
  }, [processedEvents]);

  // Handler to toggle an event's completion status
  const handleToggleCompleted = (eventId: string) => {
    setCompletedEventIds(prev => {
      const exists = prev.includes(eventId);
      if (exists) {
        return prev.filter(id => id !== eventId);
      } else {
        return [...prev, eventId];
      }
    });
  };

  // Add custom event handler
  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const eventId = `custom-evt-${Date.now()}`;
    const targetDateObj = new Date(newDate);
    const day = targetDateObj.getDate().toString().padStart(2, '0');
    const month = targetDateObj.toLocaleString('en-US', { month: 'short' });
    const year = targetDateObj.getFullYear();
    
    const newCustom: CustomEvent = {
      id: eventId,
      title: newTitle,
      date: `${day} ${month} ${year}`,
      cat: newCat,
      priority: newPriority
    };

    setCustomEvents(prev => [...prev, newCustom]);
    
    // Clear fields
    setNewTitle('');
    setShowAddCustom(false);
  };

  // Delete custom event
  const handleDeleteCustomEvent = (eventId: string) => {
    setCustomEvents(prev => prev.filter(ev => ev.id !== eventId));
    setCompletedEventIds(prev => prev.filter(id => id !== eventId));
  };

  // Quick switch & track toggling handler
  const toggleTrack = (trackId: string) => {
    const current = profile.complianceTracks || [];
    const updated = current.includes(trackId)
      ? current.filter(id => id !== trackId)
      : [...current, trackId];
    
    onUpdateProfile({
      ...profile,
      complianceTracks: updated
    });
  };

  const handleResetInputs = () => {
    setIsConfiguring(false);
    setSearchQuery('');
    setActiveFilter('All');
    setCustomEvents(() => {
      try {
        const saved = localStorage.getItem(`custom_compliance_events_${profile.id || 'default'}`);
        if (saved) return JSON.parse(saved);
      } catch (e) {}
      return [];
    });
    setCompletedEventIds(() => {
      try {
        const saved = localStorage.getItem(`completed_compliance_events_${profile.id || 'default'}`);
        if (saved) return JSON.parse(saved);
      } catch (e) {}
      return [];
    });
    setShowAddCustom(false);
    setNewTitle('');
    setNewDate('2026-07-31');
    setNewCat('Income Tax');
    setNewPriority('High');
    setActiveExplainer(null);
    setActivePersona(() => {
      const saved = localStorage.getItem(`active_persona_${profile.id || 'default'}`);
      return saved ? saved : 'salaried';
    });
  };
  return (
    <div className="space-y-6 animate-slide-up pb-10">
      
      {/* Header section with Stats */}
      <div className="flex flex-col gap-1 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight">Indian Statutory Cockpit</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Automated statutory timeline aligned to 2026-07</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleResetInputs}
              className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all border border-slate-200 dark:border-white/10 shadow-sm shrink-0"
            >
              Reset Inputs
            </button>
            <button 
              onClick={() => setIsConfiguring(!isConfiguring)}
              className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center transition-all ${isConfiguring ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-lg scale-110' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-brand-500'}`}
              title="Configure Compliance Tracks"
            >
              {isConfiguring ? <Check size={18} /> : <Settings2 size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Compliance Health Bento Scoreboard */}
      {!isConfiguring && (
        <div className="grid grid-cols-2 gap-4 p-4 rounded-3xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Compliance Health</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-black text-slate-950 dark:text-white">{overallComplianceProgress}%</span>
              <span className="text-[9px] font-black uppercase text-emerald-500 tracking-wider bg-emerald-500/15 px-1.5 py-0.5 rounded-md">Healthy</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-brand-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${overallComplianceProgress}%` }}
              />
            </div>
          </div>
          <div className="space-y-1 pl-4 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Statutory Persona</span>
              <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wide block truncate mt-1">
                {PERSONAS.find(p => p.id === activePersona)?.name || 'Custom'}
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-semibold italic truncate">Auto-detected optimal profile</span>
          </div>
        </div>
      )}

      {/* User Persona Multi-Tab Selector */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Select Filing Profile</label>
        <div className="grid grid-cols-2 gap-2">
          {PERSONAS.map(p => {
            const IconComponent = p.icon;
            const isSelected = activePersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handlePersonaChange(p.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${isSelected ? 'bg-white dark:bg-slate-900 border-brand-500 dark:border-brand-500 shadow-md scale-[1.01]' : 'bg-slate-50/50 dark:bg-slate-900/30 border-transparent hover:border-slate-100 dark:hover:border-slate-800 opacity-80 hover:opacity-100'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`p-1.5 rounded-lg ${isSelected ? p.badgeColor : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                    <IconComponent size={14} />
                  </div>
                  <span className={`text-xs font-bold ${isSelected ? 'text-slate-950 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{p.name}</span>
                </div>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight line-clamp-1">{p.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Mode: TRACKS CONFIGURATION PANEL */}
      {isConfiguring ? (
        <div className="space-y-4 animate-fade-in border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="bg-brand-50 dark:bg-brand-900/15 border border-brand-100 dark:border-brand-950/40 p-4 rounded-2xl flex items-start gap-3">
            <Info size={18} className="text-brand-600 dark:text-brand-400 mt-0.5 shrink-0" />
            <p className="text-xs text-brand-700 dark:text-brand-300 leading-relaxed font-medium">
              Toggle statutory grids. Your personalized statutory calendar automatically updates events and checks rules matching active legal regimes.
            </p>
          </div>
          
          <div className="grid gap-3">
            {TRACKS.map(track => {
              const isActive = profile.complianceTracks.includes(track.id);
              return (
                <button
                  key={track.id}
                  onClick={() => toggleTrack(track.id)}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all group ${isActive ? 'bg-white dark:bg-slate-900 border-brand-350 dark:border-brand-800 shadow-sm' : 'bg-slate-50/50 dark:bg-black/20 border-transparent opacity-60'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center transition-colors ${isActive ? track.color : 'text-slate-400'}`}>
                      {track.icon}
                    </div>
                    <div className="text-left">
                      <p className={`text-sm font-bold transition-colors ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{track.name}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{isActive ? 'Regime Active' : 'Off Track'}</p>
                    </div>
                  </div>
                  <div className={`w-10 h-6 rounded-full p-1 transition-all ${isActive ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-800'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${isActive ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </button>
              );
            })}
          </div>
          
          <button 
            onClick={() => setIsConfiguring(false)}
            className="w-full py-3 rounded-2xl text-xs font-bold uppercase tracking-wider bg-slate-900 hover:bg-slate-850 text-white dark:bg-white dark:text-black dark:hover:bg-slate-100 transition-colors shadow-lg"
          >
            Apply & Back to Timeline
          </button>
        </div>
      ) : (
        <>
          {/* Active Tracks Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(profile.complianceTracks || []).map(id => (
              <span key={id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-full text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest whitespace-nowrap">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500" /> {id}
              </span>
            ))}
          </div>

          {/* Smart Personal Insights & Alerts Block */}
          {smartPersonalAlerts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Contextual Compliance Alerts</span>
                <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={10} /> Active Engine
                </span>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                {smartPersonalAlerts.map((alert) => (
                  <div 
                    key={alert.id}
                    className={`p-3.5 rounded-2xl border flex gap-3 items-start transition-all ${
                      alert.type === 'danger' 
                        ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/30 text-rose-900 dark:text-rose-100'
                        : alert.type === 'warning'
                          ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30 text-amber-900 dark:text-amber-100'
                          : alert.type === 'success'
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-900 dark:text-emerald-100'
                            : 'bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30 text-indigo-900 dark:text-indigo-100'
                    }`}
                  >
                    <div className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                      alert.type === 'danger' ? 'bg-rose-500 text-white' :
                      alert.type === 'warning' ? 'bg-amber-500 text-slate-900' :
                      alert.type === 'success' ? 'bg-emerald-500 text-white' :
                      'bg-indigo-500 text-white'
                    }`}>
                      <AlertTriangle size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-bold tracking-tight truncate">{alert.title}</h4>
                        <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-white/50 dark:bg-black/30 tracking-wider shrink-0">
                          {alert.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal mt-1">{alert.description}</p>
                      
                      <button 
                        onClick={alert.action}
                        className="text-[10px] font-bold flex items-center gap-1 mt-2 hover:underline opacity-90 hover:opacity-100"
                      >
                        <BookOpen size={10} /> Explainer & Rules <ArrowRight size={8} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline filter panel and searching */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Statutory Timeline</span>
              <button 
                onClick={() => setShowAddCustom(!showAddCustom)}
                className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest flex items-center gap-1 ml-auto"
              >
                {showAddCustom ? <X size={12} /> : <Plus size={12} />} Add Custom Task
              </button>
            </div>

            {/* Custom Task Addition Form */}
            {showAddCustom && (
              <form onSubmit={handleAddCustomEvent} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 space-y-3 animate-fade-in">
                <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Create Custom Statutory Reminder</h4>
                
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Task Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Professional Tax Challan / Audit Meeting" 
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full bg-white dark:bg-black px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:ring-1 focus:ring-brand-500 outline-none text-slate-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Due Date</label>
                    <input 
                      type="date" 
                      value={newDate} 
                      onChange={e => setNewDate(e.target.value)}
                      className="w-full bg-white dark:bg-black px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:ring-1 focus:ring-brand-500 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Category</label>
                    <select 
                      value={newCat} 
                      onChange={e => setNewCat(e.target.value)}
                      className="w-full bg-white dark:bg-black px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs focus:ring-1 focus:ring-brand-500 outline-none text-slate-800 dark:text-white"
                    >
                      <option value="Income Tax">Income Tax</option>
                      <option value="GST">GST Registered</option>
                      <option value="ROC">ROC</option>
                      <option value="PF/ESI">Employer (PF/ESI)</option>
                      <option value="MSME">MSME Registered</option>
                      <option value="Custom">Custom Task</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <div className="flex gap-2">
                    {(['High', 'Medium', 'Low'] as const).map(prio => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setNewPriority(prio)}
                        className={`px-2.5 py-1 text-[9px] font-bold uppercase rounded-md transition-all ${newPriority === prio ? 'bg-slate-900 dark:bg-white text-white dark:text-black' : 'bg-slate-200/50 dark:bg-slate-800 text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-brand-500 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl hover:bg-brand-400 transition-colors shadow-sm"
                  >
                    Add Task
                  </button>
                </div>
              </form>
            )}

            {/* Timeline controls - Search and filter tabs */}
            <div className="space-y-2">
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search timelines (e.g. GST, ITR, PF)" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs rounded-2xl focus:ring-1 focus:ring-brand-500 outline-none text-slate-800 dark:text-white transition-all"
                />
              </div>

              {/* Filtering Sub-Tabs */}
              <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
                {['All', 'Overdue', 'Completed', 'Income Tax', 'GST', 'ROC'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveFilter(tab)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all ${activeFilter === tab ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-md' : 'bg-slate-50 dark:bg-slate-900/60 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline Cards Grid */}
            <div className="space-y-2.5">
              {processedEvents.length > 0 ? (
                processedEvents.map((ev, i) => {
                  const isCompleted = ev.status === 'Completed';
                  const isOverdue = ev.status === 'Overdue';
                  const isUrgent = ev.status === 'Urgent';

                
  return (
                    <div 
                      key={ev.id} 
                      className={`group p-4 rounded-3xl bg-slate-50 dark:bg-slate-900/45 border transition-all relative overflow-hidden ${
                        isCompleted 
                          ? 'border-transparent opacity-60 dark:bg-slate-950/20' 
                          : isOverdue 
                            ? 'border-rose-100/60 dark:border-rose-950/30 hover:border-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.02)]' 
                            : isUrgent 
                              ? 'border-amber-150/60 dark:border-amber-950/30 hover:border-amber-300' 
                              : 'border-transparent dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Circle checkbox to mark complete */}
                        <button 
                          onClick={() => handleToggleCompleted(ev.id)}
                          className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center transition-all ${
                            isCompleted 
                              ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/20' 
                              : isOverdue 
                                ? 'border-rose-300 bg-rose-50/50 dark:bg-rose-950/20 hover:bg-rose-100/50 dark:hover:bg-rose-900/30' 
                                : 'border-slate-300 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-500/10'
                          }`}
                        >
                          {isCompleted && <Check size={11} className="stroke-[3.5]" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                            <span className="text-[9px] font-extrabold text-brand-600 dark:text-brand-400 uppercase tracking-widest">
                              {ev.cat}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700 font-bold text-[9px]">•</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">
                              {ev.date}
                            </span>
                            {ev.daysLeft !== undefined && !isCompleted && (
                              <>
                                <span className="text-slate-300 dark:text-slate-700 font-bold text-[9px]">•</span>
                                <span className={`text-[9px] font-black uppercase ${
                                  isOverdue ? 'text-rose-500' : isUrgent ? 'text-amber-500' : 'text-slate-400'
                                }`}>
                                  {isOverdue 
                                    ? `${Math.abs(ev.daysLeft)} days overdue` 
                                    : ev.daysLeft === 0 
                                      ? 'Due Today' 
                                      : `${ev.daysLeft} days left`}
                                </span>
                              </>
                            )}
                          </div>

                          <h4 className={`font-display font-bold text-[14px] tracking-tight leading-tight transition-colors ${
                            isCompleted ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-white group-hover:text-slate-900 dark:group-hover:text-brand-400'
                          }`}>
                            {ev.title}
                          </h4>

                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mt-1.5">
                            {ev.description}
                          </p>
                        </div>

                        {/* Custom deletion button if applicable */}
                        {ev.isCustom && (
                          <button 
                            onClick={() => handleDeleteCustomEvent(ev.id)}
                            className="p-1.5 rounded-lg text-slate-300 dark:text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0 self-start"
                            title="Delete Custom Task"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-slate-50 dark:bg-slate-900/60 flex items-center justify-center mx-auto text-slate-300 dark:text-slate-700">
                    <Calendar size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Events Found</p>
                    <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or active tracks.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Explainer Drawer Modal */}
      {activeExplainer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setActiveExplainer(null)}>
          <div 
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4 text-left animate-slide-up"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-base uppercase tracking-tight flex items-center gap-2">
                <BookOpen size={18} className="text-brand-500" /> {activeExplainer.title}
              </h3>
              <button 
                onClick={() => setActiveExplainer(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-line font-medium max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {activeExplainer.body}
            </div>

            <div className="pt-2">
              <button 
                onClick={() => setActiveExplainer(null)}
                className="w-full py-3 bg-slate-950 text-white hover:bg-slate-900 dark:bg-white dark:text-black dark:hover:bg-slate-100 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors shadow-lg"
              >
                Understood, Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceCalendar;
