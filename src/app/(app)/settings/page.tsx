'use client';

import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Languages,
  Monitor,
  Moon,
  Palette,
  Settings as SettingsIcon,
  Sun,
  Target,
  User,
  Volume2,
} from 'lucide-react';
import type { AppLanguage, AppSettings, ThemePreference } from '@/types';
import { MINUTES_GOAL_OPTIONS, VOCAB_GOAL_OPTIONS } from '@/lib/storage';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { PageHeader, Notice } from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/LoadingState';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { BackupPanel } from '@/components/settings/BackupPanel';
import { SettingsSection, ToggleRow, inputClass, selectClass } from '@/components/settings/SettingsShared';
import { cn } from '@/lib/utils';

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; description: string; Icon: typeof Sun }> = [
  { value: 'light', label: 'Light', description: 'Bright white and blue (default)', Icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Low-light navy surfaces', Icon: Moon },
  { value: 'system', label: 'System', description: 'Follow your device setting', Icon: Monitor },
];

const LANGUAGE_OPTIONS: Array<{ value: AppLanguage; label: string; hint: string }> = [
  { value: 'en', label: 'English', hint: 'Navigation and controls in English' },
  { value: 'km', label: 'ភាសាខ្មែរ', hint: 'Navigation labels in Khmer; lessons stay bilingual' },
];

export default function SettingsPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { supported, englishVoices } = useSpeech();
  const { success } = useToast();
  const [testText, setTestText] = useState('Hello! Welcome to Fonzy English Academy.');
  const settings = data.settings;

  if (!hydrated) return <LoadingState label="Loading your settings…" />;

  const updateSettings = (patch: Partial<AppSettings>) => {
    updateData((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  };

  const updateNotification = (key: keyof AppSettings['notifications'], value: boolean) => {
    updateData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        notifications: { ...current.settings.notifications, [key]: value },
      },
    }));
  };

  const selectedVoiceAvailable = englishVoices.some((voice) => voice.voiceURI === settings.voiceURI);
  const voiceValue = selectedVoiceAvailable ? settings.voiceURI : '';
  const rate = Math.min(1.4, Math.max(0.6, settings.speechRate || 0.95));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        description="Personalise your academy, adjust speech and daily goals, and manage the data stored in this browser. Changes save automatically on this device."
      />

      <div className="space-y-6">
        <SettingsSection
          icon={<User className="h-5 w-5" aria-hidden="true" />}
          title="Profile & goals"
          description="Your name and daily targets. They stay in this browser and are never sent anywhere."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="display-name" className="mb-1.5 block text-sm font-semibold text-ink">
                Display name <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="display-name"
                type="text"
                value={settings.displayName}
                maxLength={40}
                onChange={(event) => updateSettings({ displayName: event.target.value })}
                placeholder="e.g. Sokha"
                autoComplete="name"
                className={inputClass}
              />
              <p className="mt-1.5 text-xs leading-5 text-muted">Used in the dashboard greeting and on certificates you earn.</p>
            </div>
            <div>
              <label htmlFor="interface-language" className="mb-1.5 block text-sm font-semibold text-ink">
                Interface language
              </label>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Interface language">
                {LANGUAGE_OPTIONS.map((option) => {
                  const active = settings.language === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (!active) {
                          updateSettings({ language: option.value });
                          success(option.value === 'km' ? 'Navigation labels switched to Khmer.' : 'Interface switched to English.');
                        }
                      }}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                        option.value === 'km' && 'font-khmer',
                        active
                          ? 'border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-100'
                          : 'border-line bg-card text-muted hover:bg-soft hover:text-ink',
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted">Lessons and explanations remain bilingual either way.</p>
            </div>
            <div>
              <label htmlFor="daily-minutes" className="mb-1.5 block text-sm font-semibold text-ink">
                Daily study goal
              </label>
              <div className="relative">
                <select
                  id="daily-minutes"
                  value={settings.dailyGoalMinutes}
                  onChange={(event) => updateSettings({ dailyGoalMinutes: Number(event.target.value) })}
                  className={selectClass}
                >
                  {MINUTES_GOAL_OPTIONS.map((minutes) => (
                    <option key={minutes} value={minutes}>{minutes} minutes per day</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted">Active time on learning pages counts towards this goal.</p>
            </div>
            <div>
              <label htmlFor="daily-vocab" className="mb-1.5 block text-sm font-semibold text-ink">
                Daily vocabulary goal
              </label>
              <div className="relative">
                <select
                  id="daily-vocab"
                  value={settings.dailyVocabGoal}
                  onChange={(event) => updateSettings({ dailyVocabGoal: Number(event.target.value) })}
                  className={selectClass}
                >
                  {VOCAB_GOAL_OPTIONS.map((count) => (
                    <option key={count} value={count}>{count} words reviewed per day</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted">Counts distinct words you review with flashcards each day.</p>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<Palette className="h-5 w-5" aria-hidden="true" />}
          title="Appearance"
          description="Choose how the academy looks. Light is the default; your choice is remembered on this device."
        >
          <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Theme">
            {THEME_OPTIONS.map(({ value, label, description, Icon }) => {
              const active = settings.theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateSettings({ theme: value })}
                  className={cn(
                    'flex items-start gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active
                      ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500 dark:bg-brand-950'
                      : 'border-line bg-card hover:border-brand-300 hover:bg-soft',
                  )}
                >
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', active ? 'bg-brand-600 text-white' : 'bg-soft text-muted')}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-ink">{label}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted">{description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<Volume2 className="h-5 w-5" aria-hidden="true" />}
          title="Speech & audio"
          description="Listening exercises use your browser’s built-in text-to-speech voices. No audio is downloaded and no pronunciation score is calculated."
        >
          {!supported ? (
            <Notice tone="warn">
              Speech audio is not available in this browser. Lessons, listening transcripts and speaking practice still work, and you can read texts aloud yourself. Voice settings below are saved for when audio is available.
            </Notice>
          ) : englishVoices.length === 0 ? (
            <Notice tone="warn">
              Your browser supports speech, but it reported no voices yet. Voices can appear after a moment or depend on your operating system. “Automatic” will use whatever voice the browser selects.
            </Notice>
          ) : (
            <p className="text-xs leading-5 text-muted">
              {englishVoices.length} English {englishVoices.length === 1 ? 'voice is' : 'voices are'} available from your browser and operating system.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="speech-voice" className="mb-1.5 block text-sm font-semibold text-ink">
                Preferred English voice
              </label>
              <div className="relative">
                <select
                  id="speech-voice"
                  value={voiceValue}
                  disabled={!supported || englishVoices.length === 0}
                  onChange={(event) => updateSettings({ voiceURI: event.target.value })}
                  className={cn(selectClass, 'disabled:cursor-not-allowed disabled:opacity-60')}
                >
                  <option value="">Automatic (browser choice)</option>
                  {englishVoices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang}){voice.default ? ' · default' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              </div>
              {settings.voiceURI && !selectedVoiceAvailable && (
                <p className="mt-1.5 text-xs leading-5 text-amber-700 dark:text-amber-300">
                  Your saved voice is not available in this browser, so automatic selection is used.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="speech-rate" className="mb-1.5 flex items-center justify-between text-sm font-semibold text-ink">
                <span>Speech speed</span>
                <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-bold text-brand-700 dark:text-brand-300">{rate.toFixed(2)}×</span>
              </label>
              <input
                id="speech-rate"
                type="range"
                min={0.6}
                max={1.4}
                step={0.05}
                value={rate}
                onChange={(event) => updateSettings({ speechRate: Number(event.target.value) })}
                className="mt-3 w-full"
              />
              <div className="mt-1 flex justify-between text-[11px] text-muted">
                <span>Slower</span>
                <span>Normal</span>
                <span>Faster</span>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-soft/40 p-4">
            <label htmlFor="voice-test" className="mb-1.5 block text-sm font-semibold text-ink">
              Test the voice
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="voice-test"
                type="text"
                value={testText}
                maxLength={160}
                onChange={(event) => setTestText(event.target.value)}
                className={inputClass}
                placeholder="Type a sentence to hear it read aloud"
              />
              <SpeakButton text={testText.trim()} label="Play test" variant="primary" size="md" className="sm:w-auto" />
            </div>
            <p className="mt-2 text-xs leading-5 text-muted">
              Listen for your chosen voice and speed. If nothing plays, try the Automatic voice or check your device volume.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={<Bell className="h-5 w-5" aria-hidden="true" />}
          title="Notifications & feedback"
          description="In-app reminders and optional interface sounds. Nothing is sent as a push notification or email."
        >
          <div className="space-y-3">
            <ToggleRow
              label="Daily goal reminder"
              description="Show a reminder banner inside the app on days when you have not yet reached your study-minute goal."
              checked={settings.notifications.dailyReminder}
              onChange={(value) => updateNotification('dailyReminder', value)}
            />
            <ToggleRow
              label="Sound effects"
              description="Play short, quiet beeps for correct/wrong answers and completed activities. These are interface sounds, not speech."
              checked={settings.notifications.soundEffects}
              onChange={(value) => updateNotification('soundEffects', value)}
            />
            <ToggleRow
              label="Result toasts"
              description="Show pop-up summaries after saving activities, quizzes and backups."
              checked={settings.notifications.resultToasts}
              onChange={(value) => {
                updateNotification('resultToasts', value);
                if (value) success('Result toasts are on.');
              }}
            />
          </div>
        </SettingsSection>

        <BackupPanel />

        <SettingsSection
          icon={<Target className="h-5 w-5" aria-hidden="true" />}
          title="About this academy"
          description="A free, self-contained English learning platform for Khmer speakers."
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-soft px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Translator</dt>
              <dd className="mt-1 leading-6 text-ink">Offline dictionary + phrase book. Not AI, and it flags unknown words honestly.</dd>
            </div>
            <div className="rounded-xl bg-soft px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Writing feedback</dt>
              <dd className="mt-1 leading-6 text-ink">Rule-based checks only — not professional proofreading.</dd>
            </div>
            <div className="rounded-xl bg-soft px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Certificates</dt>
              <dd className="mt-1 leading-6 text-ink">Issued locally on a real quiz pass (70%+). Not accredited or verified by any institution.</dd>
            </div>
            <div className="rounded-xl bg-soft px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Accounts & cloud</dt>
              <dd className="mt-1 leading-6 text-ink">None. There is no login, backend, database or paid API — all data stays in your browser.</dd>
            </div>
          </dl>
          <p className="flex items-center gap-2 text-xs leading-5 text-muted">
            <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
            FONZY ENGLISH ACADEMY — Learn English From Zero. Build Your Future.
          </p>
        </SettingsSection>
      </div>
    </div>
  );
}
