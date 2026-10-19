import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Square, X, Zap, ArrowUp, Sparkles, Radio } from 'lucide-react';
import { UserProfile } from '../types';
import { sanitizeTextForSpeech } from './TextToSpeechButton';

interface Props {
  isActive: boolean;
  onClose: () => void;
  onSendQuery: (queryText: string) => Promise<string | undefined>;
  profile?: UserProfile;
}

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'processing';

export const InlineVoiceAssistant: React.FC<Props> = ({
  isActive,
  onClose,
  onSendQuery,
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isLiveS2S, setIsLiveS2S] = useState<boolean>(true);
  const [transcript, setTranscript] = useState<string>('');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // References
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const speechRecRef = useRef<any>(null);

  // PCM conversions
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
      console.warn("Audio Playback Error:", e);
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
    if (speechRecRef.current) {
      try { speechRecRef.current.stop(); } catch (e) {}
      speechRecRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState('idle');
  };

  // Connect Live Voice WebSocket
  const initLiveS2S = async () => {
    cleanupAll();
    setVoiceState('connecting');
    setTranscript('');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/live-voice`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        setVoiceState('listening');

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition && !speechRecRef.current) {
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
              if (currentText.trim()) {
                setTranscript(currentText);
              }
            };
            recognition.start();
            speechRecRef.current = recognition;
          } catch (e) {}
        }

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
            if (isMuted) return;

            const inputData = e.inputBuffer.getChannelData(0);
            let sum = 0;
            for (let i = 0; i < inputData.length; i++) {
              sum += Math.abs(inputData[i]);
            }
            const avg = sum / inputData.length;
            setAudioLevel(Math.min(100, Math.round(avg * 400)));

            const pcm16 = floatTo16BitPCM(inputData);
            const base64Audio = int16ToBase64(pcm16);

            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({ audio: base64Audio }));
            }
          };

        } catch (err) {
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
          } else if (msg.type === 'model_transcript') {
            setTranscript(prev => (prev ? prev + ' ' : '') + msg.text);
            if (msg.text) {
              speakResponse(msg.text);
            }
          } else if (msg.type === 'user_transcript') {
            setTranscript(msg.text);
          } else if (msg.type === 'error') {
            fallbackToStandardVoice();
          }
        } catch (e) {}
      };

      ws.onerror = () => fallbackToStandardVoice();

    } catch (e) {
      fallbackToStandardVoice();
    }
  };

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
          setTranscript(currentText);
        };

        recognition.start();
        speechRecRef.current = recognition;
      } catch (e) {}
    }
  };

  const handleSendTranscript = async () => {
    if (!transcript.trim()) return;
    const textToSend = transcript.trim();
    setTranscript('');
    setVoiceState('processing');

    try {
      const response = await onSendQuery(textToSend);
      if (response) {
        speakResponse(response);
      } else {
        setVoiceState('listening');
      }
    } catch (e) {
      setVoiceState('listening');
    }
  };

  const speakResponse = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const clean = sanitizeTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'en-IN';
    utterance.onstart = () => setVoiceState('speaking');
    utterance.onend = () => setVoiceState('listening');
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (isActive) {
      initLiveS2S();
    } else {
      cleanupAll();
    }
    return () => cleanupAll();
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="w-full flex items-center justify-between gap-3 px-3 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-[24px] shadow-xl transition-all duration-300 animate-scale-in">
      
      {/* Left: Glowing Voice Pulse + Waveforms */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setIsMuted(!isMuted)}
          title={isMuted ? "Unmute Mic" : "Mute Mic"}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            isMuted 
              ? 'bg-rose-500/20 text-rose-400 dark:bg-rose-100 dark:text-rose-600' 
              : 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
          }`}
        >
          {isMuted ? <MicOff size={18} /> : <Mic size={18} className="animate-pulse" />}
        </button>

        {/* Dynamic Waveform Bars */}
        <div className="flex items-center gap-1 h-6">
          {[0.5, 0.9, 0.4, 1.0, 0.7, 0.3].map((factor, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-75 ${
                voiceState === 'speaking'
                  ? 'bg-indigo-400 dark:bg-indigo-600'
                  : 'bg-brand-400 dark:bg-brand-600'
              }`}
              style={{
                height: isMuted ? '4px' : `${Math.max(4, Math.min(22, (audioLevel * factor) + Math.random() * 4))}px`
              }}
            />
          ))}
        </div>
      </div>

      {/* Middle: Live Transcript / Status */}
      <div className="flex-1 min-w-0 px-2 text-left">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-600 flex items-center gap-1">
            {isLiveS2S ? <Zap size={10} className="text-amber-400 fill-amber-400" /> : <Radio size={10} />}
            {voiceState === 'speaking' ? 'CA Assistant Replying' : voiceState === 'processing' ? 'Thinking...' : 'Listening Live'}
          </span>
        </div>

        <p className="text-xs font-semibold truncate text-slate-100 dark:text-slate-800">
          {transcript ? `"${transcript}"` : (isMuted ? 'Microphone muted. Tap to speak.' : 'Ask statutory question verbally...')}
        </p>
      </div>

      {/* Right: Actions (Send & Close) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleSendTranscript}
          disabled={!transcript.trim()}
          title="Send query"
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
            transcript.trim()
              ? 'bg-brand-500 text-white shadow-md hover:scale-105 active:scale-95'
              : 'bg-slate-800 text-slate-500 dark:bg-slate-200 dark:text-slate-400 cursor-not-allowed'
          }`}
        >
          <ArrowUp size={18} />
        </button>

        <button
          onClick={onClose}
          title="Exit Voice Mode"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white dark:hover:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

    </div>
  );
};
