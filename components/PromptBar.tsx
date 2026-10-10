'use client';

import React, { isValidElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  Attachment01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ChartLineData01Icon,
  File02Icon,
  Globe02Icon,
  HelpCircleIcon,
  Mail01Icon,
  Mic01Icon,
  PlusSignIcon,
  SparklesIcon,
  Tick02Icon
} from '@hugeicons/core-free-icons';
import './PromptBar.css';

const ARROW_UP = [12, 4.5, 18.5, 11, 14.25, 11, 14.25, 19.5, 9.75, 19.5, 9.75, 11, 5.5, 11];
const SQUARE = [12, 6, 18, 6, 18, 12, 18, 18, 6, 18, 6, 12, 6, 6];
const EASE_IN_OUT = [0.77, 0, 0.175, 1];
const LINE = 22;
const EDGE = 11;

export interface PromptBarSource {
  key: string;
  name: string;
  description?: string;
  icon?: any;
  attach?: boolean;
}

export interface PromptBarCommand {
  key: string;
  name: string;
  description?: string;
}

export interface PromptBarModel {
  key: string;
  name: string;
  tag?: string;
}

export const DEFAULT_SOURCES: PromptBarSource[] = [
  {
    key: 'files',
    name: 'Photos & files',
    description: 'Upload from this device',
    icon: Attachment01Icon,
    attach: true
  },
  { key: 'web', name: 'Web search', description: 'Live results', icon: Globe02Icon },
  { key: 'sales', name: 'Sales data', description: 'Revenue and churn', icon: ChartLineData01Icon },
  { key: 'docs', name: 'Documents', description: 'Specs, notes, briefs', icon: File02Icon },
  { key: 'mail', name: 'Mail', description: 'Read and draft mail', icon: Mail01Icon },
  { key: 'calendar', name: 'Calendar', description: 'Events and availability', icon: Calendar03Icon }
];

export const DEFAULT_COMMANDS: PromptBarCommand[] = [
  { key: 'summarize', name: '/summarize', description: 'Digest the thread so far' },
  { key: 'compare', name: '/compare', description: 'Two options side by side' },
  { key: 'draft', name: '/draft', description: 'Write a first version' },
  { key: 'explain', name: '/explain', description: 'A plain-language walkthrough' },
  { key: 'tasks', name: '/tasks', description: 'Turn this into a to-do list' }
];

export const DEFAULT_MODELS: PromptBarModel[] = [
  { key: 'nvidia/nemotron-3-super-120b-a12b:free', name: 'Nemotron Super 120B', tag: 'Default Free' },
  { key: 'nvidia/nemotron-3-ultra-550b-a55b:free', name: 'Nemotron Ultra 550B', tag: 'Free' },
  { key: 'google/gemma-4-31b-it:free', name: 'Gemma 4 31B IT', tag: 'Free' },
  { key: 'google/gemma-4-26b-a4b-it:free', name: 'Gemma 4 26B A4B', tag: 'Free' },
  { key: 'nvidia/nemotron-3.5-lightning:free', name: 'Nemotron 3.5 Lightning', tag: 'Free' },
  { key: 'openrouter/free', name: 'OpenRouter Auto Free', tag: 'Free' }
];

export const DEFAULT_EFFORTS = ['Low', 'Medium', 'High', 'Extra', 'Max'];

export const DEFAULT_SUGGESTIONS = [
  "Ask about Budget 2025 & 2026...",
  "Draft a Partnership Deed...",
  "Calculate GST for exports...",
  "NPS vs ELSS comparison...",
  "Review Section 80C & 80D deductions...",
  "Capital gains tax on equity sale..."
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pathAt = (a: number[], b: number[], t: number) => {
  let d = '';
  for (let i = 0; i < a.length; i += 2) {
    d += `${i ? 'L' : 'M'}${mix(a[i], b[i], t).toFixed(2)} ${mix(a[i + 1], b[i + 1], t).toFixed(2)}`;
  }
  return `${d}Z`;
};

const parseToken = (draft: string) => {
  const m = /(^|\s)([@/])([\w-]*)$/.exec(draft);
  if (!m) return null;
  return { kind: (m[2] === '@' ? 'at' : 'slash') as 'at' | 'slash', query: m[3].toLowerCase(), start: m.index + m[1].length };
};

const renderIcon = (icon: any, size = 18) => {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} />;
};

function SendGlyph({ busy, morphDuration, squash, tilt }: { busy: boolean; morphDuration: number; squash: number; tilt: number }) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const dir = useRef(busy ? 1 : -1);
  const t = useMotionValue(busy ? 1 : 0);

  useEffect(() => {
    const target = busy ? 1 : 0;
    dir.current = busy ? 1 : -1;
    if (t.get() === target) return undefined;
    const controls = animate(
      t as any,
      target as any,
      (reduce ? { duration: 0 } : { duration: morphDuration / 1000, ease: EASE_IN_OUT }) as any
    );
    return () => controls.stop();
  }, [busy, morphDuration, reduce, t]);

  useMotionValueEvent(t, 'change', v => {
    pathRef.current?.setAttribute('d', pathAt(ARROW_UP, SQUARE, v));
    const goo = reduce ? 0 : Math.sin(v * Math.PI);
    const sx = 1 - squash * goo;
    if (svgRef.current) {
      svgRef.current.style.transform = goo ? `rotate(${dir.current * tilt * goo}deg) scale(${sx}, ${1 / sx})` : '';
    }
  });

  return (
    <svg
      ref={svgRef}
      className="prompt-bar__glyph"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path ref={pathRef} d={pathAt(ARROW_UP, SQUARE, t.get())} />
    </svg>
  );
}

export interface PromptBarProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  placeholderNode?: React.ReactNode;
  suggestions?: string[];
  leadingControls?: React.ReactNode;
  enableTokenMenu?: boolean;
  sources?: PromptBarSource[];
  commands?: PromptBarCommand[];
  models?: PromptBarModel[];
  defaultModel?: string;
  efforts?: string[];
  defaultEffort?: string;
  onEffortChange?: (effort: string) => void;
  onOpenKeySettings?: () => void;
  busy?: boolean;
  onSend?: (text: string, options: { attachments: string[]; model: any; effort: string }) => void;
  onStop?: () => void;
  onAttach?: () => string | string[] | Promise<string | string[]>;
  onDictate?: () => string | Promise<string>;
  background?: string;
  color?: string;
  menuBackground?: string;
  sparkColor?: string;
  sparkBoost?: number;
  width?: number | string;
  radius?: number;
  maxRows?: number;
  morphDuration?: number;
  squash?: number;
  tilt?: number;
  pressScale?: number;
  className?: string;
}

export default function PromptBar({
  value,
  onChange,
  placeholder = 'Ask anything...',
  placeholderNode,
  suggestions,
  leadingControls,
  enableTokenMenu = false,
  sources = DEFAULT_SOURCES,
  commands = DEFAULT_COMMANDS,
  models = DEFAULT_MODELS,
  defaultModel = '',
  efforts = DEFAULT_EFFORTS,
  defaultEffort = '',
  onEffortChange,
  onOpenKeySettings,
  busy = false,
  onSend,
  onStop,
  onAttach,
  onDictate,
  background = '#27272a',
  color = '#f5f5f5',
  menuBackground = '#323236',
  sparkColor = '#b39dff',
  sparkBoost = 1,
  width = 400,
  radius = 16,
  maxRows = 5,
  morphDuration = 240,
  squash = 0.12,
  tilt = 8,
  pressScale = 0.96,
  className = ''
}: PromptBarProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const baseDraftRef = useRef<string>('');
  const typing = useRef({ energy: 0, strokes: 0 });
  const boost = useRef(sparkBoost);
  boost.current = sparkBoost;
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Draft state (controlled or uncontrolled)
  const [internalDraft, setInternalDraft] = useState('');
  const isControlled = value !== undefined;
  const draft = isControlled ? value : internalDraft;

  const updateDraft = useCallback((nextVal: string) => {
    if (!isControlled) {
      setInternalDraft(nextVal);
    }
    onChange?.(nextVal);
  }, [isControlled, onChange]);

  const [attachments, setAttachments] = useState<string[]>([]);
  const [modelKey, setModelKey] = useState(defaultModel || (models[0]?.key ?? ''));
  const [effort, setEffort] = useState(
    defaultEffort || (efforts.length > 0 ? efforts[Math.floor(efforts.length / 2)] : '')
  );

  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [effortOpen, setEffortOpen] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [dictationError, setDictationError] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    if (!dictationError) return;
    const timer = setTimeout(() => setDictationError(null), 4500);
    return () => clearTimeout(timer);
  }, [dictationError]);

  // Token autocomplete menu state (disabled by default)
  const [tokenMenu, setTokenMenu] = useState<{
    kind: 'at' | 'slash';
    query: string;
    start: number;
    items: any[];
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Suggestions rotation
  const activeSuggestions = suggestions ?? DEFAULT_SUGGESTIONS;
  const [suggestionIdx, setSuggestionIdx] = useState(0);

  useEffect(() => {
    if (!activeSuggestions || activeSuggestions.length <= 1) return;
    const interval = setInterval(() => {
      setSuggestionIdx(prev => (prev + 1) % activeSuggestions.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [activeSuggestions]);

  const isSparkActive = efforts.length > 0 && effort === efforts[efforts.length - 1];

  // Sync defaultModel and defaultEffort changes if props update
  useEffect(() => {
    if (defaultModel) setModelKey(defaultModel);
  }, [defaultModel]);

  useEffect(() => {
    if (defaultEffort) setEffort(defaultEffort);
  }, [defaultEffort]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setPlusOpen(false);
        setModelOpen(false);
        setEffortOpen(false);
        setTokenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Sparks animation canvas
  useEffect(() => {
    if (!isSparkActive || reduce) return;
    const canvas = sparkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = 28;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 1,
      vy: Math.random() * 0.45 + 0.2,
      vx: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.6 + 0.2,
      maxAlpha: Math.random() * 0.7 + 0.3
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Energy decay
      typing.current.energy *= 0.96;
      const curEnergy = typing.current.energy;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.vy * (1 + curEnergy * 3.5);
        p.x += p.vx;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        const effectiveAlpha = Math.min(1, p.alpha * (0.5 + curEnergy * 0.8));
        const effectiveSize = p.size * (1 + curEnergy * 0.5);

        ctx.beginPath();
        ctx.arc(p.x, p.y, effectiveSize, 0, Math.PI * 2);
        ctx.fillStyle = sparkColor;
        ctx.globalAlpha = effectiveAlpha;
        ctx.shadowBlur = 6 * (1 + curEnergy);
        ctx.shadowColor = sparkColor;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [isSparkActive, reduce, sparkColor]);

  // Adjust textarea height up to maxRows
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const minH = LINE + 8;
    const maxH = maxRows * LINE + 8;
    const nextH = Math.min(maxH, Math.max(minH, el.scrollHeight));
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > maxH ? 'auto' : 'hidden';
  }, [draft, maxRows]);

  // Handle typing
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    updateDraft(val);

    // Boost spark energy on keystroke
    typing.current.strokes += 1;
    typing.current.energy = Math.min(1, typing.current.energy + 0.3 * boost.current);

    if (!enableTokenMenu) {
      setTokenMenu(null);
      return;
    }

    const token = parseToken(val);
    if (!token) {
      setTokenMenu(null);
      return;
    }

    if (token.kind === 'at') {
      const filtered = sources.filter(
        s => s.name.toLowerCase().includes(token.query) || s.key.toLowerCase().includes(token.query)
      );
      if (filtered.length > 0) {
        setTokenMenu({ ...token, items: filtered });
        setSelectedIndex(0);
      } else {
        setTokenMenu(null);
      }
    } else if (token.kind === 'slash') {
      const filtered = commands.filter(
        c =>
          c.name.toLowerCase().includes(token.query) ||
          c.key.toLowerCase().includes(token.query) ||
          c.description?.toLowerCase().includes(token.query)
      );
      if (filtered.length > 0) {
        setTokenMenu({ ...token, items: filtered });
        setSelectedIndex(0);
      } else {
        setTokenMenu(null);
      }
    }
  };

  const handleSelectTokenItem = async (item: any) => {
    if (!tokenMenu) return;

    if (tokenMenu.kind === 'at') {
      if (item.attach) {
        await handleAttach();
        const before = draft.slice(0, tokenMenu.start);
        updateDraft(before.trimEnd());
      } else {
        const before = draft.slice(0, tokenMenu.start);
        updateDraft(`${before}@${item.name} `);
      }
    } else {
      const before = draft.slice(0, tokenMenu.start);
      updateDraft(`${before}${item.name} `);
    }

    setTokenMenu(null);
    inputRef.current?.focus();
  };

  const handleAttach = async () => {
    if (!onAttach) {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.onchange = e => {
        const files = Array.from((e.target as HTMLInputElement).files || []);
        if (files.length > 0) {
          setAttachments(prev => [...prev, ...files.map(f => f.name)]);
        }
      };
      input.click();
      return;
    }

    try {
      const res = await onAttach();
      if (Array.isArray(res)) {
        setAttachments(prev => [...prev, ...res]);
      } else if (typeof res === 'string' && res) {
        setAttachments(prev => [...prev, res]);
      }
    } catch (err) {
      console.error('Failed to attach files:', err);
    }
  };

  const handleRemoveAttachment = (idx: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  const stopAllRecording = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      mediaRecorderRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      } catch {}
      mediaStreamRef.current = null;
    }
    setIsDictating(false);
  }, []);

  const startMediaRecorderFallback = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setDictationError("Microphone access is not supported in this browser.");
      setIsDictating(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(t => t.stop());
          mediaStreamRef.current = null;
        }

        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) {
          setIsDictating(false);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
          try {
            const base64Data = (reader.result as string) || '';
            const res = await fetch('/api/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                base64Audio: base64Data,
                mimeType: recorder.mimeType || 'audio/webm'
              })
            });
            const data = await res.json();
            if (data?.text) {
              const base = baseDraftRef.current ? `${baseDraftRef.current.trim()} ` : '';
              updateDraft(`${base}${data.text.trim()}`);
            }
          } catch (e) {
            console.warn('Transcription error:', e);
          } finally {
            setIsDictating(false);
            inputRef.current?.focus();
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start(250);
      setIsDictating(true);
    } catch (err: any) {
      const isDenied =
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError' ||
        err?.message?.includes('Permission denied') ||
        err?.message?.includes('permission');
      if (isDenied) {
        setDictationError('Microphone permission was denied. Please allow mic access in your browser to dictate.');
      } else {
        console.warn('MediaRecorder audio capture unavailable:', err?.message || err);
      }
      setIsDictating(false);
    }
  }, [updateDraft]);

  // Dual-mode in-bar voice dictation: Live Web Speech with Gemini MediaRecorder fallback
  const handleDictate = async () => {
    if (isDictating) {
      stopAllRecording();
      return;
    }

    baseDraftRef.current = draft;

    if (onDictate) {
      try {
        setIsDictating(true);
        const text = await onDictate();
        if (typeof text === 'string' && text) {
          const base = baseDraftRef.current ? `${baseDraftRef.current.trim()} ` : '';
          updateDraft(`${base}${text.trim()}`);
        }
      } catch (err) {
        console.error('Dictate failed:', err);
      } finally {
        setIsDictating(false);
        inputRef.current?.focus();
      }
      return;
    }

    // Direct Web Speech API recognition
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      await startMediaRecorderFallback();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || 'en-IN';

      recognition.onstart = () => {
        setIsDictating(true);
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            final += res[0].transcript + ' ';
          } else {
            interim += res[0].transcript;
          }
        }
        const base = baseDraftRef.current ? `${baseDraftRef.current.trim()} ` : '';
        const combined = `${base}${final}${interim}`.replace(/\s+/g, ' ').trim();
        updateDraft(combined);
      };

      recognition.onerror = async (e: any) => {
        console.warn('SpeechRecognition error:', e.error);
        if (e.error === 'not-allowed') {
          recognitionRef.current = null;
          setDictationError('Microphone permission was denied. Please allow mic access in your browser to dictate.');
          setIsDictating(false);
          return;
        }
        if (
          e.error === 'service-not-allowed' || 
          e.error === 'audio-capture' || 
          e.error === 'network'
        ) {
          recognitionRef.current = null;
          await startMediaRecorderFallback();
        } else if (e.error !== 'no-speech') {
          setIsDictating(false);
        }
      };

      recognition.onend = () => {
        if (!mediaRecorderRef.current) {
          setIsDictating(false);
          inputRef.current?.focus();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.warn('SpeechRecognition start failed, switching to MediaRecorder fallback:', e);
      await startMediaRecorderFallback();
    }
  };

  const handleSendAction = () => {
    if (busy) {
      onStop?.();
      return;
    }

    const trimmed = draft.trim();
    if (!trimmed && attachments.length === 0) return;

    const currentModel = models.find(m => m.key === modelKey) || { key: modelKey, name: modelKey };
    onSend?.(trimmed, {
      attachments: [...attachments],
      model: currentModel,
      effort
    });

    updateDraft('');
    setAttachments([]);
    setTokenMenu(null);
    setPlusOpen(false);
    setModelOpen(false);
    setEffortOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (tokenMenu && tokenMenu.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % tokenMenu.items.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + tokenMenu.items.length) % tokenMenu.items.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        handleSelectTokenItem(tokenMenu.items[selectedIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setTokenMenu(null);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendAction();
    }
  };

  const handleSelectEffort = (step: string) => {
    setEffort(step);
    onEffortChange?.(step);
    setEffortOpen(false);
  };

  const selectedModel = models.find(m => m.key === modelKey) || models[0];
  const canSend = busy || draft.trim().length > 0 || attachments.length > 0;

  return (
    <div
      ref={rootRef}
      className={`prompt-bar ${isSparkActive ? 'prompt-bar--spark-active' : ''} ${className}`}
      style={
        {
          '--pb-bg': background,
          '--pb-color': color,
          '--pb-menu-bg': menuBackground,
          '--pb-spark': sparkColor,
          '--pb-radius': `${radius}px`,
          maxWidth: typeof width === 'number' ? `${width}px` : width
        } as React.CSSProperties
      }
    >
      <div className="prompt-bar__inner">
        {/* Sparks background canvas */}
        {isSparkActive && !reduce && <canvas ref={sparkCanvasRef} className="prompt-bar__canvas" />}

        {/* Attachments Chips */}
        {attachments.length > 0 && (
          <div className="prompt-bar__attachments">
            {attachments.map((name, i) => (
              <div key={i} className="prompt-bar__chip">
                <HugeiconsIcon icon={Attachment01Icon} size={13} strokeWidth={2} />
                <span className="prompt-bar__chip-name">{name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveAttachment(i)}
                  className="prompt-bar__chip-remove"
                  aria-label="Remove attachment"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={11} strokeWidth={2.5} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Body */}
        <div className="prompt-bar__body">
          {/* Plus Button */}
          {sources.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (sources.length === 1 && sources[0].attach) {
                  handleAttach();
                  return;
                }
                setPlusOpen(prev => !prev);
                setModelOpen(false);
                setEffortOpen(false);
                setTokenMenu(null);
              }}
              className={`prompt-bar__plus ${plusOpen ? 'prompt-bar__plus--open' : ''}`}
              title={sources.length === 1 && sources[0].attach ? "Upload files" : "Add sources & files"}
              aria-label={sources.length === 1 && sources[0].attach ? "Upload files" : "Add sources & files"}
            >
              <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2.2} />
            </button>
          )}

          {/* Text Area with Dynamic Suggestions Placeholder */}
          <div className="prompt-bar__input-wrapper">
            {!draft && (
              <div 
                className="prompt-bar__placeholder"
                onClick={() => inputRef.current?.focus()}
              >
                {dictationError ? (
                  <span className="prompt-bar__suggestion-text text-amber-500 font-medium">
                    {dictationError}
                  </span>
                ) : isDictating ? (
                  <span className="prompt-bar__suggestion-text text-blue-500 font-semibold animate-pulse">
                    Listening... speak clearly now
                  </span>
                ) : placeholderNode ? (
                  placeholderNode
                ) : activeSuggestions && activeSuggestions.length > 0 ? (
                  <span key={suggestionIdx} className="prompt-bar__suggestion-text">
                    {activeSuggestions[suggestionIdx]}
                  </span>
                ) : (
                  <span className="prompt-bar__placeholder-text">{placeholder}</span>
                )}
              </div>
            )}
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="prompt-bar__textarea"
              aria-label="Prompt input"
            />
          </div>
        </div>

        {/* Controls Footer */}
        <div className="prompt-bar__controls">
          <div className="prompt-bar__leading">
            {leadingControls}
            {(models.length > 0 || efforts.length > 0) && (
              <div className="prompt-bar__pills">
                {/* Model Picker Pill */}
                {models.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setModelOpen(prev => !prev);
                      setPlusOpen(false);
                      setEffortOpen(false);
                      setTokenMenu(null);
                    }}
                    className={`prompt-bar__pill ${modelOpen ? 'prompt-bar__pill--open' : ''}`}
                  >
                    <span>{selectedModel?.name ?? modelKey}</span>
                    {selectedModel?.tag && <span className="prompt-bar__pill-tag">{selectedModel.tag}</span>}
                    <HugeiconsIcon icon={ArrowDown01Icon} size={12} strokeWidth={2} />
                  </button>
                )}

                {/* Effort Slider Pill */}
                {efforts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEffortOpen(prev => !prev);
                      setPlusOpen(false);
                      setModelOpen(false);
                      setTokenMenu(null);
                    }}
                    className={`prompt-bar__pill ${isSparkActive ? 'prompt-bar__pill--spark' : ''} ${
                      effortOpen ? 'prompt-bar__pill--open' : ''
                    }`}
                  >
                    <HugeiconsIcon icon={SparklesIcon} size={13} strokeWidth={2} />
                    <span>{effort}</span>
                    <HugeiconsIcon icon={ArrowDown01Icon} size={12} strokeWidth={2} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="prompt-bar__actions">
            {/* Dictate / Mic - normal in-bar voice dictation */}
            <button
              type="button"
              onClick={handleDictate}
              className={`prompt-bar__mic ${isDictating ? 'prompt-bar__mic--active' : ''}`}
              title={isDictating ? 'Listening... click to stop' : 'Voice Dictate'}
              aria-label={isDictating ? 'Listening... click to stop' : 'Voice Dictate'}
            >
              <HugeiconsIcon icon={Mic01Icon} size={18} strokeWidth={1.8} />
            </button>

            {/* Send / Stop Tile */}
            <button
              type="button"
              disabled={!canSend}
              onClick={handleSendAction}
              onMouseDown={() => setIsPressed(true)}
              onMouseUp={() => setIsPressed(false)}
              onMouseLeave={() => setIsPressed(false)}
              style={{
                transform: isPressed ? `scale(${pressScale})` : undefined
              }}
              className={`prompt-bar__send ${busy ? 'prompt-bar__send--busy' : ''}`}
              title={busy ? 'Stop generating' : 'Send prompt'}
              aria-label={busy ? 'Stop generating' : 'Send prompt'}
            >
              <SendGlyph busy={busy} morphDuration={morphDuration} squash={squash} tilt={tilt} />
            </button>
          </div>
        </div>

        {/* Plus / Sources Popover (only if multiple sources) */}
        {plusOpen && sources.length > 1 && (
          <div ref={menuRef} className="prompt-bar__popover prompt-bar__popover--sources">
            {sources.map(source => (
              <button
                key={source.key}
                type="button"
                className="prompt-bar__item"
                onClick={() => {
                  if (source.attach) {
                    handleAttach();
                  } else {
                    updateDraft(draft ? `${draft} ${source.name}` : source.name);
                    inputRef.current?.focus();
                  }
                  setPlusOpen(false);
                }}
              >
                <div className="prompt-bar__item-icon">{renderIcon(source.icon)}</div>
                <div className="prompt-bar__item-content">
                  <div className="prompt-bar__item-name">{source.name}</div>
                  {source.description && <div className="prompt-bar__item-desc">{source.description}</div>}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Models Popover */}
        {modelOpen && (
          <div className="prompt-bar__popover prompt-bar__popover--models">
            {models.map(m => (
              <button
                key={m.key}
                type="button"
                className={`prompt-bar__item ${m.key === modelKey ? 'prompt-bar__item--selected' : ''}`}
                onClick={() => {
                  setModelKey(m.key);
                  setModelOpen(false);
                  inputRef.current?.focus();
                }}
              >
                <div className="prompt-bar__item-content">
                  <div className="prompt-bar__item-name">
                    <span>{m.name}</span>
                    {m.key === modelKey && <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2.5} />}
                  </div>
                  {m.tag && <span className="prompt-bar__item-tag">{m.tag}</span>}
                </div>
              </button>
            ))}
            {onOpenKeySettings && (
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', marginTop: '4px', paddingTop: '4px' }}>
                <button
                  type="button"
                  className="prompt-bar__item"
                  style={{ color: '#f59e0b', fontWeight: 600 }}
                  onClick={() => {
                    setModelOpen(false);
                    onOpenKeySettings();
                  }}
                >
                  <div className="prompt-bar__item-content">
                    <div className="prompt-bar__item-name">
                      <span>🔑 OpenRouter Key & Setup...</span>
                    </div>
                    <span className="prompt-bar__item-desc">Configure free key or Vercel env</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Effort Popover */}
        {effortOpen && (
          <div className="prompt-bar__popover prompt-bar__popover--efforts">
            <div className="prompt-bar__effort-steps">
              {efforts.map((step, idx) => {
                const isStepActive = step === effort;
                const isStepSpark = idx === efforts.length - 1;
                return (
                  <button
                    key={step}
                    type="button"
                    className={`prompt-bar__effort-step ${
                      isStepActive ? 'prompt-bar__effort-step--active' : ''
                    } ${isStepSpark ? 'prompt-bar__effort-step--spark' : ''}`}
                    onClick={() => handleSelectEffort(step)}
                  >
                    <span>{step}</span>
                    {isStepActive && <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Token Autocomplete Popover (if enabled) */}
        {enableTokenMenu && tokenMenu && tokenMenu.items.length > 0 && (
          <div className="prompt-bar__popover prompt-bar__popover--token">
            {tokenMenu.items.map((item, idx) => (
              <button
                key={item.key || item.name}
                type="button"
                className={`prompt-bar__item ${idx === selectedIndex ? 'prompt-bar__item--active' : ''}`}
                onClick={() => handleSelectTokenItem(item)}
              >
                {item.icon && <div className="prompt-bar__item-icon">{renderIcon(item.icon)}</div>}
                <div className="prompt-bar__item-content">
                  <div className="prompt-bar__item-name">{item.name}</div>
                  {item.description && <div className="prompt-bar__item-desc">{item.description}</div>}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
