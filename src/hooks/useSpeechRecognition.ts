'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface RecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: RecognitionAlternative;
}

interface RecognitionResultList {
  readonly length: number;
  [index: number]: RecognitionResult;
}

interface RecognitionEvent {
  resultIndex: number;
  results: RecognitionResultList;
}

interface RecognitionErrorEvent {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechWindow extends Window {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
}

const UNSUPPORTED_MESSAGE =
  'Speech recognition is not supported in this browser. Try a recent version of Chrome or Edge with a microphone, or read the phrase aloud on your own.';

export function recognitionErrorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was blocked. Allow microphone access in your browser settings and try again.';
    case 'no-speech':
      return 'No speech was detected. Move closer to the microphone and try again.';
    case 'audio-capture':
      return 'No microphone was found. Check that one is connected and allowed for this site.';
    case 'network':
      return 'Your browser’s speech recognition service could not be reached. It may need an internet connection.';
    case 'language-not-supported':
      return 'Your browser does not support English speech recognition. You can still read the phrase aloud.';
    case 'aborted':
      return 'Listening stopped before anything was heard.';
    default:
      return 'Speech recognition stopped unexpectedly. You can try again or read the phrase aloud.';
  }
}

export interface SpeechRecognitionState {
  supported: boolean;
  listening: boolean;
  transcript: string;
  error: string | null;
  start: () => boolean;
  stop: () => void;
  reset: () => void;
  /** Clears the error message without changing the transcript. */
  clearError: () => void;
}

export function useSpeechRecognition(lang = 'en-US'): SpeechRecognitionState {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef('');
  const listeningRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    if (typeof window !== 'undefined') {
      const win = window as SpeechWindow;
      setSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    }
    return () => {
      mountedRef.current = false;
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore browsers that throw when stopping an inactive session.
    }
    listeningRef.current = false;
    if (mountedRef.current) setListening(false);
  }, []);

  const reset = useCallback(() => {
    finalRef.current = '';
    if (mountedRef.current) {
      setTranscript('');
      setError(null);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const start = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    const win = window as SpeechWindow;
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setError(UNSUPPORTED_MESSAGE);
      return false;
    }
    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore.
    }
    finalRef.current = '';
    setTranscript('');
    setError(null);

    let recognition: SpeechRecognitionLike;
    try {
      recognition = new Ctor();
    } catch {
      setError(UNSUPPORTED_MESSAGE);
      return false;
    }
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      listeningRef.current = true;
      if (mountedRef.current) setListening(true);
    };
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) finalRef.current = `${finalRef.current} ${text}`.replace(/\s+/g, ' ').trim();
        else interim += text;
      }
      if (mountedRef.current) {
        setTranscript(`${finalRef.current} ${interim}`.replace(/\s+/g, ' ').trim());
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'aborted') return;
      if (mountedRef.current) setError(recognitionErrorMessage(event.error));
    };
    recognition.onend = () => {
      listeningRef.current = false;
      if (mountedRef.current) setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      return true;
    } catch {
      setError('Speech recognition could not start. Wait a moment and try again.');
      return false;
    }
  }, [lang]);

  return { supported, listening, transcript, error, start, stop, reset, clearError };
}
