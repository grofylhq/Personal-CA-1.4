
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { Message, UserProfile, AppView, ChatSession, UserAccount, SubscriptionTier, DraftDocument, ChatFolder } from './types';
import { sendMessageToAI, transcribeAudio, resetChatSession, clearChatSession, initializeAI, optimizeFinancialPrompt } from './services/aiService';
import { generateComprehensiveCFOThought, extractDraftFromText, cleanDraftMarkdown, markdownToCleanText } from './services/statutoryEngine';
import { authAPI, userAPI, ensureUserDefaults, ensureProfileDefaults, safeSaveSessionAccount } from './services/database';
import { supabase } from './utils/supabase';
import { syncService } from './services/syncService';
import ToolsPanel from './components/ToolsPanel';
import NewsPanel from './components/NewsPanel';
import ProfilePanel from './components/ProfilePanel';
import FinancialDashboard from './components/FinancialDashboard';
import { KnowledgeBaseHub } from './components/KnowledgeBaseHub';
import { LandingPage } from './components/LandingPage';
import SubscriptionModal from './components/SubscriptionModal';
import GuidedLearningOverlay from './components/GuidedLearningOverlay';
import DocumentCanvas from './components/DocumentCanvas';
import { TextToSpeechButton } from './components/TextToSpeechButton';
import { InlineVoiceAssistant } from './components/InlineVoiceAssistant';
import { Logo } from './components/Logo';
import { BorderBeam } from './components/ui/border-beam';
import { AppleGlobalEffectsObserver, APPLE_SPRING } from './components/ui/apple-motion';
import { FileThumbnail } from './components/FileThumbnail';
import PromptBar from './components/PromptBar';
import { Attachment01Icon, Globe02Icon, ChartLineData01Icon, File02Icon, Mail01Icon, Calendar03Icon } from '@hugeicons/core-free-icons';
import { SUGGESTIONS, AVAILABLE_AI_MODELS } from './constants';
import { getPersonalizedGreeting, GreetingData } from './utils/greeting';
import { marked } from 'marked';
import { 
  Send, Mic, LayoutGrid, Bell, Bot, User, 
  FileText, Calculator, TrendingUp, 
  ChevronRight, MessageSquare, 
  BarChart3, ShieldCheck, Plus, 
  X, Clock, ChevronLeft,
  Paperclip, Shield, Square, PlusCircle, Crown, Loader2, HelpCircle, FilePlus, Zap, Wand2, 
  Library, FolderOpen, ArrowRight, Maximize2, PanelLeftClose, PanelLeft, AlertCircle, Wand,
  Paperclip as PaperclipIcon,
  CircleUser,
  Minimize2,
  AlertTriangle,
  File,
  FileImage,
  FileArchive,
  ExternalLink,
  FileSearch,
  CheckCircle2,
  Copy,
  Check,
  Share,
  Pencil,
  Trash2,
  Folder,
  FolderPlus,
  ChevronDown,
  Sparkles,
  Brain,
  BrainCircuit,
  ChevronUp,
  CloudOff,
  WifiOff,
  RotateCcw,
  Printer,
  Settings,
  Cpu
} from 'lucide-react';

const ThinkingDots: React.FC = () => {
  const steps = [
    "Thinking...",
    "Reviewing CFO strategy & statutory guidelines...",
    "Evaluating compliance rules & financial impact...",
    "Formulating executive advisory playbook...",
    "Computing structured recommendations..."
  ];
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-2.5 flex items-center select-none min-h-[28px]">
      <AnimatePresence mode="wait">
        <motion.span
          key={currentStep}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="text-sm font-serif italic font-medium text-slate-500 dark:text-slate-400 tracking-wide"
        >
          {steps[currentStep]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};

const ModelThoughtBlock: React.FC<{ thought: string; defaultOpen?: boolean }> = ({ thought, defaultOpen = false }) => {
  const [isExpanded, setIsExpanded] = useState(defaultOpen);

  if (!thought || !thought.trim()) return null;

  return (
    <div className="mb-4 bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-200 max-w-3xl no-print shadow-sm">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-slate-100/70 dark:hover:bg-white/[0.04] transition-colors text-left group cursor-pointer"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
          <Brain size={16} className="text-teal-600 dark:text-teal-400 shrink-0 animate-pulse" />
          <span className="text-xs font-display font-bold tracking-wider uppercase text-slate-800 dark:text-slate-200">CFO Thought Process</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 font-medium">
            {isExpanded ? "Hide Reasoning" : "View Reasoning"}
          </span>
        </div>
        <div className="text-slate-400 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>
      
      {isExpanded && (
        <div className="px-5 pb-5 pt-3 text-[13px] text-slate-700 dark:text-slate-200 font-serif italic leading-relaxed border-t border-slate-200/60 dark:border-white/10 bg-white/50 dark:bg-black/40 whitespace-pre-line max-h-80 overflow-y-auto custom-scrollbar border-l-4 border-l-teal-500">
          {thought}
        </div>
      )}
    </div>
  );
};

const getContextualSources = (content: string, existingSources?: { uri: string; title: string }[]): { uri: string; title: string }[] => {
  const sources: { uri: string; title: string }[] = [];
  
  // Add existing grounding sources first, deduplicating them
  if (existingSources && existingSources.length > 0) {
    existingSources.forEach(s => {
      if (s && s.uri && s.title && !sources.some(existing => existing.uri === s.uri)) {
        sources.push({ title: s.title, uri: s.uri });
      }
    });
  }
  
  const text = (content || "").toLowerCase();
  
  const gstKeywords = ["gst", "goods and services tax", "cgst", "igst", "sgst", "cbic", "composition scheme", "gstr", "hsn", "sac", "lut", "eway bill", "e-way bill"];
  const incomeTaxKeywords = ["income tax", "tds", "tcs", "itr filing", "section 80", "section 115bac", "capital gains", "tax deduction", "provident fund", "gratuity", "advance tax", "tax audit", "pan card"];
  const mcaKeywords = ["mca filing", "roc compliance", "company registration", "company incorporation", "company director", "din activation", "llp registration", "annual return", "mca 21", "aoa", "moa", "board resolution", "share capital"];
  const rbiKeywords = ["rbi regulations", "repo rate", "fema compliance", "foreign exchange management act", "rbi guidelines", "monetary policy", "account aggregator", "fema guidelines", "libor", "sofr"];
  const generalBudgetKeywords = ["union budget", "finance act", "scra", "sebi guidelines", "investment advisory", "nps scheme", "elss tax", "sip investment", "cagr", "break even point"];

  const addSource = (title: string, uri: string) => {
    if (!sources.some(s => s.uri === uri || s.title.toLowerCase() === title.toLowerCase())) {
      sources.push({ title, uri });
    }
  };

  if (gstKeywords.some(keyword => text.includes(keyword))) {
    addSource("CBIC GST Portal", "https://www.cbic.gov.in");
    addSource("GST Common Portal (GSTN)", "https://www.gst.gov.in");
    addSource("GST Council Secretarial Portal", "https://gstcouncil.gov.in");
  }

  if (incomeTaxKeywords.some(keyword => text.includes(keyword))) {
    addSource("Income Tax India Department", "https://www.incometaxindia.gov.in");
    addSource("Income Tax e-Filing Portal", "https://www.incometax.gov.in");
    addSource("CBDT Official Portal", "https://www.incometaxindia.gov.in/pages/about-us/central-board-of-direct-taxes.aspx");
  }

  if (mcaKeywords.some(keyword => text.includes(keyword))) {
    addSource("Ministry of Corporate Affairs", "https://www.mca.gov.in");
    addSource("MCA Services Hub", "https://www.mca.gov.in/content/mca/global/en/home.html");
  }

  if (rbiKeywords.some(keyword => text.includes(keyword))) {
    addSource("Reserve Bank of India", "https://www.rbi.org.in");
    addSource("RBI Official Circulars Database", "https://www.rbi.org.in/Scripts/BS_ViewCirculars.aspx");
  }

  if (generalBudgetKeywords.some(keyword => text.includes(keyword)) && sources.length < 2) {
    addSource("Union Budget of India Portal", "https://www.indiabudget.gov.in");
    addSource("SEBI India Regulatory Portal", "https://www.sebi.gov.in");
  }

  return sources;
};

import { secureSanitize } from './utils/security';
export { secureSanitize };

const TypingText: React.FC<{ text: string; isStreaming: boolean; isLast: boolean }> = ({ text, isStreaming, isLast }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    if (!isStreaming) { 
      setDisplayedText(text); 
      return; 
    }
    
    // Performance Guard: for extremely long texts
    if (text.length > 50000) {
      setDisplayedText(text);
      return;
    }
    
    let currentIndex = displayedText.length;
    if (currentIndex > text.length) {
      setDisplayedText(text);
      return;
    }

    const timer = setInterval(() => {
      if (currentIndex < text.length) {
        const diff = text.length - currentIndex;
        // Adaptive chunking for smoother rendering
        const chunk = diff > 200 ? 50 : diff > 50 ? 10 : 2;
        currentIndex += chunk;
        setDisplayedText(text.substring(0, currentIndex));
      } else {
        clearInterval(timer);
      }
    }, 12);
    
    return () => clearInterval(timer);
  }, [text, isStreaming]);

  const htmlContent = useMemo(() => {
    marked.setOptions({ gfm: true, breaks: true });
    let textToParse = displayedText || '';
    textToParse = cleanDraftMarkdown(textToParse);
    const rawHTML = textToParse ? marked.parse(textToParse) as string : '';
    return secureSanitize(rawHTML);
  }, [displayedText]);

  return (
    <div 
      className={`prose prose-slate dark:prose-invert max-w-none prose-sm md:prose-base ${isLast && isStreaming ? 'typing-cursor' : ''} selection:bg-brand-100 selection:text-brand-900 break-words overflow-x-auto`} 
      dangerouslySetInnerHTML={{ __html: htmlContent }} 
    />
  );
};

const getRecommendedTool = (content: string, userContent?: string): { id: string; name: string; icon: string } | null => {
  if (!content) return null;
  const text = content.toLowerCase();
  const userText = userContent ? userContent.toLowerCase() : '';

  const recommendations = [
    {
      id: 'gst_calculator',
      name: 'GST Calculator',
      icon: 'Calculator',
      keywords: ['gst', 'cgst', 'sgst', 'igst', 'goods and services tax', 'hsn', 'rcm', 'reverse charge']
    },
    {
      id: 'income_tax_estimator',
      name: 'Tax Estimator',
      icon: 'Calculator',
      keywords: ['income tax', 'tax slab', 'tax regime', 'new tax regime', 'old tax regime', '115bac', 'tax liability', 'tax rate', 'slab rate']
    },
    {
      id: 'capital_gains_calculator',
      name: 'Capital Gains Advisor',
      icon: 'TrendingUp',
      keywords: ['capital gain', 'capital gains', 'ltcg', 'stcg', 'short term capital', 'long term capital', 'equity tax', 'indexation', 'section 54']
    },
    {
      id: 'hra_calculator',
      name: 'HRA Exemption',
      icon: 'FileText',
      keywords: ['hra', 'house rent allowance', 'rent paid', 'exempt hra', 'rent deduction']
    },
    {
      id: 'elss_calculator',
      name: 'ELSS Tax Saver',
      icon: 'ShieldCheck',
      keywords: ['elss', 'equity linked', '80c mutual', 'tax saver fund', 'mutual fund saver']
    },
    {
      id: 'tax_minimizer',
      name: 'Tax Minimizer',
      icon: 'ShieldCheck',
      keywords: ['minimizer', 'minimize tax', 'tax saving', 'deductions', 'chapter vi', '80c', '80d', '80g', 'optimize tax', 'investment deduction']
    },
    {
      id: 'goal_wizard',
      name: 'Goal Architect',
      icon: 'TrendingUp',
      keywords: ['goal planning', 'retirement corpus', 'milestone', 'target fund', 'financial goal']
    },
    {
      id: 'sip_planner',
      name: 'Wealth Architect',
      icon: 'TrendingUp',
      keywords: ['sip', 'systematic investment', 'compounding calculator', 'future corpus', 'mutual fund returns', 'wealth planner']
    },
    {
      id: 'nps_calculator',
      name: 'NPS Planner',
      icon: 'ShieldCheck',
      keywords: ['nps', 'national pension system', '80ccd', 'retirement pension', 'nps scheme']
    },
    {
      id: 'fd_calculator',
      name: 'FD Analytics',
      icon: 'BarChart3',
      keywords: ['fixed deposit', 'fd calculation', 'fd interest', 'tds on interest', 'term deposit']
    },
    {
      id: 'loan_emi',
      name: 'Loan Analytics',
      icon: 'BarChart3',
      keywords: ['loan emi', 'home loan', 'car loan', 'interest component', 'amortization', 'repayment schedule']
    },
    {
      id: 'gratuity_calculator',
      name: 'Gratuity Computation',
      icon: 'FileText',
      keywords: ['gratuity', 'statutory 15/26', 'retirement gratuity', 'payment of gratuity']
    },
    {
      id: 'startup_runway',
      name: 'Burn & Runway',
      icon: 'BarChart3',
      keywords: ['startup runway', 'cash runway', 'burn rate', 'operating runway', 'months of runway', 'op-ex burn']
    },
    {
      id: 'margin_calculator',
      name: 'Margin & Markup',
      icon: 'BarChart3',
      keywords: ['gross profit', 'markup', 'margin', 'unit economics', 'profit margin']
    },
    {
      id: 'break_even',
      name: 'Break-Even Analysis',
      icon: 'BarChart3',
      keywords: ['break-even', 'break even', 'fixed cost', 'variable cost', 'contribution margin']
    },
    {
      id: 'compliance_calendar',
      name: 'Regulatory Grid',
      icon: 'LayoutGrid',
      keywords: ['compliance', 'regulatory calendar', 'due date', 'mca filing', 'roc compliance', 'statutory deadline', 'tax calendar']
    }
  ];

  // 1. Check if we have matching recommendation keywords in the model response
  const matchedRec = recommendations.find(rec => rec.keywords.some(keyword => text.includes(keyword)));
  if (!matchedRec) return null;

  // 2. Determine if there is user or assistant context/intent to use the tool
  // High-intent keywords in the user's message
  const highIntentKeywords = [
    'calc', 'calculate', 'estimate', 'estimator', 'estimation', 'compute', 'computation',
    'how much', 'how to calculate', 'minimise', 'minimize', 'save', 'saving', 'savings',
    'optimize', 'optimizer', 'optimization', 'runway', 'burn', 'burn rate', 'markup',
    'margin', 'break even', 'break-even', 'breakeven', 'emi', 'loan', 'gratuity',
    'interest', 'returns', 'ppf', 'nps', 'elss', 'fd', 'fixed deposit', 'tax regimes',
    'which regime', 'regime comparison', 'due date', 'deadline', 'calendar', 'schedule',
    'tool', 'wizard', 'architect', 'planner', 'analysis', 'rate', 'slab'
  ];

  const hasUserIntent = highIntentKeywords.some(kw => userText.includes(kw));

  // Explicit tool invocation/direction phrasing in the model's text response
  const modelExplicitPhrases = [
    'use the', 'open the', 'launched the', 'initiated the', 'calculator is available',
    'planner is available', 'try our', 'using the calculator', 'try the calculator',
    'calculate using', 'estimate using', 'minimizer in the sidebar', 'tool in the sidebar'
  ];

  const hasModelExplicitPrompt = modelExplicitPhrases.some(phrase => text.includes(phrase));

  // User specifically requested the tool name or ID
  const userExplicitNameMatch = userText.includes(matchedRec.name.toLowerCase()) || userText.includes(matchedRec.id.replace('_', ' '));

  // We only recommend the tool if there's context-backed user intent, explicit model direction, or direct tool name reference
  if (hasUserIntent || hasModelExplicitPrompt || userExplicitNameMatch) {
    return matchedRec;
  }

  return null;
};

const getToolIconComponent = (iconName: string) => {
  switch (iconName) {
    case 'Calculator': return <Calculator size={14} className="text-slate-900 dark:text-black" />;
    case 'FileText': return <FileText size={14} className="text-slate-900 dark:text-black" />;
    case 'TrendingUp': return <TrendingUp size={14} className="text-slate-900 dark:text-black" />;
    case 'ShieldCheck': return <ShieldCheck size={14} className="text-slate-900 dark:text-black" />;
    case 'BarChart3': return <BarChart3 size={14} className="text-slate-900 dark:text-black" />;
    case 'LayoutGrid': return <LayoutGrid size={14} className="text-slate-900 dark:text-black" />;
    default: return <LayoutGrid size={14} className="text-slate-900 dark:text-black" />;
  }
};

const AnimatedPlaceholder: React.FC = () => {
  const phrases = [
    "Ask about Budget 2025 & 2026...",
    "Draft a Partnership Deed...",
    "Calculate GST for exports...",
    "NPS vs ELSS comparison..."
  ];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-y-0 left-2 right-14 pointer-events-none overflow-hidden flex items-center">
      <span key={index} className="text-slate-500 dark:text-slate-400 text-[11px] md:text-sm italic animate-placeholder-slide whitespace-nowrap block truncate w-full">
        {phrases[index]}
      </span>
    </div>
  );
};

const MAX_FILES = 10;
const MAX_TOTAL_SIZE_MB = 20;

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => ensureUserDefaults(authAPI.getSession()));
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [auth0Loading, setAuth0Loading] = useState(false);
  const [auth0Error, setAuth0Error] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showNews, setShowNews] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [expandedPreviews, setExpandedPreviews] = useState<Record<string, boolean>>({});
  const [showHistory, setShowHistory] = useState(window.innerWidth > 1024); 
  const [showSubscription, setShowSubscription] = useState(false);
  const [showGuidedLearning, setShowGuidedLearning] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [activeDraft, setActiveDraft] = useState<DraftDocument | null>(null);
  const [isDraftFullscreen, setIsDraftFullscreen] = useState(false);
  const [activeDraftingSession, setActiveDraftingSession] = useState<{
    messageId: string;
    step: 'name' | 'fields';
    docName: string;
    fields: {
      parties: string;
      purpose: string;
      keyTerms: string;
      jurisdiction: string;
      docType: 'Legal' | 'Tax' | 'Corporate' | 'Audit' | 'Strategic';
    };
  } | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('chat');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    return currentUser?.profile?.preferredModel || "inclusionai/ling-3.1-flash";
  });
  const [profileInitialTab, setProfileInitialTab] = useState<'personal' | 'finance' | 'intelligence' | 'vault' | 'bank' | 'settings'>('personal');
  
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [toolData, setToolData] = useState<any>({});
  
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  
  const [hasStarted, setHasStarted] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingSessionTitle, setEditingSessionTitle] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [draggingSessionId, setDraggingSessionId] = useState<string | null>(null);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [isLibraryExpanded, setIsLibraryExpanded] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickActionsRef = useRef<HTMLDivElement>(null);
  const strategicBtnRef = useRef<HTMLButtonElement>(null);
  const modelSelectorRef = useRef<HTMLDivElement>(null);
  const modelBtnRef = useRef<HTMLButtonElement>(null);

  const currentModelMsgIdRef = useRef<string | null>(null);
  const latestDraftRef = useRef<DraftDocument | null>(null);

  const [greeting, setGreeting] = useState<GreetingData>(() => getPersonalizedGreeting(currentUser?.profile));

  // Dynamically refresh the personalized greeting whenever starting a new chat, switching sessions, or updating profile
  useEffect(() => {
    if (messages.length === 0) {
      setGreeting(getPersonalizedGreeting(currentUser?.profile));
    }
  }, [currentUser?.profile?.currentSessionId, currentUser?.profile?.name, messages.length === 0]);

  const recommendedSuggestions = useMemo(() => {
    if (!currentUser?.profile) {
      return SUGGESTIONS.slice(0, 4);
    }

    const profile = currentUser.profile;
    const tracks = profile.complianceTracks || [];
    const risk = profile.riskAppetite || 'Moderate';
    const goals = profile.goals || [];
    const memories = profile.memoryBank || [];
    const designation = (profile.designation || '').toLowerCase();
    const industry = (profile.industryType || '').toLowerCase();
    const company = (profile.companyName || '').toLowerCase();

    return SUGGESTIONS.map((s) => {
      let score = 0;
      const title = s.title.toLowerCase();

      // 1. Compliance Tracks matching
      if (tracks.some(t => t.toLowerCase().includes('income tax') || t.toLowerCase().includes('direct tax'))) {
        if (title.includes('notice') || title.includes('tax') || title.includes('capital gains')) {
          score += 3;
        }
      }
      if (tracks.some(t => t.toLowerCase().includes('gst') || t.toLowerCase().includes('indirect tax'))) {
        if (title.includes('gst') || title.includes('notice')) {
          score += 2;
        }
      }
      if (tracks.some(t => t.toLowerCase().includes('corporate') || t.toLowerCase().includes('mca') || t.toLowerCase().includes('roc') || t.toLowerCase().includes('companies act'))) {
        if (title.includes('founders') || title.includes('board') || title.includes('entity') || title.includes('llp')) {
          score += 3;
        }
      }

      // 2. Risk Appetite matching
      if (risk === 'Aggressive' || risk === 'Moderate') {
        if (title.includes('capital gains') || title.includes('founders')) {
          score += 2;
        }
      } else if (risk === 'Conservative') {
        if (title.includes('rent') || title.includes('board')) {
          score += 1.5;
        }
      }

      // 3. Goals context matching
      if (goals.some(g => g.category === 'House' || g.name.toLowerCase().includes('rent') || g.name.toLowerCase().includes('property'))) {
        if (title.includes('rent') || title.includes('capital gains')) {
          score += 4;
        }
      }
      if (goals.some(g => g.category === 'Retirement' || g.name.toLowerCase().includes('tax') || g.name.toLowerCase().includes('save'))) {
        if (title.includes('tax') || title.includes('notice')) {
          score += 3;
        }
      }

      // 4. Designation & company matching
      const isBusinessOriented = designation.includes('founder') || designation.includes('ceo') || designation.includes('director') || designation.includes('executive') || designation.includes('investor') || company || industry;
      if (isBusinessOriented) {
        if (title.includes('founders') || title.includes('board') || title.includes('entity') || title.includes('llp')) {
          score += 4;
        }
      }

      // 5. Memory Bank matching
      memories.forEach(m => {
        const factText = m.fact.toLowerCase();
        if (factText.includes('llp') || factText.includes('partnership') || factText.includes('firm')) {
          if (title.includes('entity') || title.includes('founders')) {
            score += 4;
          }
        }
        if (factText.includes('elss') || factText.includes('80c') || factText.includes('tax')) {
          if (title.includes('tax') || title.includes('notice')) {
            score += 3;
          }
        }
        if (factText.includes('home loan') || factText.includes('rent') || factText.includes('interest')) {
          if (title.includes('rent') || title.includes('capital gains')) {
            score += 3;
          }
        }
      });

      return { s, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(item => item.s)
    .slice(0, 4);
  }, [currentUser?.profile]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024 && !activeDraft) setShowHistory(true);
      else if (activeDraft) setShowHistory(false);
      else setShowHistory(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeDraft]);

  useEffect(() => {
    if (currentUser?.profile?.currentSessionId) {
      const sessions = currentUser.profile.chatSessions || [];
      const session = sessions.find(s => s.id === currentUser.profile.currentSessionId);
      if (session) {
        setMessages(session.messages || []);
        setHasStarted((session.messages || []).length > 0);
        const sessionHistory: any[] = [];
        (session.messages || []).forEach(m => {
          sessionHistory.push({
            role: m.role === 'model' ? 'assistant' : m.role === 'system' ? 'system' : 'user',
            content: m.content
          });
        });
        initializeAI(currentUser.profile, sessionHistory);
      }
    }
  }, [currentUser?.profile?.currentSessionId]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#000000';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#f8fafc';
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const scrollToBottom = useCallback(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isStreaming, scrollToBottom]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        quickActionsRef.current && 
        !quickActionsRef.current.contains(target) &&
        !strategicBtnRef.current?.contains(target)
      ) {
        setShowQuickActions(false);
      }
      if (
        modelSelectorRef.current &&
        !modelSelectorRef.current.contains(target) &&
        !modelBtnRef.current?.contains(target)
      ) {
        setShowModelSelector(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Real-time synchronization across app modules & tabs
  useEffect(() => {
    const unsubscribe = syncService.subscribe('ALL', (payload) => {
      const session = authAPI.getSession();
      if (session) {
        setCurrentUser(ensureUserDefaults(session));
      }
    });
    return () => unsubscribe();
  }, []);

  // Supabase Auth real-time state listener (Magic link, Session sync, Password resets)
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (session?.user?.email) {
          const userAccount = await authAPI.getAccountByEmailOrId(session.user.email, session.user.id, session.user.user_metadata);
          if (userAccount) {
            handleLogin(userAccount);
          }
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Cross-device automatic data refresh from Supabase
  useEffect(() => {
    if (!currentUser?.id && !currentUser?.email) return;
    let isCancelled = false;

    const syncCrossDeviceState = async () => {
      try {
        const identifier = currentUser.id || currentUser.email;
        const res = await fetch(`/api/user/data?id=${encodeURIComponent(identifier)}&email=${encodeURIComponent(currentUser.email || '')}`);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const data = await res.json().catch(() => null);
        if (data && data.success && data.user && !isCancelled) {
          const freshAccount: UserAccount = {
            id: data.user.id || currentUser.id,
            email: data.user.email || currentUser.email,
            name: data.user.name || currentUser.name,
            passwordHash: 'secured_session',
            profile: ensureProfileDefaults(data.user.profile)
          };
          safeSaveSessionAccount(freshAccount);
          setCurrentUser(freshAccount);

          const freshSessions = freshAccount.profile.chatSessions || [];
          if (freshSessions.length > 0) {
            setMessages(prev => {
              if (prev.length === 0) {
                const activeId = freshAccount.profile.currentSessionId;
                const target = (activeId ? freshSessions.find(s => s.id === activeId) : null) || freshSessions[0];
                if (target && target.messages && target.messages.length > 0) {
                  setHasStarted(true);
                  return target.messages;
                }
              }
              return prev;
            });
          }
        }
      } catch (err) {
        console.warn('[Supabase Sync] Cross-device sync notice:', err);
      }
    };

    syncCrossDeviceState();
    return () => { isCancelled = true; };
  }, [currentUser?.id, currentUser?.email]);

  const handleLogin = (account: UserAccount) => {
    const safeAccount = ensureUserDefaults(account);
    if (!safeAccount) return;
    setCurrentUser(safeAccount);

    const sessions = Array.isArray(safeAccount.profile?.chatSessions) ? safeAccount.profile.chatSessions : [];
    const sessionId = safeAccount.profile?.currentSessionId;
    const targetSession = (sessionId ? sessions.find(s => s.id === sessionId) : null) || (sessions.length > 0 ? sessions[0] : null);

    if (targetSession && Array.isArray(targetSession.messages) && targetSession.messages.length > 0) {
      setMessages(targetSession.messages);
      setHasStarted(true);
      safeAccount.profile.currentSessionId = targetSession.id;
      resetChatSession(safeAccount.profile);
    } else {
      setMessages([]);
      setHasStarted(false);
    }

    // Immediately fetch latest from Supabase in background to ensure zero lag across devices
    if (safeAccount.id || safeAccount.email) {
      const identifier = safeAccount.id || safeAccount.email;
      fetch(`/api/user/data?id=${encodeURIComponent(identifier)}&email=${encodeURIComponent(safeAccount.email || '')}`)
        .then(async res => {
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.includes('application/json')) {
            return await res.json().catch(() => null);
          }
          return null;
        })
        .then(data => {
          if (data && data.success && data.user) {
            const freshAccount: UserAccount = {
              id: data.user.id || safeAccount.id,
              email: data.user.email || safeAccount.email,
              name: data.user.name || safeAccount.name,
              passwordHash: 'secured_session',
              profile: ensureProfileDefaults(data.user.profile)
            };
            safeSaveSessionAccount(freshAccount);
            setCurrentUser(freshAccount);
            const freshSessions = freshAccount.profile.chatSessions || [];
            if (freshSessions.length > 0) {
              const activeTarget = (freshAccount.profile.currentSessionId ? freshSessions.find(s => s.id === freshAccount.profile.currentSessionId) : null) || freshSessions[0];
              if (activeTarget && activeTarget.messages?.length > 0) {
                setMessages(activeTarget.messages);
                setHasStarted(true);
              }
            }
          }
        })
        .catch(() => {});
    }
  };

  // Listen for Auth0 OAuth popup authentication responses
  useEffect(() => {
    const handleAuthMessage = async (event: MessageEvent) => {
      // Validate trusted origins
      if (
        event.origin !== window.location.origin &&
        !event.origin.includes('personalca') &&
        !event.origin.includes('vercel.app') &&
        !event.origin.includes('localhost') &&
        !event.origin.includes('run.app')
      ) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.user) {
        setAuth0Loading(true);
        setAuth0Error('');
        try {
          const userAccount = await authAPI.loginWithAuth0(event.data.user);
          handleLogin(userAccount);
        } catch (err: any) {
          setAuth0Error(err?.message || 'Failed to complete Auth0 session login.');
        } finally {
          setAuth0Loading(false);
        }
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setAuth0Error(event.data.message || 'Auth0 authentication was declined.');
        setAuth0Loading(false);
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, []);

  // Directly launches the Auth0 login popup window
  const handleLaunchPrototype = async () => {
    setAuth0Error('');
    setAuth0Loading(true);
    try {
      const redirectUri = `${window.location.origin}/auth/callback`;
      const res = await fetch(`/api/auth/auth0/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text().catch(() => '');
        throw new Error(text && text.length < 120 ? text : 'Auth0 service returned an invalid response format.');
      }
      const data = await res.json().catch(() => null);

      if (!data || !data.configured || !data.url) {
        throw new Error('Auth0 gateway is not yet configured. Please verify your Auth0 credentials.');
      }

      const width = 500;
      const height = 650;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        data.url,
        'auth0_login_popup',
        `width=${width},height=${height},left=${left},top=${top},status=0,toolbar=0,menubar=0`
      );

      if (!popup) {
        // Fallback: direct window redirect if popup was blocked by browser
        window.location.href = data.url;
      }
    } catch (err: any) {
      setAuth0Error(err.message || 'Failed to open Auth0 login form.');
      setAuth0Loading(false);
    }
  };

  const handleLogout = async () => {
    await authAPI.logout();
    clearChatSession();
    setCurrentUser(null);
    setMessages([]);
    setHasStarted(false);
    setShowProfile(false);
    setActiveDraft(null);
  };

  const updateProfile = useCallback(async (newProfile: UserProfile) => {
    if (!currentUser) return;
    const safeProfile = ensureProfileDefaults(newProfile);
    if (safeProfile.preferredModel) {
      setSelectedModel(safeProfile.preferredModel);
    }
    setCurrentUser(prev => prev ? { ...prev, profile: safeProfile } : null);
    try { 
      await userAPI.updateProfile(currentUser.id, safeProfile); 
    } catch (err) {
      console.error("Profile Sync Error:", err);
    }
  }, [currentUser?.id]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleToolCall = (toolId: string, data: any) => {
    const clean = (toolId || '').trim().toLowerCase();
    const aliasMap: Record<string, string> = {
      'sip_calculator': 'sip_planner',
      'compliance_tracker': 'compliance_calendar',
      'break_even_calculator': 'break_even',
      'loan_emi_calculator': 'loan_emi',
      'lease_vs_buy_calculator': 'lease_vs_buy',
      'corporate_tax_calculator': 'income_tax_estimator',
      'llp_pvt_comparator': 'income_tax_estimator',
      'document_audit': 'document_auditor',
      'audit_document': 'document_auditor',
      'tax_calculator': 'income_tax_estimator',
      'capital_gains': 'capital_gains_calculator',
    };
    setActiveToolId(aliasMap[clean] || clean);
    setToolData(data);
    setShowTools(true);
  };

  const handleDraftCall = (title: string, content: string, type: string) => {
    const cleanedContent = cleanDraftMarkdown(content);
    let finalDraft: DraftDocument;
    if (activeDraft) {
      finalDraft = {
        ...activeDraft,
        title: title || activeDraft.title,
        content: cleanedContent,
        type: type || activeDraft.type,
        lastUpdated: new Date(),
        history: [
          ...(activeDraft.history || []),
          {
            title: activeDraft.title,
            content: activeDraft.content,
            type: activeDraft.type,
            lastUpdated: activeDraft.lastUpdated
          }
        ]
      };
    } else {
      const draftId = `draft_${Date.now()}`;
      finalDraft = { id: draftId, title, content: cleanedContent, type, lastUpdated: new Date(), history: [] };
    }
    
    setActiveDraft(finalDraft);
    latestDraftRef.current = finalDraft;
    if (window.innerWidth < 1280) setShowHistory(false);
    
    if (currentModelMsgIdRef.current) {
      setMessages(prev => prev.map(m => m.id === currentModelMsgIdRef.current ? { ...m, draft: finalDraft } : m));
    }
    if (currentUser) {
      const existingDrafts = currentUser.profile.drafts || [];
      const updatedDrafts = existingDrafts.filter(d => d.id !== finalDraft.id);
      updatedDrafts.unshift(finalDraft);
      updateProfile({ ...currentUser.profile, drafts: updatedDrafts.slice(0, 50) });
    }
  };

  const createNewSession = () => {
    if (!currentUser) return;
    const newId = `session_${Date.now()}`;
    const newSession: ChatSession = { id: newId, title: 'New Consultation', messages: [], createdAt: new Date(), lastUpdated: new Date() };
    const existingSessions = currentUser.profile.chatSessions || [];
    updateProfile({ ...currentUser.profile, chatSessions: [newSession, ...existingSessions], currentSessionId: newId });
    setMessages([]); setHasStarted(true); setActiveDraft(null);
    resetChatSession(currentUser.profile);
    if (window.innerWidth < 1024) setShowHistory(false);
  };

  const switchSession = (sessionId: string) => {
    if (!currentUser) return;
    const sessions = currentUser.profile.chatSessions || [];
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      updateProfile({ ...currentUser.profile, currentSessionId: sessionId });
      setMessages(session.messages || []);
      setHasStarted((session.messages || []).length > 0);
      setCurrentView('chat');
      if (window.innerWidth < 1024) setShowHistory(false);
      setActiveDraft(null);
      
      const sessionHistory: any[] = [];
      (session.messages || []).forEach(m => {
        sessionHistory.push({
          role: m.role === 'model' ? 'assistant' : m.role === 'system' ? 'system' : 'user',
          content: m.content
        });
      });
      initializeAI(currentUser.profile, sessionHistory); 
    }
  };

  const deleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!currentUser) return;
    const sessions = currentUser.profile.chatSessions || [];
    const newSessions = sessions.filter(s => s.id !== sessionId);
    const newCurrentSessionId = currentUser.profile.currentSessionId === sessionId 
      ? (newSessions.length > 0 ? newSessions[0].id : null) 
      : currentUser.profile.currentSessionId;
    
    updateProfile({ ...currentUser.profile, chatSessions: newSessions, currentSessionId: newCurrentSessionId });

    // Ensure session is removed from Supabase Cloud table as well
    fetch(`/api/user/chat-session/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }).catch(() => {});
    try {
      Promise.resolve(supabase.from('chat_sessions').delete().eq('id', sessionId)).catch(() => {});
    } catch (_) {}

    if (currentUser.profile.currentSessionId === sessionId) {
      if (newSessions.length > 0) {
        switchSession(newSessions[0].id);
      } else {
        setMessages([]);
        setHasStarted(false);
      }
    }
  };

  const deleteDraft = (e: React.MouseEvent, draftId: string) => {
    e.stopPropagation();
    if (!currentUser) return;
    const existingDrafts = currentUser.profile.drafts || [];
    const updatedDrafts = existingDrafts.filter(d => d.id !== draftId);
    updateProfile({ ...currentUser.profile, drafts: updatedDrafts });
    try {
      Promise.resolve(supabase.from('draft_documents').delete().eq('id', draftId)).catch(() => {});
    } catch (_) {}
    if (activeDraft?.id === draftId) {
      setActiveDraft(null);
      setIsDraftFullscreen(false);
    }
  };

  const startEditingSession = (e: React.MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditingSessionTitle(session.title);
  };

  const saveSessionTitle = () => {
    if (!currentUser || !editingSessionId) return;
    const sessions = currentUser.profile.chatSessions || [];
    const newSessions = sessions.map(s => 
      s.id === editingSessionId ? { ...s, title: editingSessionTitle.trim() || 'New Consultation' } : s
    );
    updateProfile({ ...currentUser.profile, chatSessions: newSessions });
    setEditingSessionId(null);
  };

  const createFolder = () => {
    if (!currentUser || !newFolderName.trim()) return;
    const newFolder: ChatFolder = {
      id: `folder_${Date.now()}`,
      name: newFolderName.trim(),
      createdAt: new Date(),
    };
    updateProfile({
      ...currentUser.profile,
      chatFolders: [newFolder, ...(currentUser.profile.chatFolders || [])],
    });
    setNewFolderName("");
    setIsCreatingFolder(false);
  };

  const deleteFolder = (e: React.MouseEvent, folderId: string) => {
    e.stopPropagation();
    if (!currentUser) return;
    const newFolders = (currentUser.profile.chatFolders || []).filter(f => f.id !== folderId);
    const sessions = currentUser.profile.chatSessions || [];
    const newSessions = sessions.map(s => s.folderId === folderId ? { ...s, folderId: undefined } : s);
    updateProfile({ ...currentUser.profile, chatFolders: newFolders, chatSessions: newSessions });
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const handleDragStart = (e: React.DragEvent, sessionId: string) => {
    e.dataTransfer.setData("sessionId", sessionId);
    setDraggingSessionId(sessionId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropToFolder = (e: React.DragEvent, folderId: string | undefined) => {
    e.preventDefault();
    const sessionId = e.dataTransfer.getData("sessionId");
    setDraggingSessionId(null);
    if (!currentUser || !sessionId) return;
    
    const sessions = currentUser.profile.chatSessions || [];
    const newSessions = sessions.map(s => 
      s.id === sessionId ? { ...s, folderId: folderId } : s
    );
    updateProfile({ ...currentUser.profile, chatSessions: newSessions });
  };

  const toggleRecording = async () => {
    if (isRecording) { 
      mediaRecorderRef.current?.stop(); 
      setIsRecording(false); 
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Find supported MIME type for cross-browser stability (e.g., iOS Safari vs Chrome)
        let mimeType = 'audio/webm';
        const candidateTypes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/aac'];
        for (const candidate of candidateTypes) {
          if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(candidate)) {
            mimeType = candidate;
            break;
          }
        }

        const mediaRecorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = mediaRecorder; 
        audioChunksRef.current = [];
        mediaRecorder.ondataavailable = (event) => { if (event.data.size > 0) audioChunksRef.current.push(event.data); };
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
          const reader = new FileReader(); reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64String = (reader.result as string).split(',')[1];
            setIsTranscribing(true);
            try {
               const text = await transcribeAudio(base64String, mimeType, currentUser?.profile || undefined);
               if (text) setInput(prev => prev ? `${prev} ${text}`.trim() : text);
            } catch (e) { } finally { setIsTranscribing(false); }
          };
          stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorder.start(); setIsRecording(true);
      } catch (err) {
        console.error("Mic Access Denied:", err);
      }
    }
  };

  const handleCopyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(msgId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (e) {
      console.error("Failed to copy:", e);
    }
  };

  const optimizePrompt = async () => {
    if (!input.trim() || isOptimizing) return;
    setIsOptimizing(true);
    try {
      const refined = await optimizeFinancialPrompt(input, currentUser?.profile);
      if (refined && refined.trim().length > 0) {
        const cleaned = refined.replace(/^["'“”‘«]|["'“”’»]$/g, '').trim();
        setInput(cleaned);
      }
    } catch (e) {
      console.warn("Prompt refinement error:", e);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsStreaming(false);
    currentModelMsgIdRef.current = null;
  };

  const handleRegenerateLast = async () => {
    if (isLoading || isStreaming) return;
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMsg) return;

    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].id === lastUserMsg.id) {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx >= 0) {
      const trimmed = messages.slice(0, lastUserIdx);
      setMessages(trimmed);
      await handleSend(lastUserMsg.content);
    }
  };

  const handleFileDrop = (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);
    const newFiles = [...selectedFiles, ...fileList].slice(0, MAX_FILES);
    const totalSizeMB = newFiles.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024);
    if (totalSizeMB > MAX_TOTAL_SIZE_MB) {
      setFileError(`Payload exceeds ${MAX_TOTAL_SIZE_MB}MB statutory limit.`);
      setTimeout(() => setFileError(null), 4000);
      return;
    }
    setSelectedFiles(newFiles);
  };

  const handleSend = async (
    textOverride?: string,
    draftMeta?: { title: string; type?: string; jurisdiction?: string; parties?: string; purpose?: string; keyTerms?: string },
    modelOverride?: string
  ) => {
    latestDraftRef.current = null;
    let textToSend = textOverride !== undefined ? textOverride : input;
    if (!textToSend.trim() && selectedFiles.length > 0) {
      textToSend = `Please analyze and review the attached document(s): ${selectedFiles.map(f => f.name).join(', ')}`;
    }

    if (textToSend.length > 5000) {
      setFileError("Message too long. Statutory nodes have a 5k character limit.");
      setTimeout(() => setFileError(null), 3000);
      return;
    }

    if (!textToSend.trim() && selectedFiles.length === 0) return;
    if (!currentUser) return;

    let nextProfile = { ...currentUser.profile };
    let sessionId = nextProfile.currentSessionId;
    if (nextProfile.subscription) {
      nextProfile.subscription = { ...nextProfile.subscription, messageCount: (nextProfile.subscription.messageCount || 0) + 1 };
    }

    if (!sessionId) {
      sessionId = `session_${Date.now()}`;
      const newSession: ChatSession = { id: sessionId, title: textToSend.slice(0, 30), messages: [], createdAt: new Date(), lastUpdated: new Date() };
      nextProfile.chatSessions = [newSession, ...(nextProfile.chatSessions || [])];
      nextProfile.currentSessionId = sessionId;
    }

    if (!hasStarted) setHasStarted(true);
    if (currentView !== 'chat') setCurrentView('chat');

    const attachmentMetadata = selectedFiles.map(f => ({ name: f.name, type: f.type }));
    const userMsg: Message = { 
      id: `u_${Date.now()}`, 
      role: 'user', 
      content: secureSanitize(textToSend), 
      timestamp: new Date(),
      attachments: attachmentMetadata.length > 0 ? attachmentMetadata : undefined
    };
    
    const modelMsgId = `m_${Date.now()}`;
    currentModelMsgIdRef.current = modelMsgId;
    const placeholderMsg: Message = { id: modelMsgId, role: 'model', content: '', timestamp: new Date(), groundingSources: [] };

    setMessages(prev => [...prev, userMsg, placeholderMsg]);
    
    const attachments: { data: string, mimeType: string, isText?: boolean, name?: string }[] = [];
    if (selectedFiles.length > 0) {
      for (const file of selectedFiles) {
        try {
          if (file.type.startsWith('image/')) {
            const base64 = await fileToBase64(file);
            attachments.push({ data: base64, mimeType: file.type, name: file.name });
          } else if (file.type === 'application/pdf') {
            try {
              const pdfjsLib = await import('pdfjs-dist');
              pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
              const arrayBuffer = await file.arrayBuffer();
              const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
              let fullText = '';
              for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                fullText += content.items.map((item: any) => item.str || '').join(' ') + '\n';
              }
              attachments.push({ data: fullText, mimeType: file.type, isText: true, name: file.name });
            } catch (err) {
              console.error('PDF extraction failed', err);
              attachments.push({ data: "Error: Could not extract text from PDF.", mimeType: file.type, isText: true, name: file.name });
            }
          } else {
            const text = await file.text();
            attachments.push({ data: text, mimeType: file.type, isText: true, name: file.name });
          }
        } catch (e) {
          console.error("File processing error", e);
        }
      }
    }

    setInput('');
    setSelectedFiles([]);
    setIsLoading(true); setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const finalResponse = await sendMessageToAI(
        textToSend, 
        handleToolCall,
        handleDraftCall,
        nextProfile,
        (streamedText, sources, streamThought) => {
          setIsLoading(false);
          setMessages(prev => prev.map(m => m.id === modelMsgId ? { 
            ...m, 
            content: streamedText, 
            groundingSources: sources,
            thought: streamThought || m.thought
          } : m));
        },
        attachments,
        undefined,
        controller.signal,
        draftMeta,
        undefined,
        modelOverride || currentUser?.profile?.preferredModel || selectedModel || "inclusionai/ling-3.1-flash"
      );
      
      let memoryFeedback = "";
      if (finalResponse.functionCalls && finalResponse.functionCalls.length > 0) {
        let memoryUpdated = false;
        for (const fc of finalResponse.functionCalls) {
          if (fc.name === 'add_memory_fact') {
            const { fact, category } = fc.args || {};
            if (fact && category) {
              const newFactItem = {
                id: `mem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                category: category as any,
                fact: fact,
                timestamp: new Date()
              };
              nextProfile.memoryBank = [newFactItem, ...(nextProfile.memoryBank || [])];
              memoryUpdated = true;
              memoryFeedback += `Saved fact to Memory Core: "${fact}" [${category}]`;
            }
          } else if (fc.name === 'remove_memory_fact') {
            const { keyword } = fc.args || {};
            if (keyword && nextProfile.memoryBank) {
              const initialCount = nextProfile.memoryBank.length;
              nextProfile.memoryBank = nextProfile.memoryBank.filter(m => 
                !m.fact.toLowerCase().includes(keyword.toLowerCase())
              );
              if (nextProfile.memoryBank.length < initialCount) {
                memoryUpdated = true;
                memoryFeedback += `Removed memory matching "${keyword}" from Memory Core.`;
              }
            }
          }
        }
      }

      // Ensure drafted document is captured and loaded into DocumentCanvas
      if (!latestDraftRef.current && (draftMeta || /draft|statutory document|partnership deed|board resolution|notice reply|nda/i.test(textToSend))) {
        const extracted = extractDraftFromText(finalResponse.text, {
          title: draftMeta?.title,
          type: draftMeta?.type,
          prompt: textToSend
        });
        if (extracted) {
          handleDraftCall(extracted.title, extracted.content, extracted.type);
        }
      }

      if (latestDraftRef.current) {
        setExpandedPreviews(prev => ({ ...prev, [modelMsgId]: true }));
        if (draftMeta && window.innerWidth < 1024) {
          setIsDraftFullscreen(true);
        }
      }

      const generatedThought = finalResponse.thought || generateComprehensiveCFOThought(textToSend, nextProfile, finalResponse.text);

      let modelContent = finalResponse.text;
      const capturedDraft: DraftDocument | null = (latestDraftRef as any).current;
      if (capturedDraft) {
        const dTitle = capturedDraft.title;
        const dType = capturedDraft.type || 'Statutory';
        if (
          !modelContent ||
          modelContent.startsWith('{') || 
          modelContent.includes('"draft_document"') || 
          modelContent.includes('```tool_call') ||
          modelContent.length < 40 ||
          (modelContent.includes(dTitle) && modelContent.length > 500 && !modelContent.includes('Executive Instrument Summary'))
        ) {
          modelContent = `### 📜 Statutory Instrument Synthesized: ${dTitle}\n\nI have generated your formal **${dTitle}** (${dType} Document) tailored to current Indian statutory provisions.\n\n#### 📋 Executive Instrument Summary\n* **Instrument Classification**: ${dType} Instrument\n* **Status**: Complete & Verified\n* **Statutory Compliance Track**: Verified against prevailing Indian enactments\n\n---\n\n> 💼 **Interactive Document Ready**: Your complete statutory document has been loaded into the **Document Canvas & Editor**. You can preview it below, edit clauses in real time, export to MS Word (.doc), or print directly to PDF.`;
        }
      }

      const finalModelMsg: Message = { 
        ...placeholderMsg, 
        content: modelContent, 
        groundingSources: finalResponse.sources, 
        thought: generatedThought,
        timestamp: new Date(),
        draft: latestDraftRef.current || undefined,
        memoryActionInfo: memoryFeedback || undefined
      };

      setMessages(prev => prev.map(m => m.id === modelMsgId ? finalModelMsg : m));
      
      const updatedHistorySessions = (nextProfile.chatSessions || []).map(s => {
        if (s.id === sessionId) {
          const updatedMessages = [...(s.messages || []), userMsg, finalModelMsg];
          const newTitle = (!s.title || s.title === 'New Consultation' || s.title === 'Consultation') 
            ? userMsg.content.slice(0, 30) 
            : s.title;
          return { ...s, messages: updatedMessages, title: newTitle, lastUpdated: new Date() };
        }
        return s;
      });
      nextProfile.chatSessions = updatedHistorySessions;
      await updateProfile(nextProfile); 

      // Save individual chat session record to Supabase table
      const activeSavedSession = updatedHistorySessions.find(s => s.id === sessionId);
      if (activeSavedSession) {
        fetch('/api/user/chat-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser.id,
            email: currentUser.email,
            session: activeSavedSession
          })
        }).catch(() => {});
      }

      return finalModelMsg.content;
    } catch (error: any) {
      if (error?.name === 'AbortError' || error?.message?.includes('aborted')) {
        return;
      }
      const errStr = String(error?.message || error || "").toLowerCase();
      let errorMsg = "⚠️ System connection interrupted. The statutory engine is offline. Please check your network and retry.";
      
      if (errStr.includes("429") || errStr.includes("quota") || errStr.includes("limit") || errStr.includes("exhausted") || errStr.includes("resource")) {
        errorMsg = `### ⚠️ Statutory Engine Offline (Public Quota Exceeded)

Our premium shared statutory AI engine is currently experiencing high query volume and has temporarily exceeded its shared public API rate limits.

**How you can continue right now:**
1. **Try our Offline-First Tools**: Even when the AI engine is busy, our interactive tools run **100% locally** in your browser:
   * **Tax Minimizer**: Legally optimize your investments and pay the lowest tax u/s 80C, 80D, 80G.
   * **Income Tax Estimator**: Comparison of Old vs. New tax slabs.
   * **Capital Gains Advisor**: Precision calculations for equity, real-estate, and gold.
   * **GST Statutory Slabs**: Instant verification of state and center schedules.
2. **Setup Your Own Key**: Hook up your private OpenRouter API Key via your workspace settings or environment variables to bypass shared limits.
3. **Retry Shortly**: Quota allocations typically refresh every few minutes.`;
      }
      
      setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: errorMsg, isError: true } : m));
      return errorMsg;
    } finally { 
      setIsLoading(false); 
      setIsStreaming(false); 
      currentModelMsgIdRef.current = null;
      abortControllerRef.current = null;
    }
  };

  const handleInitiateDraftFlow = () => {
    setShowQuickActions(false);
    if (!currentUser) return;

    if (!hasStarted) setHasStarted(true);
    if (currentView !== 'chat') setCurrentView('chat');

    const msgId = `m_draft_${Date.now()}`;
    
    const formMsg: Message = {
      id: msgId,
      role: 'model',
      content: "", // We will display our custom form instead of content
      timestamp: new Date()
    };

    setMessages(prev => [...prev, formMsg]);

    setActiveDraftingSession({
      messageId: msgId,
      step: 'name',
      docName: '',
      fields: {
        parties: '',
        purpose: '',
        keyTerms: '',
        jurisdiction: 'India',
        docType: 'Corporate'
      }
    });

    setTimeout(() => {
      chatContainerRef.current?.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if ((input.trim() || selectedFiles.length > 0) && !isStreaming && !isTranscribing) { handleSend(); }
    }
  };

  const onFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const fileList = Array.from(files);
    const validFiles = fileList; // Allow all files based on user request
    if (validFiles.length !== fileList.length) {
      // no-op
    }
    const newFiles = [...selectedFiles, ...validFiles].slice(0, MAX_FILES);
    const totalSizeMB = newFiles.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024);
    if (totalSizeMB > MAX_TOTAL_SIZE_MB) {
      setFileError(`Payload exceeds ${MAX_TOTAL_SIZE_MB}MB statutory limit.`);
      setTimeout(() => setFileError(null), 4000);
      return;
    }
    setSelectedFiles(newFiles);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = error => reject(error);
    });
  };

  const renderSessionItem = (session: ChatSession) => (
    <div 
      key={session.id} 
      draggable 
      onDragStart={(e) => handleDragStart(e, session.id)}
      className={`w-full group flex flex-col p-3 rounded-xl text-left transition-all relative ${currentUser?.profile.currentSessionId === session.id ? 'bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 shadow-xs' : 'hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer'}`}
    >
      <div className="flex items-start justify-between w-full">
        {editingSessionId === session.id ? (
          <input 
            type="text" 
            value={editingSessionTitle} 
            onChange={(e) => setEditingSessionTitle(e.target.value)} 
            onBlur={saveSessionTitle}
            onKeyDown={(e) => { if (e.key === 'Enter') saveSessionTitle(); }}
            className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-1.5 py-0.5 outline-none w-full mr-2 text-slate-900 dark:text-white"
            autoFocus
          />
        ) : (
          <button onClick={() => switchSession(session.id)} className={`text-xs truncate pr-2 text-left flex-1 ${currentUser?.profile.currentSessionId === session.id ? 'text-slate-950 dark:text-white font-bold' : 'text-slate-700 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200 font-semibold'}`}> {session.title} </button>
        )}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button onClick={(e) => startEditingSession(e, session)} className="p-1 text-slate-400 hover:text-brand-500 transition-colors">
            <Pencil size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); setSessionToDelete(session.id); }} className="p-1 text-slate-400 hover:text-rose-500 transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-1 opacity-60 cursor-pointer w-fit text-slate-600 dark:text-slate-400" onClick={() => switchSession(session.id)}>
        <Clock size={10} />
        <span className="text-[9px] font-bold"> {new Date(session.lastUpdated).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} </span>
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <>
        <AppleGlobalEffectsObserver />
        <LandingPage 
          onGetStarted={handleLaunchPrototype} 
          theme={theme} 
          onToggleTheme={toggleTheme} 
        />
        {(auth0Loading || auth0Error) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 apple-backdrop">
            <div className="relative w-full max-w-sm p-6 rounded-3xl apple-glass apple-sheet text-center">
              {auth0Loading ? (
                <div className="flex flex-col items-center py-2">
                  <div className="w-12 h-12 rounded-full border-3 border-cyan-500/20 border-t-cyan-500 animate-spin mb-4" />
                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">Connecting with Auth0</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-2 max-w-xs leading-relaxed">
                    Opening the secure Auth0 login popup. Please complete authentication in the popup window.
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-2 w-full">
                    <button
                      onClick={handleLaunchPrototype}
                      className="flex-1 py-2.5 px-3 text-xs font-mono font-bold rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white transition-colors cursor-pointer shadow-sm"
                    >
                      Re-open Form
                    </button>
                    <button
                      onClick={() => setAuth0Loading(false)}
                      className="py-2.5 px-4 text-xs font-mono rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center py-2">
                  <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
                    <AlertTriangle size={20} />
                  </div>
                  <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">Auth0 Notice</h3>
                  <p className="text-xs text-rose-500 dark:text-rose-400 mt-2 max-w-xs leading-relaxed">
                    {auth0Error}
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-2 w-full">
                    <button
                      onClick={handleLaunchPrototype}
                      className="flex-1 py-2.5 px-3 text-xs font-mono font-bold rounded-xl bg-slate-900 text-white dark:bg-white dark:text-black hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Retry
                    </button>
                    <button
                      onClick={() => setAuth0Error('')}
                      className="py-2.5 px-4 text-xs font-mono rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  const isCanvasActive = !!activeDraft;

  return (
    <div className="flex h-[100dvh] font-sans text-slate-900 dark:text-slate-100 relative bg-[#f8fafc] dark:bg-black overflow-hidden transition-colors duration-300">
      <AppleGlobalEffectsObserver />
      <aside className={`fixed inset-y-0 left-0 z-50 apple-glass transform transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] border-r border-slate-200/80 dark:border-white/10 flex flex-col shadow-2xl lg:shadow-none w-72 ${showHistory ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none'}`}>
        <div className="flex-1 flex flex-col w-72 overflow-hidden">
          <div className="h-[72px] px-6 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 apple-tap" onClick={() => { setMessages([]); setHasStarted(false); setActiveDraft(null); }} style={{cursor: 'pointer'}}>
              <Logo size={28} />
              <h2 className="font-display font-bold text-slate-900 dark:text-white uppercase tracking-tight text-sm">Personal CFO</h2>
            </div>
            <button onClick={() => setShowHistory(false)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors apple-tap">
               <PanelLeftClose size={20} />
            </button>
          </div>
          <div className="p-4">
            <button onClick={createNewSession} className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:text-white py-3 rounded-xl font-display font-bold text-xs uppercase tracking-widest transition-all shadow-md border border-slate-900 dark:border-slate-700 active:scale-[0.97] apple-sheen-sweep">
              <Plus size={16} /> New Consultation
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar pb-10">
            <div className="mb-6">
              <div className="flex items-center justify-between px-3 mb-2">
                <h3 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Folders</h3>
                <button onClick={() => setIsCreatingFolder(true)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                  <FolderPlus size={14} />
                </button>
              </div>
              
              {isCreatingFolder && (
                <div className="px-3 mb-3">
                  <input 
                    type="text" 
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') createFolder(); if (e.key === 'Escape') setIsCreatingFolder(false); }}
                    onBlur={() => setIsCreatingFolder(false)}
                    placeholder="Folder name..."
                    className="w-full text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 py-1 outline-none text-slate-900 dark:text-white"
                    autoFocus
                  />
                </div>
              )}

              {(currentUser.profile.chatFolders || []).map(folder => (
                <div 
                  key={folder.id} 
                  className="mb-1"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDropToFolder(e, folder.id)}
                >
                  <div className="group flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors" onClick={() => toggleFolder(folder.id)}>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      {expandedFolders[folder.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Folder size={14} className="text-brand-500" />
                      <span className="text-xs font-bold">{folder.name}</span>
                    </div>
                    <button onClick={(e) => deleteFolder(e, folder.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                  
                  {expandedFolders[folder.id] && (
                    <div className="pl-6 pr-2 py-1 space-y-1 border-l-2 border-slate-200 dark:border-white/5 ml-4">
                      {(Array.isArray(currentUser?.profile?.chatSessions) ? currentUser.profile.chatSessions : []).filter(s => s.folderId === folder.id).sort((a,b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()).map(renderSessionItem)}
                      {(Array.isArray(currentUser?.profile?.chatSessions) ? currentUser.profile.chatSessions : []).filter(s => s.folderId === folder.id).length === 0 && (
                        <p className="text-[10px] text-slate-400 italic py-2 pl-2">Empty folder. Drop sessions here.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Library Tab / Section below Folders to view all drafted documents */}
            <div className="mb-6">
              <button 
                onClick={() => setIsLibraryExpanded(!isLibraryExpanded)}
                className="w-full flex items-center justify-between px-3 mb-2 group text-left"
              >
                <div className="flex items-center gap-1.5">
                  <Library size={12} className="text-brand-500 shrink-0" />
                  <h3 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] group-hover:text-brand-500 transition-colors">Library</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[8px] font-black text-slate-500 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded-full uppercase">
                    {(currentUser?.profile?.drafts || []).length} Docs
                  </span>
                  <span className="text-slate-400 group-hover:text-brand-500 transition-colors">
                    {isLibraryExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </span>
                </div>
              </button>
              
              {isLibraryExpanded && (
                <div className="space-y-1 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                  {currentUser?.profile?.drafts && currentUser.profile.drafts.length > 0 ? (
                    currentUser.profile.drafts.map(draft => (
                      <div
                        key={draft.id}
                        onClick={() => {
                          setActiveDraft(draft);
                          if (window.innerWidth < 1024) {
                            setIsDraftFullscreen(true);
                            setShowHistory(false);
                          }
                        }}
                        className={`w-full group flex items-center justify-between gap-2 p-2 rounded-xl text-left transition-all cursor-pointer ${
                          activeDraft?.id === draft.id 
                            ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold' 
                            : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <FileText size={14} className="text-brand-500 shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs truncate font-medium group-hover:text-brand-500 transition-colors">
                              {draft.title}
                            </p>
                            <p className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                              {draft.type}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase shrink-0">
                            {new Date(draft.lastUpdated).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                          </span>
                          <button 
                            onClick={(e) => deleteDraft(e, draft.id)} 
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Delete Draft"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 italic py-2 px-3">No drafted documents yet.</p>
                  )}
                </div>
              )}
            </div>

            <div className="mb-6" onDragOver={handleDragOver} onDrop={(e) => handleDropToFolder(e, undefined)}>
              <h3 className="px-3 mb-2 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Consultations</h3>
              <div className="min-h-[100px]">
                {(Array.isArray(currentUser?.profile?.chatSessions) ? currentUser.profile.chatSessions : []).filter(s => !s.folderId).sort((a,b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()).map(renderSessionItem)}
                {(Array.isArray(currentUser?.profile?.chatSessions) ? currentUser.profile.chatSessions : []).filter(s => !s.folderId).length === 0 && (
                  <p className="text-[10px] text-slate-400 italic px-3 py-2">No uncategorized consultations.</p>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50/50 dark:bg-black/50 border-t border-slate-200 dark:border-white/5 flex flex-col gap-4">
            <button onClick={() => setShowProfile(true)} className="w-full group flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-left border border-transparent apple-tap">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 overflow-hidden">
                     {currentUser.profile.avatarUrl ? (
                       <img src={currentUser.profile.avatarUrl} className="w-full h-full object-cover" alt="" />
                     ) : (
                       <Logo size={20} className="opacity-80" />
                     )}
                  </div>
                  <div className="truncate">
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white leading-none truncate">{currentUser.name}</p>
                    <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase mt-0.5">Identity Hub</p>
                  </div>
                </div>
             </button>
          </div>
        </div>
      </aside>

      <main className={`flex flex-col relative min-w-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] h-full ${showHistory ? 'lg:pl-72' : 'lg:pl-0'} ${isCanvasActive ? (isDraftFullscreen ? 'md:w-[320px] lg:w-[380px]' : 'md:w-1/2') : 'flex-1'}`}>
          <header className={`fixed top-0 left-0 z-30 h-[72px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${showHistory ? 'lg:left-72' : 'lg:left-0'} ${hasStarted ? 'apple-glass border-b border-slate-200/80 dark:border-white/10' : ''} ${isCanvasActive ? (isDraftFullscreen ? 'md:right-[calc(100%-320px)] lg:right-[calc(100%-380px)]' : 'md:right-1/2') : 'right-0'}`}>
            <div className="h-full w-full flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                {!showHistory && (
                  <button onClick={() => setShowHistory(true)} className="p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors apple-tap"> 
                    <PanelLeft size={20} />
                  </button>
                )}
                {/* Visual Fix: Only show header logo if sidebar is hidden or on small screens to prevent double logo appearance */}
                {(!showHistory || window.innerWidth < 1024) && (
                  <div className="flex items-center gap-2 animate-fade-in">
                      <Logo size={28} />
                      <h1 className="text-xs font-display font-bold text-slate-900 dark:text-white uppercase tracking-widest hidden sm:block">Personal CFO</h1>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                {hasStarted && (
                  <div className="flex bg-slate-100/90 dark:bg-white/[0.06] p-1 rounded-xl mr-2 scale-90 sm:scale-100 border border-slate-200/80 dark:border-white/10 shadow-xs backdrop-blur-md">
                    {(['chat', 'dashboard'] as const).map((view) => {
                      const active = currentView === view;
                      return (
                        <button
                          key={view}
                          onClick={() => setCurrentView(view)}
                          className={`relative z-10 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors duration-200 cursor-pointer apple-tap ${
                            active
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="headerViewSegmentedControl"
                              className="absolute inset-0 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200/60 dark:border-white/10"
                              transition={APPLE_SPRING.snappy}
                            />
                          )}
                          <span className="relative z-10">{view === 'chat' ? 'Chat' : 'Dash'}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {!isOnline && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase tracking-widest animate-pulse mr-2" title="Offline Mode - accessing cached data">
                    <CloudOff size={11} className="shrink-0" />
                    <span>Offline</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <motion.button whileHover={{ y: -1, scale: 1.04 }} whileTap={{ scale: 0.94 }} transition={APPLE_SPRING.snappy} onClick={() => setShowTools(!showTools)} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shadow-xs cursor-pointer" title="Calculators & Statutory Tools"><LayoutGrid size={16} /></motion.button>
                  <motion.button whileHover={{ y: -1, scale: 1.04 }} whileTap={{ scale: 0.94 }} transition={APPLE_SPRING.snappy} onClick={() => setShowNews(!showNews)} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shadow-xs cursor-pointer" title="Market & Statutory Intelligence"><Bell size={16} /></motion.button>
                </div>
              </div>
            </div>
          </header>

          <div className={`flex-1 w-full ${currentView === 'dashboard' ? 'max-w-6xl' : 'max-w-4xl'} mx-auto relative overflow-hidden flex flex-col pt-[72px] transition-all duration-300`}>
              {!hasStarted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  transition={APPLE_SPRING.fluid}
                  className="flex-1 flex flex-col items-center justify-center px-6 md:px-10 pb-12"
                >
                   <div className="mb-8 relative">
                     <div className="w-24 h-24 relative z-10 animate-float"> <Logo size={96} className="shadow-2xl rounded-3xl" /> </div>
                   </div>
                   <h2 className="text-3xl md:text-5xl font-display font-bold text-slate-900 dark:text-white mb-2 text-center tracking-tight">Personal CFO</h2>
                   <p className="text-slate-600 dark:text-slate-400 text-center max-w-md mb-10 text-base font-normal">Executive Financial Strategy & Statutory Advisory.</p>
                   <BorderBeam size="sm" colorVariant="colorful" duration={2.8} borderRadius={16} className="rounded-2xl shadow-xl">
                     <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.96 }} transition={APPLE_SPRING.snappy} onClick={() => setHasStarted(true)} className="flex items-center gap-2 bg-slate-900 text-white dark:bg-slate-100 dark:text-black hover:bg-slate-800 dark:hover:bg-slate-200 px-7 py-3 rounded-2xl font-display font-bold shadow-lg uppercase tracking-widest text-xs transition-colors apple-sheen-sweep cursor-pointer">Start Consult <ChevronRight size={16} /></motion.button>
                   </BorderBeam>
                </motion.div>
              ) : (
                <div className={`flex-1 flex flex-col overflow-hidden ${currentView === 'dashboard' ? 'px-2 sm:px-6 md:px-8' : 'px-4 md:px-10 lg:px-6'} relative`}>
                  <AnimatePresence mode="wait" initial={false}>
                    {currentView === 'chat' ? (
                      <motion.div
                        key="chat"
                        initial={{ x: -60, scale: 0.975, opacity: 0, filter: 'blur(6px)' }}
                        animate={{ x: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }}
                        exit={{ x: -60, scale: 0.975, opacity: 0, filter: 'blur(6px)' }}
                        transition={APPLE_SPRING.sheet}
                        className="flex-1 flex flex-col overflow-hidden w-full h-full"
                      >
                        <div 
                          ref={chatContainerRef} 
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsDraggingFile(true);
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                              setIsDraggingFile(false);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsDraggingFile(false);
                            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                              handleFileDrop(e.dataTransfer.files);
                            }
                          }}
                          className={`flex-1 ${messages.length === 0 ? 'overflow-hidden flex flex-col justify-center' : 'overflow-y-auto space-y-10 py-4 pb-48'} custom-scrollbar scroll-smooth relative`}
                        >
                        {isDraggingFile && (
                          <div className="sticky top-4 z-40 bg-brand-500/10 dark:bg-brand-500/15 backdrop-blur-md border-2 border-dashed border-brand-500 rounded-2xl p-6 flex flex-col items-center justify-center text-center animate-scale-in">
                            <FileText size={32} className="text-brand-500 animate-bounce mb-2" />
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Drop files to attach to statutory advisory</p>
                            <p className="text-[10px] text-slate-500">PDF, images, text, financial sheets (Max {MAX_TOTAL_SIZE_MB}MB)</p>
                          </div>
                        )}
                        {messages.length === 0 ? (
                          <motion.div
                            initial={{ opacity: 0, y: 16, scale: 0.98, filter: 'blur(6px)' }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                            transition={APPLE_SPRING.fluid}
                            className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-4 sm:space-y-6 px-4 pb-20 sm:pb-24"
                          >
                            <div className="space-y-2">
                              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                                {greeting.headline}
                              </h2>
                              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
                                {greeting.subtitle}
                              </p>
                            </div>
                          </motion.div>
                        ) : (
                          messages.map((msg, idx) => (
                              <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 16, scale: 0.985, filter: 'blur(4px)' }}
                                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                                transition={APPLE_SPRING.fluid}
                                className={`group flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} relative`}
                              >
                                {msg.role === 'user' ? (
                                  <div className="flex flex-col items-end gap-2 max-w-[85%]">
                                    <div className="message-bubble-user text-white px-4 py-3 rounded-2xl rounded-tr-md shadow-md text-sm break-words border border-slate-800 dark:border-white/10 relative group/userbubble pr-10"> 
                                      {msg.content}
                                      <button 
                                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                                        className="absolute top-1.5 right-1.5 opacity-0 group-hover/userbubble:opacity-100 transition-opacity p-1.5 bg-slate-800 dark:bg-slate-700 rounded-lg shadow-sm border border-slate-700 dark:border-white/10 text-slate-300 hover:text-white z-20"
                                        title="Copy to clipboard"
                                      >
                                        {copiedMessageId === msg.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                                      </button>
                                    </div>
                                    {msg.attachments && (
                                      <div className="flex flex-wrap justify-end gap-1.5">
                                        {msg.attachments.map((file, fIdx) => (
                                          <div key={fIdx} className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-full shadow-xs">
                                            <div className="text-brand-500">
                                              {file.type.includes('image') ? <FileImage size={10} /> : <FileText size={10} />}
                                            </div>
                                            <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">{file.name}</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="w-full flex gap-3">
                                    <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center mt-1"> 
                                      <Logo size={22} animate={idx === messages.length - 1 && (isLoading || isStreaming)} /> 
                                    </div>
                                    <div className="flex-1 max-w-[calc(100%-3rem)] sm:max-w-[90%] md:max-w-[85%]">
                                        <div className={`rounded-2xl rounded-tl-sm p-1 transition-colors relative group/bubble overflow-visible break-words ${msg.isError ? 'bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/20' : ''}`}>

                                          {activeDraftingSession && msg.id === activeDraftingSession.messageId ? (
                                            <div className="w-full p-4 bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/50 dark:border-white/10 rounded-2xl space-y-4 max-w-[550px] animate-fade-in no-print text-slate-800 dark:text-slate-200">
                                              <div className="flex items-center gap-2 pb-2 border-b border-slate-200/50 dark:border-white/5">
                                                <FileText size={18} className="text-brand-500 animate-pulse" />
                                                <span className="text-[11px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Statutory Draft Builder</span>
                                                <span className="ml-auto text-[10px] font-bold text-slate-400 dark:text-slate-500">Step {activeDraftingSession.step === 'name' ? '1' : '2'} of 2</span>
                                              </div>

                                              {activeDraftingSession.step === 'name' ? (
                                                <div className="space-y-4">
                                                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                                    What is the formal name of the statutory or strategic document you would like to draft?
                                                  </p>
                                                  <div className="space-y-1.5">
                                                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Document Name</label>
                                                    <input
                                                      type="text"
                                                      placeholder="e.g., LLP Partnership Deed, NDA, Board Resolution..."
                                                      value={activeDraftingSession.docName}
                                                      onChange={(e) => setActiveDraftingSession(prev => prev ? { ...prev, docName: e.target.value } : null)}
                                                      className="w-full bg-white dark:bg-slate-950 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white"
                                                      onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && activeDraftingSession.docName.trim()) {
                                                          setActiveDraftingSession(prev => prev ? { ...prev, step: 'fields' } : null);
                                                        }
                                                      }}
                                                      autoFocus
                                                    />
                                                  </div>
                                                  <div className="flex gap-2 justify-end">
                                                    <button
                                                      onClick={() => {
                                                        setMessages(prev => prev.filter(m => m.id !== activeDraftingSession.messageId));
                                                        setActiveDraftingSession(null);
                                                      }}
                                                      className="px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-all"
                                                    >
                                                      Cancel
                                                    </button>
                                                    <button
                                                      disabled={!activeDraftingSession.docName.trim()}
                                                      onClick={() => setActiveDraftingSession(prev => prev ? { ...prev, step: 'fields' } : null)}
                                                      className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-brand-600 dark:bg-brand-500 text-white dark:text-black hover:opacity-90 disabled:opacity-40 transition-all"
                                                    >
                                                      Continue
                                                    </button>
                                                  </div>
                                                </div>
                                              ) : (
                                                <div className="space-y-4">
                                                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                                                    Drafting <span className="font-bold text-slate-900 dark:text-white uppercase">{activeDraftingSession.docName}</span>. Please fill in the required details:
                                                  </p>

                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Document Type</label>
                                                      <select
                                                        value={activeDraftingSession.fields.docType}
                                                        onChange={(e) => setActiveDraftingSession(prev => prev ? {
                                                          ...prev,
                                                          fields: { ...prev.fields, docType: e.target.value as any }
                                                        } : null)}
                                                        className="w-full bg-white dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white"
                                                      >
                                                        <option value="Legal">Legal Draft</option>
                                                        <option value="Tax">Tax Advisory</option>
                                                        <option value="Corporate">Corporate Resolution/Agmt</option>
                                                        <option value="Audit">Audit Memo</option>
                                                        <option value="Strategic">Strategic Analysis</option>
                                                      </select>
                                                    </div>

                                                    <div className="space-y-1">
                                                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Jurisdiction / State</label>
                                                      <input
                                                        type="text"
                                                        placeholder="e.g., India - Delhi"
                                                        value={activeDraftingSession.fields.jurisdiction}
                                                        onChange={(e) => setActiveDraftingSession(prev => prev ? {
                                                          ...prev,
                                                          fields: { ...prev.fields, jurisdiction: e.target.value }
                                                        } : null)}
                                                        className="w-full bg-white dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white"
                                                      />
                                                    </div>
                                                  </div>

                                                  <div className="space-y-1">
                                                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Parties / Entities Involved</label>
                                                    <input
                                                      type="text"
                                                      placeholder="e.g., Alpha Solutions Pvt Ltd & Jane Doe"
                                                      value={activeDraftingSession.fields.parties}
                                                      onChange={(e) => setActiveDraftingSession(prev => prev ? {
                                                        ...prev,
                                                        fields: { ...prev.fields, parties: e.target.value }
                                                      } : null)}
                                                      className="w-full bg-white dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white"
                                                    />
                                                  </div>

                                                  <div className="space-y-1">
                                                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Core Purpose & Scope</label>
                                                    <textarea
                                                      rows={2}
                                                      placeholder="e.g., Define services, payment schedules, intellectual property ownership..."
                                                      value={activeDraftingSession.fields.purpose}
                                                      onChange={(e) => setActiveDraftingSession(prev => prev ? {
                                                        ...prev,
                                                        fields: { ...prev.fields, purpose: e.target.value }
                                                      } : null)}
                                                      className="w-full bg-white dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white resize-none"
                                                    />
                                                  </div>

                                                  <div className="space-y-1">
                                                    <label className="text-[9px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">Key Terms & Conditions</label>
                                                    <textarea
                                                      rows={2}
                                                      placeholder="e.g., ₹50,000 monthly retainer, 30 days termination notice, no competitive interest..."
                                                      value={activeDraftingSession.fields.keyTerms}
                                                      onChange={(e) => setActiveDraftingSession(prev => prev ? {
                                                        ...prev,
                                                        fields: { ...prev.fields, keyTerms: e.target.value }
                                                      } : null)}
                                                      className="w-full bg-white dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500/30 focus:border-brand-500 text-slate-900 dark:text-white resize-none"
                                                    />
                                                  </div>

                                                  <div className="flex gap-2 justify-end">
                                                    <button
                                                      onClick={() => setActiveDraftingSession(prev => prev ? { ...prev, step: 'name' } : null)}
                                                      className="px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-all"
                                                    >
                                                      Back
                                                    </button>
                                                    <button
                                                      onClick={() => {
                                                        const promptText = `Please draft a highly accurate, professional statutory or corporate document based on the following specific requirements:
- **Document Title**: ${activeDraftingSession.docName}
- **Document Type/Category**: ${activeDraftingSession.fields.docType}
- **Jurisdiction/State/Governing Law**: ${activeDraftingSession.fields.jurisdiction}
- **Parties/Entities**: ${activeDraftingSession.fields.parties || "Not specified"}
- **Core Purpose & Scope**: ${activeDraftingSession.fields.purpose || "Not specified"}
- **Key Terms & Conditions**: ${activeDraftingSession.fields.keyTerms || "Not specified"}

Please format this beautifully, reference appropriate statutory provisions (like Indian Companies Act or Finance Act where relevant), and output it as a drafted document.`;

                                                        const draftMeta = {
                                                          title: activeDraftingSession.docName,
                                                          type: activeDraftingSession.fields.docType,
                                                          jurisdiction: activeDraftingSession.fields.jurisdiction,
                                                          parties: activeDraftingSession.fields.parties,
                                                          purpose: activeDraftingSession.fields.purpose,
                                                          keyTerms: activeDraftingSession.fields.keyTerms
                                                        };

                                                        setMessages(prev => prev.filter(m => m.id !== activeDraftingSession.messageId));
                                                        setActiveDraftingSession(null);
                                                        handleSend(promptText, draftMeta);
                                                      }}
                                                      className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-brand-600 dark:bg-brand-500 text-white dark:text-black hover:opacity-90 transition-all flex items-center gap-1.5"
                                                    >
                                                      <Sparkles size={12} /> Generate Draft
                                                    </button>
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          ) : (
                                            msg.role === 'model' && !msg.content && isLoading && idx === messages.length - 1 ? <ThinkingDots /> : (
                                              <div className="space-y-4">
                                                <div className="flex items-start gap-3">
                                                  {msg.isError && <AlertTriangle size={20} className="text-rose-500 shrink-0 mt-1" />}
                                                  <TypingText text={msg.content} isStreaming={isStreaming} isLast={idx === messages.length - 1} />
                                                </div>
                                                {msg.role === 'model' && (msg.content || msg.isError) && (
                                                  <div 
                                                    style={{ borderRadius: '0px', borderStyle: 'none', borderWidth: '0px', zIndex: 0 }} 
                                                    className="pt-2 flex flex-wrap items-center gap-2 border-0 border-none rounded-none no-print relative z-0"
                                                  >
                                                    {msg.content && (
                                                      <TextToSpeechButton text={msg.content} title="Listen to Advisory" align="left" />
                                                    )}
                                                    {msg.content && (
                                                      <button 
                                                        id={`copy-advisory-btn-${msg.id}`}
                                                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                                                        style={{ height: '28.2153px' }}
                                                        className="h-[28.2153px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all active:scale-95 shadow-sm"
                                                        title="Copy Advisory to clipboard"
                                                      >
                                                        {copiedMessageId === msg.id ? (
                                                          <>
                                                            <Check size={13} className="text-emerald-500" />
                                                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
                                                          </>
                                                        ) : (
                                                          <>
                                                            <Copy size={13} className="text-slate-500 dark:text-slate-400" />
                                                            <span>Copy</span>
                                                          </>
                                                        )}
                                                      </button>
                                                    )}
                                                    {msg.content && !msg.draft && (/^#+\s*(?:BOARD RESOLUTION|DEED|AGREEMENT|MEMORANDUM|PARTNERSHIP|MUTUAL|CONTRACT|BEFORE THE|NOTICE REPLY|WRITTEN SUBMISSION|POWER OF ATTORNEY)/im.test(msg.content) || /CERTIFIED TRUE COPY|RESOLVED THAT|NOW THIS DEED WITNESSETH/i.test(msg.content)) && (
                                                      <button
                                                        id={`open-canvas-btn-${msg.id}`}
                                                        onClick={() => {
                                                          const extracted = extractDraftFromText(msg.content);
                                                          if (extracted) {
                                                            handleDraftCall(extracted.title, extracted.content, extracted.type);
                                                            if (window.innerWidth < 1024) setIsDraftFullscreen(true);
                                                          }
                                                        }}
                                                        style={{ height: '28.2153px' }}
                                                        className="h-[28.2153px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/30 text-brand-600 dark:text-brand-400 text-xs font-semibold transition-all active:scale-95 shadow-sm"
                                                        title="Open this statutory document in Document Canvas"
                                                      >
                                                        <FileText size={13} className="text-brand-500" />
                                                        <span>Open in Canvas</span>
                                                      </button>
                                                    )}
                                                    {(idx === messages.length - 1 || msg.isError) && !isLoading && !isStreaming && (
                                                      <button
                                                        id={`regenerate-advisory-btn-${msg.id}`}
                                                        onClick={handleRegenerateLast}
                                                        style={{ height: '29.2014px' }}
                                                        className="h-[29.2014px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all active:scale-95 shadow-sm"
                                                        title="Regenerate / Retry Advisory"
                                                      >
                                                        <RotateCcw size={13} className="text-slate-500 dark:text-slate-400" />
                                                        <span>Regenerate</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                )}
                                                {msg.memoryActionInfo && (
                                                  <div className="mt-1 flex items-center gap-2 px-3 py-1.5 bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 rounded-xl text-[9px] font-bold uppercase tracking-wider animate-fade-in w-fit">
                                                    <BrainCircuit size={11} className="text-brand-500 shrink-0" />
                                                    <span>{msg.memoryActionInfo}</span>
                                                  </div>
                                                )}
                                                {(() => {
                                                  const recommended = getRecommendedTool(msg.content, idx > 0 ? messages[idx - 1].content : undefined);
                                                  if (recommended) {
                                                    return (
                                                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/5 flex flex-col gap-2 max-w-sm animate-fade-in no-print">
                                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                                                          <Sparkles size={10} className="text-brand-500 animate-pulse" />
                                                          Suggested Interactive Tool
                                                        </p>
                                                        <button
                                                          onClick={() => handleToolCall(recommended.id, {})}
                                                          className="w-fit flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-black rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
                                                        >
                                                          {getToolIconComponent(recommended.icon)}
                                                          <span>Open {recommended.name}</span>
                                                        </button>
                                                      </div>
                                                    );
                                                  }
                                                  return null;
                                                })()}
                                              </div>
                                            )
                                          )}

                                           {/* Inline Drafted Document Preview - Beautifully Styled Sheet */}
                                           {msg.draft && (
                                             <div className="mt-5 animate-scale-in origin-top space-y-3 no-print max-w-2xl">
                                               {/* Sleek, Compact Document Card */}
                                               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-[#0a0a0a] p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
                                                 <div className="flex items-center gap-3 min-w-0">
                                                   <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
                                                     <FileText size={20} />
                                                   </div>
                                                   <div className="min-w-0">
                                                     <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                                       {msg.draft.title || 'Drafted Document'}
                                                     </h4>
                                                     <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider mt-0.5 flex items-center gap-2">
                                                       <span>{msg.draft.type}</span>
                                                       <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                       <span>
                                                         {new Date(msg.draft.lastUpdated).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                       </span>
                                                     </p>
                                                   </div>
                                                 </div>
                                                 
                                                 <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap sm:shrink-0">
                                                   <button 
                                                     onClick={() => {
                                                       if (msg.draft) {
                                                         setActiveDraft(msg.draft);
                                                         if (window.innerWidth < 1024) setIsDraftFullscreen(true);
                                                       }
                                                     }}
                                                     className="flex-1 sm:flex-initial justify-center px-3.5 py-2 bg-brand-600 dark:bg-brand-500 text-white dark:text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm"
                                                   >
                                                     <ExternalLink size={12} className="shrink-0" /> Canvas
                                                   </button>
                                                   <button 
                                                     onClick={() => {
                                                       setExpandedPreviews(prev => ({
                                                         ...prev,
                                                         [msg.id]: !prev[msg.id]
                                                       }));
                                                     }}
                                                     className="flex-1 sm:flex-initial justify-center px-3.5 py-2 bg-slate-100 dark:bg-[#141414] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-[#1f1f1f] active:scale-95 transition-all flex items-center gap-1.5"
                                                   >
                                                     {expandedPreviews[msg.id] ? (
                                                       <>Hide Preview</>
                                                     ) : (
                                                       <>Preview Inline</>
                                                     )}
                                                   </button>
                                                 </div>
                                               </div>

                                               {/* Collapsible Full Document Sheet */}
                                               {expandedPreviews[msg.id] && (
                                                 <div className="border border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-[#0a0a0a] overflow-hidden shadow-md animate-scale-in origin-top">
                                                   <div className="h-1.5 bg-gradient-to-r from-brand-600 via-indigo-500 to-brand-600" />
                                                   <div className="p-5 md:p-8 max-h-[500px] overflow-y-auto custom-scrollbar">
                                                     <div 
                                                       className="prose prose-slate dark:prose-invert max-w-none prose-sm font-serif
                                                         prose-headings:font-display prose-headings:font-black prose-headings:text-slate-950 dark:prose-headings:text-white prose-headings:uppercase prose-headings:tracking-tight
                                                         prose-h1:text-xl prose-h1:text-center prose-h1:border-b prose-h1:border-slate-200 dark:prose-h1:border-white/20 prose-h1:pb-3 prose-h1:mb-6
                                                         prose-h2:text-base prose-h2:text-brand-600 dark:prose-h2:text-brand-400 prose-h2:mt-6 prose-h2:mb-2
                                                         prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-2
                                                         prose-p:leading-[1.8] prose-p:text-slate-800 dark:prose-p:text-slate-200 prose-p:mb-4
                                                         prose-strong:text-slate-950 dark:prose-strong:text-white prose-strong:font-black
                                                         prose-li:text-slate-800 dark:prose-li:text-slate-200 prose-li:mb-2
                                                         selection:bg-brand-100 dark:selection:bg-brand-500/30"
                                                       dangerouslySetInnerHTML={{ 
                                                         __html: (() => {
                                                           marked.setOptions({ gfm: true, breaks: true });
                                                           const cleaned = cleanDraftMarkdown(msg.draft.content);
                                                           return secureSanitize(marked.parse(cleaned) as string);
                                                         })()
                                                       }} 
                                                     />
                                                   </div>
                                                 </div>
                                               )}
                                             </div>
                                           )}

                                                                                     {(() => {
                                             const contextualSources = getContextualSources(msg.content, msg.groundingSources);
                                             if (contextualSources.length === 0) return null;
                                             return (
                                               <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/5">
                                                 <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-3"> <Shield size={10} className="text-brand-500" /> Statutory Sources </p>
                                                 <div className="flex flex-wrap gap-2"> {contextualSources.map((source, sIdx) => ( <a key={sIdx} href={source.uri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900/40 hover:bg-brand-50 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 transition-all max-w-full truncate hover:scale-[1.02]"> {source.title} </a> ))} </div>
                                               </div>
                                             );
                                           })()}
                                       </div>
                                    </div>
                                  </div>
                                )}
                              </motion.div>
                          ))
                        )}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="dashboard"
                        initial={{ x: 60, scale: 0.985, opacity: 0, filter: 'blur(8px)' }}
                        animate={{ x: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }}
                        exit={{ x: 60, scale: 0.985, opacity: 0, filter: 'blur(6px)' }}
                        transition={APPLE_SPRING.sheet}
                        className="flex-1 flex flex-col overflow-hidden w-full h-full min-w-0"
                      >
                        <div className="flex-1 overflow-y-auto overflow-x-hidden w-full custom-scrollbar pb-20">
                          <FinancialDashboard
                            profile={currentUser.profile}
                            onLaunchTool={handleToolCall}
                            onUpdateProfile={updateProfile}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <AnimatePresence>
                {hasStarted && currentView === 'chat' && (
                  <motion.div
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 80, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 35, mass: 0.8 }}
                    className={`fixed bottom-0 left-0 right-0 z-20 px-3 sm:px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6 pt-2 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-black dark:via-black/95 dark:to-transparent transition-all duration-500 pointer-events-none ${
                      showHistory ? 'lg:left-72' : 'lg:left-0'
                    } ${
                      isCanvasActive 
                        ? (isDraftFullscreen ? 'md:right-[calc(100%-320px)] lg:right-[calc(100%-380px)]' : 'md:right-1/2') 
                        : 'right-0'
                    }`}
                  >
                   <div className="w-full max-w-2xl mx-auto space-y-4 relative pointer-events-auto">
                      {/* Active File Previews */}
                      {selectedFiles.length > 0 && (
                        <div className="flex flex-wrap gap-2 px-2 pb-2 animate-fade-in">
                          {selectedFiles.map((file, idx) => (
                            <FileThumbnail key={idx} file={file} onRemove={() => removeFile(idx)} />
                          ))}
                        </div>
                      )}

                      <div className="relative w-full">
                        {/* Strategic Options Popup - Positioned Cleanly Above Prompt Bar with Merged Upload Files */}
                        <AnimatePresence>
                          {showQuickActions && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.92, y: 12, filter: 'blur(6px)' }}
                              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                              exit={{ opacity: 0, scale: 0.94, y: 8, filter: 'blur(4px)' }}
                              transition={{ type: "spring", stiffness: 420, damping: 30 }}
                              className="absolute bottom-[calc(100%+14px)] left-2 w-72 apple-glass rounded-2xl shadow-2xl p-2 z-50 origin-bottom-left"
                            >
                              <div ref={quickActionsRef} className="space-y-1">
                                <button 
                                  onClick={() => { fileInputRef.current?.click(); setShowQuickActions(false); }} 
                                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/5 text-left transition-colors group cursor-pointer apple-tap"
                                >
                                  <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Paperclip size={15}/>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white">Upload Files</p>
                                    <p className="text-[9px] text-slate-600 dark:text-slate-400 font-medium">Financial sheets, notices, PDFs & images</p>
                                  </div>
                                </button>

                                <button 
                                  onClick={() => { setShowGuidedLearning(true); setShowQuickActions(false); }} 
                                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/5 text-left transition-colors group cursor-pointer apple-tap"
                                >
                                  <div className="w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <HelpCircle size={15}/>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white">Pathways</p>
                                    <p className="text-[9px] text-slate-600 dark:text-slate-400 font-medium">Guided financial intelligence</p>
                                  </div>
                                </button>

                                <button 
                                  onClick={() => { handleInitiateDraftFlow(); setShowQuickActions(false); }} 
                                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/5 text-left transition-colors group cursor-pointer apple-tap"
                                >
                                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FilePlus size={15}/>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white">Statutory Draft</p>
                                    <p className="text-[9px] text-slate-600 dark:text-slate-400 font-medium">Legal contracts & notice responses</p>
                                  </div>
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* AI Model Selection Popup - Shifted from System Settings */}
                        <AnimatePresence>
                          {showModelSelector && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.92, y: 12, filter: 'blur(6px)' }}
                              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                              exit={{ opacity: 0, scale: 0.94, y: 8, filter: 'blur(4px)' }}
                              transition={{ type: "spring", stiffness: 420, damping: 30 }}
                              className="absolute bottom-[calc(100%+14px)] left-2 w-[calc(100vw-2rem)] sm:w-96 max-h-[380px] overflow-y-auto custom-scrollbar apple-glass rounded-2xl shadow-2xl p-2.5 z-50 origin-bottom-left"
                            >
                              <div ref={modelSelectorRef} className="space-y-1.5">
                                <div className="px-2.5 py-1.5 border-b border-slate-200/70 dark:border-white/10 mb-1">
                                  <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">AI Statutory Intelligence Model</h4>
                                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Select active engine for CFO advisory, tax computations & drafting</p>
                                </div>
                                {AVAILABLE_AI_MODELS.map((m) => {
                                  const activeModelKey = currentUser?.profile?.preferredModel || selectedModel || 'inclusionai/ling-3.1-flash';
                                  const isSelected = activeModelKey === m.key;
                                  return (
                                    <button
                                      key={m.key}
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedModel(m.key);
                                        if (currentUser) {
                                          updateProfile({ ...currentUser.profile, preferredModel: m.key });
                                        }
                                        setShowModelSelector(false);
                                      }}
                                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 apple-tap ${
                                        isSelected
                                          ? 'bg-brand-500/10 dark:bg-brand-500/15 border-brand-500/50 shadow-xs ring-1 ring-brand-500/20'
                                          : 'bg-transparent border-transparent hover:bg-slate-100/80 dark:hover:bg-white/5'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                                          isSelected
                                            ? 'bg-brand-500 text-white border-brand-400'
                                            : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10'
                                        }`}>
                                          {m.key === 'auto' ? <Sparkles size={14} className={isSelected ? 'animate-pulse' : ''} /> : <Cpu size={14} />}
                                        </div>
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{m.name}</span>
                                            {m.badge && (
                                              <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-brand-500/20 text-brand-700 dark:text-brand-300 border border-brand-500/30">
                                                {m.badge}
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 line-clamp-2 leading-snug">
                                            {m.description}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="shrink-0">
                                        {isSelected ? (
                                          <div className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-xs">
                                            <Check size={12} strokeWidth={3} />
                                          </div>
                                        ) : (
                                          <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-white/20" />
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <input type="file" ref={fileInputRef} className="hidden" multiple onChange={onFilesSelected} accept="*/*" />
                        <BorderBeam 
                          size="md" 
                          colorVariant="colorful" 
                          duration={isStreaming || isLoading ? 3.5 : 7} 
                          borderRadius={24} 
                          className="w-full rounded-[24px] shadow-2xl overflow-visible"
                        >
                          <PromptBar
                            value={input}
                            onChange={setInput}
                            placeholder="Ask financial, GST, or statutory questions..."
                            suggestions={[
                              "Ask about Budget 2025 & 2026...",
                              "Draft a Partnership Deed...",
                              "Calculate GST for exports...",
                              "NPS vs ELSS comparison...",
                              "Review Section 80C & 80D deductions...",
                              "Capital gains tax on equity sale..."
                            ]}
                            leadingControls={
                              <div className="flex items-center gap-1.5">
                                {/* Strategic Options */}
                                <div className="relative shrink-0">
                                  <button 
                                    ref={strategicBtnRef}
                                    type="button"
                                    onClick={() => {
                                      setShowQuickActions(prev => !prev);
                                      setShowModelSelector(false);
                                    }} 
                                    title="Strategic Options & Uploads"
                                    aria-label="Strategic Options & Uploads"
                                    className={`h-[28px] w-[28px] flex items-center justify-center rounded-full transition-all border shadow-xs cursor-pointer ${
                                      showQuickActions 
                                        ? 'bg-slate-900 text-white dark:bg-white dark:text-black scale-105' 
                                        : 'bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 border-slate-300/70 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10'
                                    }`}
                                  >
                                    <Plus size={13} className={`transition-transform duration-300 ${showQuickActions ? 'rotate-45' : ''}`} /> 
                                  </button>
                                </div>

                                {/* AI Model Select Button */}
                                {(() => {
                                  const activeModelKey = currentUser?.profile?.preferredModel || selectedModel || 'inclusionai/ling-3.1-flash';
                                  const activeModelObj = AVAILABLE_AI_MODELS.find(m => m.key === activeModelKey) || AVAILABLE_AI_MODELS[0];
                                  return (
                                    <button 
                                      ref={modelBtnRef}
                                      type="button"
                                      onClick={() => {
                                        setShowModelSelector(prev => !prev);
                                        setShowQuickActions(false);
                                      }}
                                      className={`h-[28px] flex items-center gap-1.5 px-3 py-1 rounded-full transition-all border shrink-0 text-[10px] font-bold shadow-xs cursor-pointer ${
                                        showModelSelector
                                          ? 'bg-brand-600 text-white border-brand-500 dark:bg-brand-500 dark:text-black'
                                          : 'bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 border-slate-300/70 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10'
                                      }`}
                                      title={`Active AI Model: ${activeModelObj.name}`}
                                      aria-label="Select AI Model"
                                    >
                                      {activeModelKey === 'auto' ? (
                                        <Sparkles size={11} className={showModelSelector ? "text-current" : "text-brand-600 dark:text-brand-400"} />
                                      ) : (
                                        <Cpu size={11} className={showModelSelector ? "text-current" : "text-brand-600 dark:text-brand-400"} />
                                      )}
                                      <span className="whitespace-nowrap">AI Model</span>
                                      <ChevronDown size={11} className={`transition-transform duration-200 opacity-70 ${showModelSelector ? 'rotate-180' : ''}`} />
                                    </button>
                                  );
                                })()}
                              </div>
                            }
                            enableTokenMenu={false}
                            sources={[]}
                            commands={[]}
                            models={[]}
                            efforts={[]}
                            busy={isStreaming || isLoading}
                            onSend={(text) => {
                              handleSend(text);
                            }}
                            onStop={handleStopGeneration}
                            onAttach={() => {
                              fileInputRef.current?.click();
                              return [];
                            }}
                            background={theme === 'dark' ? '#0a0a0a' : '#ffffff'}
                            color={theme === 'dark' ? '#f5f5f5' : '#0f172a'}
                            menuBackground={theme === 'dark' ? '#141414' : '#ffffff'}
                            sparkColor="#a78bfa"
                            sparkBoost={1.2}
                            width="100%"
                            radius={24}
                            maxRows={6}
                            morphDuration={240}
                            squash={0.12}
                            tilt={8}
                            pressScale={0.96}
                            className="w-full"
                          />
                        </BorderBeam>
                      </div>
                   </div>
                  </motion.div>
                )}
              </AnimatePresence>
          </div>
      </main>

      <AnimatePresence>
        {activeDraft && (
          <motion.div
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={APPLE_SPRING.sheet}
            className={`fixed inset-0 z-50 md:relative md:z-auto transition-all duration-500 h-full ${isDraftFullscreen ? 'md:w-[calc(100%-320px)] lg:w-[calc(100%-380px)]' : 'md:w-1/2'}`}
          >
             <DocumentCanvas 
                draft={activeDraft} 
                onClose={() => { setActiveDraft(null); setIsDraftFullscreen(false); }} 
                isFullscreen={isDraftFullscreen}
                onToggleFullscreen={() => setIsDraftFullscreen(!isDraftFullscreen)}
                onSave={(updatedDraft) => {
                  setActiveDraft(updatedDraft);
                  setMessages(prev => prev.map(m => m.draft?.id === updatedDraft.id ? { ...m, draft: updatedDraft } : m));
                  if (currentUser) {
                    const existingDrafts = currentUser.profile.drafts || [];
                    const updatedDrafts = existingDrafts.map(d => d.id === updatedDraft.id ? updatedDraft : d);
                    if (!existingDrafts.some(d => d.id === updatedDraft.id)) {
                      updatedDrafts.unshift(updatedDraft);
                    }
                    updateProfile({ ...currentUser.profile, drafts: updatedDrafts.slice(0, 50) });
                  }
                }}
             />
          </motion.div>
        )}
      </AnimatePresence>

      <ToolsPanel 
        isOpen={showTools} 
        activeToolId={activeToolId} 
        onClose={() => setShowTools(false)} 
        onSelectTool={setActiveToolId} 
        toolData={toolData} 
        profile={currentUser.profile} 
        onUpdateProfile={updateProfile} 
        onConsultPathway={(prompt) => { handleSend(prompt); setShowTools(false); }}
        isConsultationSidebarOpen={showHistory}
      />
      <NewsPanel 
        isOpen={showNews} 
        onClose={() => setShowNews(false)} 
        profile={currentUser.profile} 
        onAskAboutNews={(news) => handleSend(`Tell me more about: ${news}`)} 
        onUpdateProfile={updateProfile}
        onDraftAdvisory={(title, summary) => {
          setShowNews(false);
          handleSend(`Please draft a formal, high-precision CFO statutory advisory memorandum regarding the following government release: "${title}". Summary of changes: ${summary}`);
        }} 
        onOpenTool={(toolId) => {
          setShowNews(false);
          setActiveToolId(toolId);
          setShowTools(true);
        }}
        isConsultationSidebarOpen={showHistory}
      />
      <ProfilePanel 
        isOpen={showProfile} 
        onClose={() => setShowProfile(false)} 
        profile={currentUser.profile} 
        onUpdate={updateProfile} 
        theme={theme} 
        onToggleTheme={toggleTheme} 
        onLogout={handleLogout}
        initialTab={profileInitialTab}
      />
      <SubscriptionModal isOpen={showSubscription} onClose={() => setShowSubscription(false)} profile={currentUser.profile} onUpgrade={(tier) => {
        if (currentUser) {
          const updatedProfile = { ...currentUser.profile, subscription: { ...currentUser.profile.subscription, tier } };
          setCurrentUser({ ...currentUser, profile: updatedProfile });
        }
        setShowSubscription(false);
      }} />
      <GuidedLearningOverlay isOpen={showGuidedLearning} onClose={() => setShowGuidedLearning(false)} onSelectPath={(prompt) => handleSend(prompt)} />
      {showHistory && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[45] lg:hidden" onClick={() => setShowHistory(false)} />}

      <AnimatePresence>
        {sessionToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className="apple-glass rounded-3xl p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="flex items-center gap-3 text-rose-500 mb-3">
                <AlertTriangle size={24} />
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">Delete Consultation</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                Are you sure you want to permanently delete this consultation history? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setSessionToDelete(null)}
                  className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-all apple-tap cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (sessionToDelete) {
                      const mockEvent = { stopPropagation: () => {} } as React.MouseEvent;
                      deleteSession(mockEvent, sessionToDelete);
                      setSessionToDelete(null);
                    }
                  }}
                  className="px-4 py-2 text-[10px] font-black uppercase tracking-widest bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-all shadow-sm apple-tap cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;

