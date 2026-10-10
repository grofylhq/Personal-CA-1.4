import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Settings2, Sparkles, Check, ChevronDown, X, Loader2 } from 'lucide-react';

interface Props {
  text: string;
  title?: string;
  className?: string;
  align?: 'left' | 'right' | 'auto';
}

export const READ_ALOUD_MODEL_NAME = "fish-audio/s2.1-pro-free:free";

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
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(1.0);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [activeEngine, setActiveEngine] = useState<'fish-audio' | 'browser-fallback'>('fish-audio');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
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

  // Load browser fallback voices if available
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
        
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
      stopAllAudio();
    };
  }, []);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setIsSynthesizing(false);
  };

  // Browser speech synthesis fallback
  const speakWithBrowserSynthesis = (cleanText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSpeaking(false);
      setIsSynthesizing(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = rate;
    utterance.pitch = 1.0;

    if (selectedVoiceURI) {
      const voiceObj = voices.find(v => v.voiceURI === selectedVoiceURI);
      if (voiceObj) utterance.voice = voiceObj;
    }

    utterance.onstart = () => {
      setActiveEngine('browser-fallback');
      setIsSpeaking(true);
      setIsPaused(false);
      setIsSynthesizing(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
      setIsSynthesizing(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeak = async () => {
    if (!text) return;

    // Handle resume if paused
    if (isSpeaking && isPaused) {
      if (audioRef.current && activeEngine === 'fish-audio') {
        audioRef.current.play();
        setIsPaused(false);
        return;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
        setIsPaused(false);
        return;
      }
    }

    // Handle pause if currently speaking
    if (isSpeaking && !isPaused) {
      if (audioRef.current && activeEngine === 'fish-audio') {
        audioRef.current.pause();
        setIsPaused(true);
        return;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
        setIsPaused(true);
        return;
      }
    }

    // New playback request: stop existing
    stopAllAudio();

    const cleanText = sanitizeTextForSpeech(text);
    if (!cleanText) return;

    setIsSynthesizing(true);

    try {
      const storedKey = (
        localStorage.getItem('personal_ca_openrouter_key') ||
        localStorage.getItem('openrouter_api_key') ||
        (import.meta as any).env?.VITE_OPENROUTER_API_KEY ||
        ''
      ).trim();

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(storedKey ? { 'Authorization': `Bearer ${storedKey}`, 'x-openrouter-key': storedKey } : {})
        },
        body: JSON.stringify({
          text: cleanText,
          speed: rate,
          model: READ_ALOUD_MODEL_NAME,
          apiKey: storedKey || undefined
        })
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.ok) {
        if (contentType.includes('audio')) {
          const audioBlob = await response.blob();
          if (audioBlob.size > 200) {
            const blobUrl = URL.createObjectURL(audioBlob);
            currentBlobUrlRef.current = blobUrl;

            const audio = new Audio(blobUrl);
            audio.playbackRate = rate;

            audio.onplay = () => {
              setActiveEngine('fish-audio');
              setIsSpeaking(true);
              setIsPaused(false);
              setIsSynthesizing(false);
            };

            audio.onended = () => {
              setIsSpeaking(false);
              setIsPaused(false);
              if (currentBlobUrlRef.current) {
                URL.revokeObjectURL(currentBlobUrlRef.current);
                currentBlobUrlRef.current = null;
              }
            };

            audio.onerror = (e) => {
              console.warn('[fish-audio playback notice], falling back to speech synthesis:', e);
              speakWithBrowserSynthesis(cleanText);
            };

            audioRef.current = audio;
            await audio.play();
            return;
          }
        } else if (contentType.includes('application/json')) {
          const data = await response.json().catch(() => ({}));
          if (data.success && data.audioBase64) {
            const blobUrl = `data:${data.mimeType || 'audio/mp3'};base64,${data.audioBase64}`;
            const audio = new Audio(blobUrl);
            audio.playbackRate = rate;

            audio.onplay = () => {
              setActiveEngine('fish-audio');
              setIsSpeaking(true);
              setIsPaused(false);
              setIsSynthesizing(false);
            };

            audio.onended = () => {
              setIsSpeaking(false);
              setIsPaused(false);
            };

            audio.onerror = (e) => {
              console.warn('[fish-audio playback error], falling back to speech synthesis:', e);
              speakWithBrowserSynthesis(cleanText);
            };

            audioRef.current = audio;
            await audio.play();
            return;
          }
        }
      }

      // If server returned fallback signal or empty audio, use browser synthesis fallback
      speakWithBrowserSynthesis(cleanText);
    } catch (err) {
      console.warn('[fish-audio TTS network error], falling back to browser synthesis:', err);
      speakWithBrowserSynthesis(cleanText);
    }
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopAllAudio();
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (audioRef.current && activeEngine === 'fish-audio') {
      audioRef.current.playbackRate = newRate;
    } else if (isSpeaking) {
      stopAllAudio();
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
          disabled={isSynthesizing}
          title={isSpeaking ? (isPaused ? 'Resume Read Aloud' : 'Pause Read Aloud') : title}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
            isSynthesizing
              ? 'bg-brand-500/80 text-white animate-pulse'
              : isSpeaking
              ? 'bg-brand-500 text-white shadow-sm animate-pulse'
              : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-white dark:hover:bg-white/10'
          }`}
        >
          {isSynthesizing ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              <span>Synthesizing...</span>
            </>
          ) : isSpeaking ? (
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
            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Square size={11} className="fill-current" />
          </button>
        )}

        {/* Settings Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          title="Audio Voice & Speed Settings"
          className={`p-1 rounded-lg transition-all cursor-pointer ${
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
          } top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-2.5rem)] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-black/15 dark:shadow-black/70 rounded-2xl p-3.5 sm:p-4 z-50 space-y-3.5 text-xs animate-scale-in ring-1 ring-black/5 dark:ring-white/10`}
        >
          {/* Popover Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5">
              <Volume2 size={13} className="text-brand-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">
                Read Aloud Settings
              </span>
            </div>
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
                Playback Speed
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

          {/* Voice Persona Selector */}
          {voices.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Voice Accent & Tone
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
            <span className="flex items-center gap-1">
              <Sparkles size={11} className="text-brand-500" />
              <span>Personal CA Audio</span>
            </span>
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span> Ready
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
