import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Settings2, Sparkles, Check, ChevronDown } from 'lucide-react';

interface Props {
  text: string;
  title?: string;
  className?: string;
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

export const TextToSpeechButton: React.FC<Props> = ({ text, title = "Listen to Financial Advisory", className = "" }) => {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(1.0);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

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
        <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl p-3 z-50 space-y-3 text-xs animate-scale-in origin-top-right">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Volume2 size={11} className="text-brand-500" /> Speech Settings
            </span>
            <button
              onClick={() => setShowSettings(false)}
              className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              Close
            </button>
          </div>

          {/* Speed Selector */}
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Reading Speed ({rate}x)
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[0.8, 1.0, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  onClick={() => handleRateChange(speed)}
                  className={`py-1 rounded-lg text-[10px] font-bold transition-all ${
                    rate === speed
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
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
              <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Voice Accent
              </label>
              <select
                value={selectedVoiceURI}
                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                {voices
                  .filter(v => v.lang.startsWith('en'))
                  .map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
