'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LevelId } from '@/types';
import { SPEAKING_PHRASES } from '@/data/speaking';
import { LEVELS, getLevel } from '@/data/curriculum';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { Badge, Card, LoadingState, Notice, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { cn } from '@/lib/utils';

export default function SpeakingPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { supported: ttsSupported, englishVoices, cancel: cancelTts } = useSpeech();
  const { success, info } = useToast();
  const recognition = useSpeechRecognition('en-US');

  const [levelFilter, setLevelFilter] = useState<'all' | LevelId>('all');
  const [selectedId, setSelectedId] = useState<string>(SPEAKING_PHRASES[0]?.id ?? '');
  const [slowActiveId, setSlowActiveId] = useState<string | null>(null);

  const filtered = SPEAKING_PHRASES.filter(
    (phrase) => levelFilter === 'all' || phrase.level === levelFilter,
  );
  const activePhrase =
    filtered.find((phrase) => phrase.id === selectedId) ?? filtered[0] ?? null;

  const speakSlow = (text: string, id: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      info('Slow playback is not supported in this browser.');
      return;
    }
    if (slowActiveId === id) {
      window.speechSynthesis.cancel();
      setSlowActiveId(null);
      return;
    }
    cancelTts();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.65;
    const voice =
      englishVoices.find((v) => v.voiceURI === data.settings.voiceURI) ??
      englishVoices.find((v) => v.lang === 'en-US') ??
      englishVoices[0];
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSlowActiveId(null);
    utterance.onerror = () => setSlowActiveId(null);
    setSlowActiveId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleMarkPracticed = (phraseId: string) => {
    updateData((current) => {
      const existing = current.progress.speakingPracticed[phraseId];
      return {
        ...current,
        progress: {
          ...current.progress,
          speakingPracticed: {
            ...current.progress.speakingPracticed,
            [phraseId]: {
              count: (existing?.count ?? 0) + 1,
              lastPracticedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
    success('Speaking practice recorded locally.');
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Listen & repeat"
          title="Speaking Practice"
          description="Listen to clear English phrases, repeat aloud and practise with your browser’s speech tools."
          icon={Mic}
        />
        <LoadingState label="Loading speaking phrases…" />
      </div>
    );
  }

  const practicedCount = SPEAKING_PHRASES.filter(
    (phrase) => (data.progress.speakingPracticed[phrase.id]?.count ?? 0) > 0,
  ).length;
  const practicedPercent = SPEAKING_PHRASES.length > 0
    ? Math.round((practicedCount / SPEAKING_PHRASES.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Listen & repeat"
        title="Speaking Practice"
        description="Practise pronunciation by listening to each phrase at normal or slow speed, repeating it aloud and optionally viewing what your browser’s microphone hears."
        icon={Mic}
      />

      <Notice tone="info">
        <p className="font-semibold">Honest note about speech practice</p>
        <p className="mt-0.5">
          Audio uses your browser’s built-in Web Speech API. There is no AI or automatic pronunciation scoring
          engine in this app — listen carefully, repeat aloud and compare what you hear with the model phrase.
        </p>
      </Notice>

      {!ttsSupported && (
        <Notice tone="warn">
          <div className="flex items-start gap-2">
            <VolumeX className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Text-to-Speech is not supported in this browser. You can still read each phrase aloud using the
              stress tips below.
            </span>
          </div>
        </Notice>
      )}

      {/* Progress & Filters */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-md">
            <ProgressBar
              value={practicedPercent}
              tone="green"
              label={`Phrases practised · ${practicedCount} of ${SPEAKING_PHRASES.length}`}
              showValue
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLevelFilter('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                levelFilter === 'all'
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-line bg-card text-muted hover:text-ink',
              )}
            >
              All levels
            </button>
            {LEVELS.map((level) => {
              if (!SPEAKING_PHRASES.some((phrase) => phrase.level === level.id)) return null;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setLevelFilter(level.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                    levelFilter === level.id
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-line bg-card text-muted hover:text-ink',
                  )}
                >
                  {level.cefr}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Phrase list */}
        <ul className="space-y-2 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
          {filtered.map((phrase) => {
            const active = activePhrase?.id === phrase.id;
            const practiceInfo = data.progress.speakingPracticed[phrase.id];
            const level = getLevel(phrase.level);
            return (
              <li key={phrase.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(phrase.id);
                    recognition.stop();
                    recognition.reset();
                  }}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active
                      ? 'border-brand-400 bg-brand-50 shadow-sm dark:border-brand-700 dark:bg-brand-950/60'
                      : 'border-line bg-card hover:border-brand-200 hover:bg-soft',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {level && <Badge tone={active ? 'brand' : 'neutral'}>{level.cefr}</Badge>}
                      <span className="text-xs font-semibold text-muted">{phrase.focus}</span>
                    </div>
                    {practiceInfo && (
                      <Badge tone="green">{practiceInfo.count}×</Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-ink">{phrase.text}</p>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Active phrase trainer */}
        {activePhrase && (
          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{getLevel(activePhrase.level)?.cefr ?? activePhrase.level.toUpperCase()}</Badge>
                  <Badge tone="neutral">{activePhrase.focus}</Badge>
                </div>
                {(data.progress.speakingPracticed[activePhrase.id]?.count ?? 0) > 0 && (
                  <Badge tone="green">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Practised {data.progress.speakingPracticed[activePhrase.id].count} time
                    {data.progress.speakingPracticed[activePhrase.id].count === 1 ? '' : 's'}
                  </Badge>
                )}
              </div>

              <h2 className="mt-4 text-2xl font-extrabold leading-snug text-ink sm:text-3xl">
                “{activePhrase.text}”
              </h2>
              <p className="mt-3 font-khmer text-base leading-8 text-brand-700 sm:text-lg dark:text-brand-300" lang="km">
                {activePhrase.translationKm}
              </p>

              <div className="mt-5 rounded-2xl bg-soft p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Pronunciation & stress tip</p>
                <p className="mt-1 text-sm leading-6 text-ink">{activePhrase.tip}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <SpeakButton text={activePhrase.text} label="Listen" size="md" />
                <Button
                  variant={slowActiveId === activePhrase.id ? 'primary' : 'outline'}
                  size="md"
                  onClick={() => speakSlow(activePhrase.text, activePhrase.id)}
                >
                  {slowActiveId === activePhrase.id ? (
                    <Square className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {slowActiveId === activePhrase.id ? 'Stop slow' : 'Listen slowly (0.65×)'}
                </Button>
                <Button
                  variant="success"
                  size="md"
                  onClick={() => handleMarkPracticed(activePhrase.id)}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> I practised this
                </Button>
              </div>
            </Card>

            {/* Speech Recognition (optional microphone check) */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-ink">Try saying it aloud (microphone)</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Use your browser’s speech recognition to see a live transcript of what your microphone hears.
                    This is only a rough transcript check, not an official pronunciation score.
                  </p>
                </div>
                <Badge tone={recognition.supported ? 'green' : 'neutral'}>
                  {recognition.supported ? 'Mic supported' : 'Not supported'}
                </Badge>
              </div>

              {!recognition.supported ? (
                <Notice tone="warn" className="mt-4">
                  <div className="flex items-start gap-2">
                    <MicOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Speech recognition is not available in this browser (try Chrome or Edge). You can still
                      listen to the model audio, repeat aloud and mark the phrase as practised above.
                    </span>
                  </div>
                </Notice>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {recognition.listening ? (
                      <Button variant="danger" size="md" onClick={recognition.stop}>
                        <Square className="h-4 w-4" aria-hidden="true" /> Stop listening
                      </Button>
                    ) : (
                      <Button variant="primary" size="md" onClick={recognition.start}>
                        <Mic className="h-4 w-4" aria-hidden="true" /> Start microphone
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="md"
                      onClick={recognition.reset}
                      disabled={!recognition.transcript && !recognition.error}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear transcript
                    </Button>
                  </div>

                  {recognition.error && (
                    <Notice tone="danger">
                      <p className="font-semibold">Microphone issue</p>
                      <p className="mt-0.5">{recognition.error}</p>
                    </Notice>
                  )}

                  <div className="rounded-2xl border border-line bg-surface p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted">
                      {recognition.listening ? 'Listening now…' : 'What your browser heard'}
                    </p>
                    <p className="mt-2 min-h-[2.5rem] text-base font-semibold leading-7 text-ink">
                      {recognition.transcript || 'Press “Start microphone”, allow permission, and read the English phrase aloud.'}
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
