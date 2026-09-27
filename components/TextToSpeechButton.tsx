import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Settings2, Sparkles, Check, ChevronDown, X } from 'lucide-react';

interface Props {
  text: string;
  title?: string;
  className?: string;
  align?: 'left' | 'right' | 'auto';
}

/**
 * Preprocesses markdown and financial terminology into clean, human-like speech string.
 */
export function sanitizeTextForSpeech(rawText: string): string {
  if (!rawText) return '';

  let text = rawText;

  // 1. Remove code blocks
  text = text.replace(/```[\s\S]*?```/g, ' Code snippet omitted. ');

  // 2. Remove URLs
  text = text.replace(/https?:\/\/[^\s]+/g, '');

  // 3. Clean Markdown headers, bold, italics, lists
  text = text.replace(/^#{1,6}\s+/gm, ''); // Headers
  text = text.replace(/\*\*(.*?)\*\*/g, '$1'); // Bold
  text = text.replace(/\*(.*?)\*/g, '$1'); // Italics
  text = text.replace(/__(.*?)__/g, '$1'); // Bold underscore
  text = text.replace(/_(.*?)_/g, '$1'); // Italics underscore
  text = text.replace(/~~(.*?)~~/g, '$1'); // Strikethrough
  text = text.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1'); // Links
  text = text.replace(/^[\s]*[-+*]\s+/gm, '. '); // Bullet points to pause
  text = text.replace(/^[\s]*\d+\.\s+/gm, '. '); // Numbered lists to pause
  text = text.replace(/`([^`]+)`/g, '$1'); // Inline code

  // 4. Financial & Statutory pronunciation replacements for smooth reading
  text = text.replace(/u\/s\s*(\d+[A-Z]*)/gi, 'under section $1');
  text = text.replace(/Sec\.?\s*(\d+[A-Z]*)/gi, 'Section $1');
  text = text.replace(/₹\s*([\d,]+)/g, '$1 rupees ');
  text = text.replace(/\bFY\s*(\d{2,4}[-\/]?\d{0,4})\b/gi, 'Financial Year $1');
  text = text.replace(/\bAY\s*(\d{2,4}[-\/]?\d{0,4})\b/gi, 'Assessment Year $1');
  text = text.replace(/\bLTCG\b/g, 'Long Term Capital Gains');
  text = text.replace(/\bSTCG\b/g, 'Short Term Capital Gains');
  text = text.replace(/\bITC\b/g, 'Input Tax Credit');
  text = text.replace(/\bCBDT\b/g, 'Central Board of Direct Taxes');
  text = text.replace(/\bCBIC\b/g, 'Central Board of Indirect Taxes and Customs');
  text = text.replace(/\bGST\b/g, 'G S T');
  text = text.replace(/\bITR\b/g, 'I T R');
  text = text.replace(/\bTDS\b/g, 'T D S');
  text = text.replace(/\bTCS\b/g, 'T C S');
  text = text.replace(/\bMCA\b/g, 'M C A');

  // 5. Clean excess whitespace and multiple linebreaks
  text = text.replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();

  return text;
}

export const TextToSpeechButton: React.FC<Props> = ({ 
  text, 
  title = "Listen to Financial Advisory", 
  className = "",
  align = 'auto'
}) => {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(1.0);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  // Close popover on click outside or Escape
  useEffect(() => {
    if (!showSettings) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSettings(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSettings]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);

      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
        
        // Auto-select a nice English voice if available (prefer Indian English or natural UK/US)
        if (available.length > 0 && !selectedVoiceURI) {
          const preferred = available.find(v => 
            v.lang.includes('en-IN') || 
            v.name.includes('Natural') || 
            v.name.includes('Google') || 
            v.lang.startsWith('en')
          );
          if (preferred) {
            setSelectedVoiceURI(preferred.voiceURI);
          } else {
            setSelectedVoiceURI(available[0].voiceURI);
          }
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isSupported) return null;

  const handleSpeak = () => {
    if (!text) return;

    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    // Cancel any ongoing speech elsewhere
    window.speechSynthesis.cancel();

    const cleanText = sanitizeTextForSpeech(text);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = rate;
    utterance.pitch = 1.0;

    if (selectedVoiceURI) {
      const voiceObj = voices.find(v => v.voiceURI === selectedVoiceURI);
      if (voiceObj) utterance.voice = voiceObj;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (isSpeaking) {
      // Re-start with new rate from beginning if currently speaking
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setTimeout(() => {
        handleSpeak();
      }, 100);
    }
  };

  return (
    <div className={`relative inline-flex items-center gap-1.5 ${className}`}>
      {/* Main TTS Trigger Button */}
      <div className="flex items-center bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl p-0.5 shadow-sm">
        <button
          onClick={handleSpeak}
          title={isSpeaking ? (isPaused ? 'Resume Advisory Audio' : 'Pause Advisory Audio') : title}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
            isSpeaking
              ? 'bg-brand-500 text-white shadow-sm animate-pulse'
              : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-white dark:hover:bg-white/10'
          }`}
        >
          {isSpeaking ? (
            isPaused ? (
              <>
                <Play size={12} className="fill-current" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause size={12} className="fill-current" />
                <span>Listening...</span>
              </>
            )
          ) : (
            <>
              <Volume2 size={12} />
              <span>Read Aloud</span>
            </>
          )}
        </button>

        {/* Stop button when active */}
        {isSpeaking && (
          <button
            onClick={handleStop}
            title="Stop Speech"
            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors"
          >
            <Square size={11} className="fill-current" />
          </button>
        )}

        {/* Settings Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          title="Audio Voice & Speed Settings"
          className={`p-1 rounded-lg transition-all ${
            showSettings 
              ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white' 
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          }`}
        >
          <Settings2 size={12} />
        </button>
      </div>

      {/* Voice & Speed Dropdown Popover */}
      {showSettings && (
        <div 
          ref={popoverRef}
          className={`absolute ${
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
          } top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-2.5rem)] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-black/15 dark:shadow-black/70 rounded-2xl p-3.5 sm:p-4 z-50 space-y-3 text-xs animate-scale-in ring-1 ring-black/5 dark:ring-white/10`}
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Volume2 size={13} className="text-brand-500" /> Read Aloud Settings
            </span>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Close Settings"
            >
              <X size={13} />
            </button>
          </div>

          {/* Speed Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pacing & Speed
              </label>
              <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400">{rate}x</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0.8, 1.0, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleRateChange(speed)}
                  className={`py-1.5 rounded-xl text-[11px] font-bold transition-all border cursor-pointer ${
                    rate === speed
                      ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-750 hover:bg-slate-200 dark:hover:bg-slate-750'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selector */}
          {voices.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Voice Accent & Persona
              </label>
              <div className="relative">
                <select
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs cursor-pointer appearance-none truncate"
                >
                  {voices
                    .filter(v => v.lang.startsWith('en'))
                    .map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 py-1">
                        {v.name} ({v.lang})
                      </option>
                    ))}
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          )}

          {/* Engine Status Subtitle */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[9px] text-slate-400 dark:text-slate-500 font-medium">
            <span>Browser Speech Synthesis</span>
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span> Audio Ready
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
