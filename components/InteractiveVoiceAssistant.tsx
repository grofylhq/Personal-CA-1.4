import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Square, RefreshCw, Send, X, Sparkles, BrainCircuit, Radio, HelpCircle, Activity, Zap, Sliders } from 'lucide-react';
import { UserProfile } from '../types';
import { sanitizeTextForSpeech } from './TextToSpeechButton';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSendQuery: (queryText: string) => Promise<string | undefined>;
  profile?: UserProfile;
}

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'processing';

const VOICE_OPTIONS = [
  { id: 'Fenrir', label: 'Fenrir (Deep & Authoritative)', desc: 'Senior CA Partner Voice' },
  { id: 'Kore', label: 'Kore (Clear & Professional)', desc: 'Tax Specialist' },
  { id: 'Puck', label: 'Puck (Engaging & Direct)', desc: 'Statutory Auditor' },
  { id: 'Zephyr', label: 'Zephyr (Warm & Expressive)', desc: 'Financial Advisory Voice' },
  { id: 'Charon', label: 'Charon (Calm & Precise)', desc: 'Corporate Law Expert' },
];

export const InteractiveVoiceAssistant: React.FC<Props> = ({
  isOpen,
  onClose,
  onSendQuery,
  profile
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isLiveS2S, setIsLiveS2S] = useState<boolean>(true); // Live Voice Mode
  const [userTranscript, setUserTranscript] = useState<string>('');
  const [modelTranscript, setModelTranscript] = useState<string>('');
  const [selectedVoice, setSelectedVoice] = useState<string>('Fenrir');
  const [isContinuous, setIsContinuous] = useState<boolean>(true);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // References
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const speechRecRef = useRef<any>(null);

  // Helper conversions for Live PCM Audio
  const floatTo16BitPCM = (output: Float32Array): Int16Array => {
    const result = new Int16Array(output.length);
    for (let i = 0; i < output.length; i++) {
      const s = Math.max(-1, Math.min(1, output[i]));
      result[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return result;
  };

  const int16ToBase64 = (int16Array: Int16Array): string => {
    let binary = '';
    const bytes = new Uint8Array(int16Array.buffer, int16Array.byteOffset, int16Array.byteLength);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const base64ToFloat32Array = (base64Pcm: string): Float32Array => {
    const binary = atob(base64Pcm);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / (int16Array[i] < 0 ? 0x8000 : 0x7fff);
    }
    return float32Array;
  };

  const playAudioChunk = (base64Audio: string) => {
    try {
      if (!outputAudioCtxRef.current || outputAudioCtxRef.current.state === 'closed') {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      }
      const audioCtx = outputAudioCtxRef.current;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const float32Array = base64ToFloat32Array(base64Audio);
      if (float32Array.length === 0) return;

      const buffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      buffer.getChannelData(0).set(float32Array);

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (nextStartTimeRef.current < now) {
        nextStartTimeRef.current = now;
      }
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += buffer.duration;
      activeSourcesRef.current.push(source);

      setVoiceState('speaking');

      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setVoiceState('listening');
        }
      };
    } catch (e) {
      console.warn("Audio Chunk Playback Error:", e);
    }
  };

  const stopAudioPlayback = () => {
    activeSourcesRef.current.forEach(s => {
      try { s.stop(); } catch (e) {}
    });
    activeSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    }
  };

  // Close & Clean All Sessions
  const cleanupAll = () => {
    stopAudioPlayback();
    if (wsRef.current) {
      try { wsRef.current.close(); } catch (e) {}
      wsRef.current = null;
    }
    if (processorRef.current) {
      try { processorRef.current.disconnect(); } catch (e) {}
      processorRef.current = null;
    }
    if (inputAudioCtxRef.current && inputAudioCtxRef.current.state !== 'closed') {
      try { inputAudioCtxRef.current.close(); } catch (e) {}
      inputAudioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (speechRecRef.current) {
      try { speechRecRef.current.stop(); } catch (e) {}
      speechRecRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState('idle');
  };

  // Start Live Voice WebSocket Session
  const initLiveS2S = async () => {
    cleanupAll();
    setVoiceState('connecting');
    setErrorMessage(null);
    setUserTranscript('');
    setModelTranscript('');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/live-voice`;
      console.log("[Live Voice S2S] Connecting to:", wsUrl);

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        console.log("[Live Voice S2S] WebSocket Connected");
        setVoiceState('listening');

        // Capture Mic Input at 16000Hz PCM
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamRef.current = stream;

          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const inputAudioCtx = new AudioCtx({ sampleRate: 16000 });
          inputAudioCtxRef.current = inputAudioCtx;

          const source = inputAudioCtx.createMediaStreamSource(stream);
          const processor = inputAudioCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;

          source.connect(processor);
          processor.connect(inputAudioCtx.destination);

          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            
            // Calculate Audio Level
            let sum = 0;
            for (let i = 0; i < inputData.length; i++) {
              sum += Math.abs(inputData[i]);
            }
            const avg = sum / inputData.length;
            setAudioLevel(Math.min(100, Math.round(avg * 400)));

            // Convert to 16-bit PCM and send to WebSocket
            const pcm16 = floatTo16BitPCM(inputData);
            const base64Audio = int16ToBase64(pcm16);

            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({ audio: base64Audio }));
            }
          };

        } catch (err: any) {
          console.warn("[Live Voice S2S] Mic access error, falling back:", err);
          setErrorMessage("Microphone access permission required.");
          fallbackToStandardVoice();
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'connected') {
            setIsLiveS2S(true);
            setVoiceState('listening');
          } else if (msg.type === 'audio') {
            playAudioChunk(msg.audio);
          } else if (msg.type === 'interrupted') {
            stopAudioPlayback();
            setModelTranscript(prev => prev + " [Interrupted]");
          } else if (msg.type === 'model_transcript') {
            setModelTranscript(prev => prev + " " + msg.text);
          } else if (msg.type === 'user_transcript') {
            setUserTranscript(msg.text);
          } else if (msg.type === 'error') {
            console.warn("[Live Voice S2S Server Error]:", msg.error);
            setErrorMessage(msg.error);
            fallbackToStandardVoice();
          }
        } catch (e) {
          console.error("Parse WS Msg Error:", e);
        }
      };

      ws.onerror = (err) => {
        console.warn("[Live Voice S2S WS Error], switching to STT/TTS fallback:", err);
        fallbackToStandardVoice();
      };

      ws.onclose = () => {
        console.log("[Live Voice S2S WS Closed]");
      };

    } catch (e) {
      console.warn("Failed to connect Live WebSocket:", e);
      fallbackToStandardVoice();
    }
  };

  // Fallback to Web Speech STT + CA Server API + TTS Engine
  const fallbackToStandardVoice = () => {
    setIsLiveS2S(false);
    cleanupAll();
    setVoiceState('listening');

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';

        recognition.onresult = (event: any) => {
          let currentText = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentText += event.results[i][0].transcript;
          }
          setUserTranscript(currentText);
        };

        recognition.start();
        speechRecRef.current = recognition;
      } catch (err) {
        console.warn("SpeechRec error:", err);
      }
    }
  };

  const handleStandardSubmit = async () => {
    if (!userTranscript.trim()) return;
    setVoiceState('processing');

    try {
      const response = await onSendQuery(userTranscript);
      if (response) {
        setModelTranscript(response);
        speakWithSynthesis(response);
      } else {
        setVoiceState('listening');
      }
    } catch (e) {
      console.error(e);
      setVoiceState('listening');
    }
  };

  const speakWithSynthesis = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const clean = sanitizeTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'en-IN';
    utterance.onstart = () => setVoiceState('speaking');
    utterance.onend = () => {
      setVoiceState('listening');
      if (isContinuous) {
        fallbackToStandardVoice();
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  // Open/Close triggers
  useEffect(() => {
    if (isOpen) {
      initLiveS2S();
    } else {
      cleanupAll();
    }
    return () => {
      cleanupAll();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8 flex flex-col items-center text-center space-y-6">
        
        {/* Top Header Bar */}
        <div className="w-full flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isLiveS2S ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-white flex items-center gap-1.5">
                <BrainCircuit size={16} className="text-brand-500" /> Interactive Voice Assistant
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold text-left">
                {isLiveS2S ? '⚡ OpenRouter Financial AI Voice' : '🎙️ High-Precision Speech Engine'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isLiveS2S) fallbackToStandardVoice();
                else initLiveS2S();
              }}
              title="Toggle Live S2S Mode"
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
            >
              <Zap size={12} className={isLiveS2S ? 'text-amber-500 fill-amber-500' : 'text-slate-400'} />
              {isLiveS2S ? 'Live S2S' : 'Standard'}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Central Pulsing Sphere Avatar */}
        <div className="relative my-2 flex items-center justify-center">
          {voiceState === 'listening' && (
            <>
              <div 
                className="absolute rounded-full bg-brand-500/20 dark:bg-brand-500/10 animate-ping transition-all duration-300" 
                style={{ width: `${140 + audioLevel * 0.8}px`, height: `${140 + audioLevel * 0.8}px` }}
              />
              <div 
                className="absolute rounded-full bg-emerald-500/15 transition-all duration-150" 
                style={{ width: `${120 + audioLevel * 0.5}px`, height: `${120 + audioLevel * 0.5}px` }}
              />
            </>
          )}

          {voiceState === 'speaking' && (
            <div className="absolute w-36 h-36 rounded-full bg-indigo-500/20 dark:bg-indigo-500/15 animate-pulse" />
          )}

          {voiceState === 'connecting' && (
            <div className="absolute w-36 h-36 rounded-full bg-amber-500/20 dark:bg-amber-500/10 animate-spin border-2 border-dashed border-amber-500" />
          )}

          <button
            onClick={() => {
              if (voiceState === 'speaking') {
                stopAudioPlayback();
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
              } else if (!isLiveS2S && voiceState === 'listening') {
                handleStandardSubmit();
              } else {
                initLiveS2S();
              }
            }}
            className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all transform active:scale-95 ${
              voiceState === 'listening'
                ? 'bg-gradient-to-tr from-brand-600 via-emerald-600 to-teal-500 text-white shadow-brand-500/30 ring-4 ring-brand-500/20'
                : voiceState === 'speaking'
                ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-indigo-500/30 ring-4 ring-indigo-500/20 animate-pulse'
                : voiceState === 'connecting'
                ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-500 hover:text-white'
            }`}
          >
            {voiceState === 'listening' && (
              <>
                <Mic size={32} className="animate-bounce" />
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">
                  {isLiveS2S ? 'Live Mic' : 'Tap Send'}
                </span>
              </>
            )}

            {voiceState === 'connecting' && (
              <>
                <RefreshCw size={28} className="animate-spin" />
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">Connecting...</span>
              </>
            )}

            {voiceState === 'speaking' && (
              <>
                <Volume2 size={32} className="animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">Tap Interrupt</span>
              </>
            )}

            {voiceState === 'processing' && (
              <>
                <RefreshCw size={28} className="animate-spin" />
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">Analyzing...</span>
              </>
            )}

            {voiceState === 'idle' && (
              <>
                <Mic size={32} />
                <span className="text-[9px] font-black uppercase tracking-widest mt-1">Start Voice</span>
              </>
            )}
          </button>
        </div>

        {/* Live Audio Waves Visualizer */}
        <div className="space-y-1.5 w-full">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-center gap-2">
            {voiceState === 'listening' && (
              <>
                <Radio size={14} className="text-emerald-500 animate-pulse" /> Listening to your query...
              </>
            )}
            {voiceState === 'speaking' && (
              <>
                <Volume2 size={14} className="text-indigo-500 animate-pulse" /> Speaking CA Statutory Advisory...
              </>
            )}
            {voiceState === 'connecting' && <>Opening Live Audio Stream...</>}
            {voiceState === 'idle' && <>Ready for statutory voice prompt</>}
          </p>

          {voiceState === 'listening' && (
            <div className="flex items-end justify-center gap-1.5 h-7">
              {[0.4, 0.7, 1.0, 0.6, 0.9, 0.5, 0.8, 0.3].map((factor, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-brand-500 dark:bg-brand-400 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(6, Math.min(28, (audioLevel * factor) + Math.random() * 6))}px`
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Realtime Transcripts Section */}
        <div className="w-full space-y-2">
          {userTranscript && (
            <div className="w-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 rounded-2xl p-3.5 text-left max-h-24 overflow-y-auto custom-scrollbar animate-scale-in">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-1">
                <Mic size={10} /> You said:
              </p>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                "{userTranscript}"
              </p>
            </div>
          )}

          {modelTranscript && (
            <div className="w-full bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/20 rounded-2xl p-3.5 text-left max-h-32 overflow-y-auto custom-scrollbar animate-scale-in">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-1 flex items-center gap-1">
                <Sparkles size={10} /> Senior CA Response:
              </p>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                {modelTranscript}
              </p>
            </div>
          )}
        </div>

        {/* Quick Voice Suggestions */}
        {!userTranscript && voiceState === 'listening' && (
          <div className="w-full space-y-2 pt-2 border-t border-slate-100 dark:border-white/5">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-left flex items-center gap-1">
              <HelpCircle size={11} /> Try asking:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                "What is my advance tax due date?",
                "Explain Section 80C vs 80CCD deductions",
                "How is LTCG on unlisted shares calculated?",
                "GST reverse charge mechanism rules"
              ].map((promptText, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setUserTranscript(promptText);
                    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                      wsRef.current.send(JSON.stringify({ text: promptText }));
                    } else {
                      handleStandardSubmit();
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-brand-500 hover:text-white dark:hover:bg-brand-500 text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-all text-left"
                >
                  "{promptText}"
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Voice Persona Selector */}
        <div className="w-full border-t border-slate-100 dark:border-white/5 pt-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <Sliders size={13} className="text-slate-400" />
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 focus:ring-1 focus:ring-brand-500 cursor-pointer"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsContinuous(!isContinuous)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
              isContinuous
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-100 dark:bg-white/5 text-slate-400'
            }`}
          >
            <Radio size={11} className={isContinuous ? 'animate-pulse' : ''} />
            Auto Loop: {isContinuous ? 'ON' : 'OFF'}
          </button>
        </div>

      </div>
    </div>
  );
};
