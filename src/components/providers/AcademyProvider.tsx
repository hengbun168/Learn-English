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
import { usePathname } from 'next/navigation';
import type { ActivityState, AppData, ThemePreference, Updater } from '@/types';
import { createDefaultData, loadAppData, resetLearningData, saveAppData } from '@/lib/storage';
import { getDateKey } from '@/lib/utils';
import { setSoundEnabled } from '@/lib/sound';
import { useToast } from './ToastProvider';

interface AcademyContextValue {
  data: AppData;
  /** False until saved data has been read from LocalStorage on the client. */
  hydrated: boolean;
  storageError: string | null;
  updateData: (updater: Updater<AppData>) => void;
  replaceData: (next: AppData) => void;
  resetData: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

const LEARNING_PREFIXES = [
  '/learn',
  '/lessons',
  '/translator',
  '/vocabulary',
  '/flashcards',
  '/grammar',
  '/speaking',
  '/listening',
  '/reading',
  '/writing',
  '/quizzes',
];

/** Routes where time spent counts towards study minutes. */
export function isLearningPath(pathname: string): boolean {
  return LEARNING_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

const IDLE_LIMIT_MS = 3 * 60 * 1000;
const ACTIVITY_TICK_MS = 10 * 1000;

function addStudySeconds(activity: ActivityState, seconds: number, date: Date): ActivityState {
  const amount = Math.max(0, Math.round(seconds));
  if (amount <= 0) return activity;
  const key = getDateKey(date);
  return { dailySeconds: { ...activity.dailySeconds, [key]: (activity.dailySeconds[key] ?? 0) + amount } };
}

function resolveTheme(theme: ThemePreference): 'light' | 'dark' {
  if (theme !== 'system') return theme;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function applyTheme(theme: ThemePreference): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolveTheme(theme) === 'dark');
  document.documentElement.style.colorScheme = resolveTheme(theme);
}

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => createDefaultData());
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const storageErrorRef = useRef<string | null>(null);
  const { error: toastError } = useToast();
  const pathname = usePathname() || '/';

  // Load once on the client.
  useEffect(() => {
    const loaded = loadAppData();
    setData(loaded.data);
    setHydrated(true);
    if (loaded.error) {
      storageErrorRef.current = loaded.error;
      setStorageError(loaded.error);
      toastError(loaded.error);
    }
  }, [toastError]);

  // Persist after hydration.
  useEffect(() => {
    if (!hydrated) return;
    const result = saveAppData(data);
    if (!result.ok) {
      const message = result.error ?? 'Could not save your progress in this browser.';
      setStorageError(message);
      if (storageErrorRef.current !== message) {
        storageErrorRef.current = message;
        toastError(message);
      }
    } else if (storageErrorRef.current) {
      storageErrorRef.current = null;
      setStorageError(null);
    }
  }, [data, hydrated, toastError]);

  // Apply theme and react to system theme changes.
  useEffect(() => {
    applyTheme(data.settings.theme);
    if (data.settings.theme !== 'system' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [data.settings.theme]);

  useEffect(() => {
    setSoundEnabled(data.settings.notifications.soundEffects);
  }, [data.settings.notifications.soundEffects]);

  const updateData = useCallback((updater: Updater<AppData>) => {
    setData((current) => updater(current));
  }, []);

  const replaceData = useCallback((next: AppData) => {
    setData(next);
  }, []);

  const resetData = useCallback(() => {
    setData((current) => resetLearningData(current));
  }, []);

  // Count active study time only on learning routes while the tab is visible and the learner is active.
  useEffect(() => {
    if (!hydrated || !isLearningPath(pathname)) return;
    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'];
    events.forEach((name) => window.addEventListener(name, markActive, { passive: true }));
    const onVisibility = () => {
      if (document.visibilityState === 'visible') lastActivity = Date.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastActivity > IDLE_LIMIT_MS) return;
      lastActivity = now;
      updateData((current) => ({
        ...current,
        activity: addStudySeconds(current.activity, ACTIVITY_TICK_MS / 1000, new Date(now)),
      }));
    }, ACTIVITY_TICK_MS);

    return () => {
      window.clearInterval(timer);
      events.forEach((name) => window.removeEventListener(name, markActive));
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hydrated, pathname, updateData]);

  const value = useMemo<AcademyContextValue>(
    () => ({ data, hydrated, storageError, updateData, replaceData, resetData }),
    [data, hydrated, storageError, updateData, replaceData, resetData],
  );

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>;
}

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used inside AcademyProvider');
  return ctx;
}
