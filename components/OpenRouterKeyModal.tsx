import React, { useState, useEffect } from 'react';
import { 
  KeyRound, 
  Check, 
  Copy, 
  ExternalLink, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  X, 
  Cpu, 
  Sparkles, 
  ShieldCheck,
  Eye,
  EyeOff,
  Server,
  Zap,
  Volume2
} from 'lucide-react';

export interface OpenRouterConfig {
  apiKey: string;
  selectedModel: string;
}

export const FALLBACK_OPENROUTER_KEY = "";

export const FREE_MODELS_LIST = [
  {
    id: "openrouter/free",
    name: "Personal CFO RAG",
    tag: "Default",
    desc: "Automatically routes to the fastest, top-performing free models with zero queue delays"
  },
  {
    id: "auto",
    name: "Auto-Select (Best at Moment)",
    tag: "Dynamic Auto",
    desc: "Intelligently auto-selects the fastest, highest-accuracy reasoning engine based on live health and query type"
  },
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    name: "Nvidia Nemotron 3.5 Lightning",
    tag: "Lightning Speed",
    desc: "1M-context high-speed model for instant tax calculations, commercial contracts & quick advisory"
  },
  {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    name: "Nvidia Nemotron 3 Ultra 550B",
    tag: "Deep Cross-Ref",
    desc: "550B ultra-large model for deep legal cross-referencing and statutory notice defense"
  },
  {
    id: "nvidia/nemotron-3.5-super-vl:free",
    name: "Nvidia Nemotron 3.5 Super VL",
    tag: "Vision & Super Reasoning",
    desc: "1M-context multimodal & statutory powerhouse for document analysis and complex tax computations"
  },
  {
    id: "minimax/minimax-m3.1-flash:free",
    name: "MiniMax M3.1 Flash",
    tag: "1M Context Flash",
    desc: "High-speed 1M-context reasoning model tailored for Indian direct tax, GST & corporate structuring"
  },
  {
    id: "poolside/laguna-s-2.1:free",
    name: "Poolside Laguna S 2.1",
    tag: "Fast & Precise",
    desc: "Low-latency 262K-context model for rapid structured CFO synthesis and statutory tables"
  },
  {
    id: "dots-studio/dots-3-note-preview:free",
    name: "Dots 3 Note Preview",
    tag: "Executive Briefing",
    desc: "512K-context specialist for structured executive advisories, legal deeds & compliance memos"
  },
  {
    id: "cohere/north-mini-code:free",
    name: "Cohere North Mini",
    tag: "Analytical Logic",
    desc: "256K-context enterprise model for quantitative tax calculations and statutory logic"
  },
  {
    id: "liquid/lfm-2.5-2.6b:free",
    name: "LiquidAI LFM 2.5",
    tag: "Lightweight Fluid",
    desc: "Compact fluid foundation model for quick statutory definitions and checklist generation"
  }
];

export const TTS_MODEL_NAME = "fish-audio/s2.1-pro-free:free";

export const getStoredOpenRouterKey = (): string => {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('personal_ca_openrouter_key') ||
    localStorage.getItem('openrouter_api_key') ||
    localStorage.getItem('pca_openrouter_key') ||
    ''
  ).trim();
};

export const getStoredSelectedModel = (): string => {
  if (typeof window === 'undefined') return 'openrouter/free';
  return localStorage.getItem('personal_ca_selected_model') || 'openrouter/free';
};

interface OpenRouterKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (key: string, model: string) => void;
}

export const OpenRouterKeyModal: React.FC<OpenRouterKeyModalProps> = ({ isOpen, onClose, onSave }) => {
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('openrouter/free');
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedVercel, setCopiedVercel] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(getStoredOpenRouterKey());
      setSelectedModel(getStoredSelectedModel());
      setTestResult(null);
      setSavedSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestKey = async () => {
    const keyToTest = apiKey.trim();
    if (!keyToTest) {
      setTestResult({ success: false, message: 'Please enter an OpenRouter API key first.' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      // Test key via OpenRouter auth endpoint
      const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: {
          'Authorization': `Bearer ${keyToTest}`
        }
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const label = data.data?.label || 'Key Active';
        const limit = data.data?.limit !== null && data.data?.limit !== undefined ? ` (Limit: $${data.data.limit})` : '';
        setTestResult({
          success: true,
          message: `Verified! Connected successfully to OpenRouter: ${label}${limit}. Ready to use free models.`
        });
      } else {
        const errText = await res.text().catch(() => '');
        setTestResult({
          success: false,
          message: `OpenRouter returned HTTP ${res.status}: ${errText.slice(0, 150) || 'Invalid API key or unauthorized'}`
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `Network check failed: ${err.message || 'Could not contact OpenRouter'}. Your key will still be saved for backend execution.`
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    const trimmedKey = apiKey.trim();
    if (trimmedKey) {
      localStorage.setItem('personal_ca_openrouter_key', trimmedKey);
      localStorage.setItem('openrouter_api_key', trimmedKey);
    } else {
      localStorage.removeItem('personal_ca_openrouter_key');
      localStorage.removeItem('openrouter_api_key');
    }
    localStorage.setItem('personal_ca_selected_model', selectedModel);

    setSavedSuccess(true);
    onSave?.(trimmedKey, selectedModel);
    setTimeout(() => {
      onClose();
    }, 700);
  };

  const handleCopyVercelEnv = () => {
    navigator.clipboard.writeText(`OPENROUTER_API_KEY=${apiKey.trim() || 'your_openrouter_key_here'}`);
    setCopiedVercel(true);
    setTimeout(() => setCopiedVercel(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto custom-scrollbar rounded-3xl bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 shadow-2xl p-6 md:p-8 text-left transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <KeyRound size={20} />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                OpenRouter Free Models Setup
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  100% Free Tier
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Configure your free OpenRouter API key for dynamic AI chat in Studio & on hosted Vercel
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 mt-6">
          {/* Why output was similar explanation */}
          <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-3">
            <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
              <strong className="text-amber-600 dark:text-amber-400 font-semibold">Why did Vercel give similar outputs?</strong>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">
                Without an active OpenRouter API key, the hosted site falls back to the static local rules engine. Once you paste your key below or set <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[10px]">OPENROUTER_API_KEY</code> on Vercel, every query is processed dynamically by live free LLMs.
              </p>
            </div>
          </div>

          {/* API Key Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <KeyRound size={13} className="text-amber-500" />
                Free OpenRouter API Key
              </label>
              <a 
                href="https://openrouter.ai/keys" 
                target="_blank" 
                rel="noreferrer"
                className="text-[11px] font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
              >
                Get free key at openrouter.ai
                <ExternalLink size={11} />
              </a>
            </div>

            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-or-v1-xxxxxxxxxxxxxxxx..."
                className="w-full bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3 text-xs font-mono text-slate-900 dark:text-white pr-24 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors"
                  title={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  type="button"
                  onClick={handleTestKey}
                  disabled={isTesting || !apiKey.trim()}
                  className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-zinc-200 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {isTesting ? <Loader2 size={11} className="animate-spin" /> : <Zap size={11} />}
                  Test
                </button>
              </div>
            </div>

            {testResult && (
              <div className={`p-3 rounded-xl text-xs flex items-start gap-2.5 ${
                testResult.success 
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                  : 'bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400'
              }`}>
                {testResult.success ? <CheckCircle2 size={15} className="shrink-0 mt-0.5" /> : <AlertCircle size={15} className="shrink-0 mt-0.5" />}
                <span className="leading-relaxed">{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Model Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Cpu size={13} className="text-indigo-500" />
              Primary Free Model Selection
            </label>
            <div className="grid grid-cols-1 gap-2">
              {FREE_MODELS_LIST.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedModel(model.id)}
                  className={`flex items-start justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedModel === model.id
                      ? 'bg-amber-500/10 dark:bg-[#1f1f1f] border-amber-500/40 shadow-xs'
                      : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/15'
                  }`}
                >
                  <div className="flex-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {model.name}
                      </span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        model.id === "nvidia/nemotron-3-super-120b-a12b:free"
                          ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-400'
                      }`}>
                        {model.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                      {model.desc}
                    </p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    selectedModel === model.id
                      ? 'border-amber-500 bg-amber-500 text-white dark:text-black'
                      : 'border-slate-300 dark:border-white/20'
                  }`}>
                    {selectedModel === model.id && <Check size={12} strokeWidth={3} />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Voice Model Highlight */}
          <div className="p-3.5 rounded-2xl bg-indigo-500/5 dark:bg-[#141414] border border-indigo-500/20 dark:border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
                <Volume2 size={15} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Read Aloud Voice Engine</p>
                <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-mono">Powered by {TTS_MODEL_NAME}</p>
              </div>
            </div>
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              Active Free Model
            </span>
          </div>

          {/* Vercel Environment Variable Instructions */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Server size={13} className="text-slate-500" />
                Vercel Production Deployment
              </span>
              <button
                type="button"
                onClick={handleCopyVercelEnv}
                className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                {copiedVercel ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                {copiedVercel ? 'Copied!' : 'Copy Env Line'}
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
              To enable server-side execution on Vercel without saving keys in every browser:
              <br />
              1. Open <strong>Vercel Dashboard → Project Settings → Environment Variables</strong>
              <br />
              2. Add: <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[10px]">OPENROUTER_API_KEY</code> = <code className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[10px]">your_openrouter_key</code>
              <br />
              3. Redeploy your project.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100 dark:border-white/5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer font-display"
          >
            {savedSuccess ? <Check size={14} className="stroke-[3]" /> : <ShieldCheck size={14} />}
            {savedSuccess ? 'Saved & Activated!' : 'Save & Activate'}
          </button>
        </div>
      </div>
    </div>
  );
};
