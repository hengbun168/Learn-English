'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useAcademy } from './AcademyProvider';

export interface SpeakOptions {
  lang?: string;
  id?: string;
  onEnd?: () => void;
}

interface SpeechContextValue {
  supported: boolean;
  voices: SpeechSynthesisVoice[];
  englishVoices: SpeechSynthesisVoice[];
  speaking: boolean;
  activeId: string | null;
  rate: number;
  speak: (text: string, options?: SpeakOptions) => boolean;
  cancel: () => void;
}

const SpeechContext = createContext<SpeechContextValue | null>(null);

/** Split long text into sentence-sized chunks for more reliable browser speech. */
export function splitForSpeech(text: string, maxLength = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?។៕]+[.!?។៕]*/g) ?? [clean];
  const chunks: string[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer.trim()) chunks.push(buffer.trim());
    buffer = '';
  };
  for (const sentence of sentences) {
    const piece = sentence.trim();
    if (!piece) continue;
    if (piece.length > maxLength) {
      flush();
      const words = piece.split(' ');
      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (candidate.length > maxLength && line) {
          chunks.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) chunks.push(line);
      continue;
    }
    const candidate = buffer ? `${buffer} ${piece}` : piece;
    if (candidate.length > maxLength) {
      flush();
      buffer = piece;
    } else {
      buffer = candidate;
    }
  }
  flush();
  return chunks;
}

export function SpeechProvider({ children }: { children: ReactNode }) {
  const { data } = useAcademy();
  const { speechRate, voiceURI } = data.settings;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const runToken = useRef(0);
  const activeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setSupported(false);
      return;
    }
    setSupported(true);
    const synth = window.speechSynthesis;
    const refresh = () => {
      const list = synth.getVoices();
      setVoices(list);
    };
    refresh();
    synth.addEventListener?.('voiceschanged', refresh);
    // Some browsers populate voices asynchronously without firing the event.
    const retries = [250, 800, 1800].map((delay) => window.setTimeout(refresh, delay));
    return () => {
      synth.removeEventListener?.('voiceschanged', refresh);
      retries.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const cancel = useCallback(() => {
    runToken.current += 1;
    activeIdRef.current = null;
    setSpeaking(false);
    setActiveId(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browsers that throw on cancel.
      }
    }
  }, []);

  useEffect(() => cancel, [cancel]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}): boolean => {
      const chunks = splitForSpeech(text);
      if (chunks.length === 0) return false;
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        return false;
      }
      const synth = window.speechSynthesis;
      const token = runToken.current + 1;
      runToken.current = token;
      activeIdRef.current = options.id ?? 'speech';
      setSpeaking(true);
      setActiveId(activeIdRef.current);
      try {
        synth.cancel();
      } catch {
        // Ignore.
      }

      const lang = options.lang ?? 'en-US';
      const isKhmer = lang.toLowerCase().startsWith('km');
      const available = synth.getVoices();
      const preferred = isKhmer
        ? available.find((v) => v.lang.toLowerCase().startsWith('km'))
        : available.find((v) => v.voiceURI === voiceURI) ??
          available.find((v) => v.lang === lang && v.default) ??
          available.find((v) => v.lang === lang) ??
          available.find((v) => v.lang.toLowerCase().startsWith('en'));
      const rate = Math.min(1.6, Math.max(0.5, speechRate || 0.95));

      let index = 0;
      let completed = false;
      const finish = () => {
        if (runToken.current !== token) return;
        runToken.current += 1;
        activeIdRef.current = null;
        setSpeaking(false);
        setActiveId(null);
        if (!completed) {
          completed = true;
          options.onEnd?.();
        }
      };
      const speakNext = () => {
        if (runToken.current !== token) return;
        if (index >= chunks.length) {
          finish();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        index += 1;
        utterance.lang = preferred?.lang ?? lang;
        if (preferred) utterance.voice = preferred;
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.onend = () => speakNext();
        utterance.onerror = (event) => {
          if (runToken.current !== token) return;
          const reason = (event as SpeechSynthesisErrorEvent).error;
          if (reason === 'interrupted' || reason === 'canceled') return;
          finish();
        };
        try {
          synth.speak(utterance);
        } catch {
          finish();
        }
      };
      // Cancel can be asynchronous in some browsers; start on the next tick.
      window.setTimeout(speakNext, 30);
      return true;
    },
    [speechRate, voiceURI],
  );

  const englishVoices = useMemo(
    () => voices.filter((voice) => voice.lang.toLowerCase().startsWith('en')),
    [voices],
  );

  const value = useMemo<SpeechContextValue>(
    () => ({
      supported,
      voices,
      englishVoices,
      speaking,
      activeId,
      rate: speechRate,
      speak,
      cancel,
    }),
    [supported, voices, englishVoices, speaking, activeId, speechRate, speak, cancel],
  );

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export function useSpeech(): SpeechContextValue {
  const ctx = useContext(SpeechContext);
  if (!ctx) throw new Error('useSpeech must be used inside SpeechProvider');
  return ctx;
}
