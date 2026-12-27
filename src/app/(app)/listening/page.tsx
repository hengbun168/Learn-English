'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Play,
  Repeat,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { AnswerMap, AnswerValue, LevelId } from '@/types';
import { LISTENING_LESSONS } from '@/data/listening';
import { LEVELS, getLevel } from '@/data/curriculum';
import { createEmptyAnswers, gradeQuiz, isQuestionAnswered, type QuizGrade } from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Card, LoadingState, Notice, PageHeader, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { QuestionCard } from '@/components/ui/QuestionCard';

export default function ListeningPage() {
  const { data, hydrated, updateData } = useAcademy();
  const { supported, englishVoices, cancel } = useSpeech();
  const { success, info } = useToast();

  const [levelFilter, setLevelFilter] = useState<'all' | LevelId>('all');
  const [selectedId, setSelectedId] = useState<string>(LISTENING_LESSONS[0]?.id ?? '');
  const [showTranscript, setShowTranscript] = useState(true);
  const [slowMode, setSlowMode] = useState(false);
  const [repeatLoop, setRepeatLoop] = useState(false);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [submitted, setSubmitted] = useState(false);
  const [grade, setGrade] = useState<QuizGrade | null>(null);

  const loopRef = useRef(false);
  loopRef.current = repeatLoop;
  const playTokenRef = useRef(0);

  const filtered = LISTENING_LESSONS.filter(
    (lesson) => levelFilter === 'all' || lesson.level === levelFilter,
  );
  const activeLesson = filtered.find((lesson) => lesson.id === selectedId) ?? filtered[0] ?? null;

  const stopPlayback = () => {
    playTokenRef.current += 1;
    setIsPlayingAll(false);
    cancel();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      playTokenRef.current += 1;
      cancel();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [cancel]);

  const handleSelectLesson = (id: string) => {
    stopPlayback();
    setSelectedId(id);
    const next = LISTENING_LESSONS.find((lesson) => lesson.id === id);
    setAnswers(next ? createEmptyAnswers(next.questions) : {});
    setSubmitted(false);
    setGrade(null);
  };

  const playDialogue = () => {
    if (!activeLesson) return;
    if (isPlayingAll) {
      stopPlayback();
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      info('Audio playback is not supported in this browser. Read the transcript instead.');
      return;
    }
    cancel();
    window.speechSynthesis.cancel();
    const token = playTokenRef.current + 1;
    playTokenRef.current = token;
    setIsPlayingAll(true);

    const rate = slowMode ? 0.65 : Math.min(1.4, Math.max(0.6, data.settings.speechRate || 0.95));
    const voice =
      englishVoices.find((v) => v.voiceURI === data.settings.voiceURI) ??
      englishVoices.find((v) => v.lang === 'en-US') ??
      englishVoices[0];

    let lineIdx = 0;
    const speakNextLine = () => {
      if (playTokenRef.current !== token) return;
      if (lineIdx >= activeLesson.lines.length) {
        if (loopRef.current) {
          lineIdx = 0;
          window.setTimeout(speakNextLine, 600);
          return;
        }
        setIsPlayingAll(false);
        return;
      }
      const line = activeLesson.lines[lineIdx];
      lineIdx += 1;
      const utterance = new SpeechSynthesisUtterance(`${line.speaker}: ${line.text}`);
      utterance.lang = voice?.lang ?? 'en-US';
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.onend = () => window.setTimeout(speakNextLine, 220);
      utterance.onerror = () => setIsPlayingAll(false);
      window.speechSynthesis.speak(utterance);
    };
    window.setTimeout(speakNextLine, 40);
  };

  const handleSubmit = () => {
    if (!activeLesson || submitted) return;
    const result = gradeQuiz(activeLesson.questions, answers);
    setGrade(result);
    setSubmitted(true);
    updateData((current) => ({
      ...current,
      progress: {
        ...current.progress,
        listeningCompleted: {
          ...current.progress.listeningCompleted,
          [activeLesson.id]: {
            completedAt: new Date().toISOString(),
            score: result.score,
            total: result.total,
          },
        },
      },
    }));
    playFeedbackSound(result.score >= 70 ? 'complete' : 'wrong');
    success(`Listening quiz saved: ${result.correct} of ${result.total} (${result.score}%).`);
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Train your ear"
          title="Listening Practice"
          description="Dialogue lessons generated with your browser’s Text-to-Speech voices."
          icon={Headphones}
        />
        <LoadingState label="Loading listening lessons…" />
      </div>
    );
  }

  const completedCount = LISTENING_LESSONS.filter((lesson) =>
    Boolean(data.progress.listeningCompleted[lesson.id]),
  ).length;
  const completedPercent = LISTENING_LESSONS.length > 0
    ? Math.round((completedCount / LISTENING_LESSONS.length) * 100)
    : 0;

  const answeredCount = activeLesson
    ? activeLesson.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length
    : 0;
  const allAnswered = activeLesson ? answeredCount === activeLesson.questions.length : false;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Train your ear"
        title="Listening Practice"
        description="Listen to everyday conversations using browser Text-to-Speech, adjust speed, repeat audio, toggle transcripts and test your comprehension."
        icon={Headphones}
      />

      {!supported && (
        <Notice tone="warn">
          Browser Text-to-Speech is not supported here. You can still read the transcripts and complete the comprehension quizzes.
        </Notice>
      )}

      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-md">
            <ProgressBar
              value={completedPercent}
              tone="green"
              label={`Listening completed · ${completedCount} of ${LISTENING_LESSONS.length}`}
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
              if (!LISTENING_LESSONS.some((lesson) => lesson.level === level.id)) return null;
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

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Lesson picker */}
        <ul className="space-y-2 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-1">
          {filtered.map((lesson) => {
            const active = activeLesson?.id === lesson.id;
            const done = data.progress.listeningCompleted[lesson.id];
            const level = getLevel(lesson.level);
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={cn(
                    'w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active
                      ? 'border-brand-400 bg-brand-50 shadow-sm dark:border-brand-700 dark:bg-brand-950/60'
                      : 'border-line bg-card hover:border-brand-200 hover:bg-soft',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {level && <Badge tone={active ? 'brand' : 'neutral'}>{level.cefr}</Badge>}
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Clock className="h-3 w-3" aria-hidden="true" /> {lesson.minutes}m
                      </span>
                    </div>
                    {done && (
                      <Badge tone="green">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> {done.score}%
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-ink">{lesson.title}</p>
                  <p className="font-khmer text-xs text-muted">{lesson.titleKm}</p>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Active lesson */}
        {activeLesson && (
          <div className="min-w-0 space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{getLevel(activeLesson.level)?.cefr ?? activeLesson.level.toUpperCase()}</Badge>
                <Badge tone="neutral">{activeLesson.minutes} min</Badge>
                <Badge tone="neutral">{activeLesson.lines.length} dialogue lines</Badge>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold text-ink">{activeLesson.title}</h2>
              <p className="mt-1 font-khmer text-base text-muted" lang="km">{activeLesson.titleKm}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{activeLesson.description}</p>
              <p className="mt-1 font-khmer text-sm leading-7 text-brand-700 dark:text-brand-300" lang="km">
                {activeLesson.descriptionKm}
              </p>

              {/* Audio player controls */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-soft/60 p-4">
                <Button
                  variant={isPlayingAll ? 'danger' : 'primary'}
                  size="md"
                  onClick={playDialogue}
                >
                  {isPlayingAll ? (
                    <>
                      <Square className="h-4 w-4" aria-hidden="true" /> Stop audio
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" /> Play dialogue
                    </>
                  )}
                </Button>
                <Button
                  variant={slowMode ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={slowMode}
                  onClick={() => setSlowMode((value) => !value)}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" /> Slow {slowMode ? 'ON' : 'OFF'}
                </Button>
                <Button
                  variant={repeatLoop ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={repeatLoop}
                  onClick={() => setRepeatLoop((value) => !value)}
                >
                  <Repeat className="h-4 w-4" aria-hidden="true" /> Repeat {repeatLoop ? 'ON' : 'OFF'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTranscript((value) => !value)}
                >
                  {showTranscript ? (
                    <>
                      <EyeOff className="h-4 w-4" aria-hidden="true" /> Hide transcript
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" aria-hidden="true" /> Show transcript
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted">
                Audio is synthesized live by your browser (no external MP3 files required). Try listening once with the transcript hidden!
              </p>

              {/* Transcript */}
              {showTranscript && (
                <ul className="mt-5 space-y-2.5">
                  {activeLesson.lines.map((line, idx) => (
                    <li
                      key={`${idx}-${line.speaker}`}
                      className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5"
                    >
                      <span className="mt-0.5 w-20 shrink-0 truncate text-xs font-bold text-brand-700 dark:text-brand-300">
                        {line.speaker}
                      </span>
                      <p className="min-w-0 flex-1 text-sm leading-6 text-ink">{line.text}</p>
                      <SpeakButton text={line.text} label={`Play line ${idx + 1}`} iconOnly variant="ghost" />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Key phrases */}
            <Card className="p-5 sm:p-6">
              <h3 className="mb-3 text-lg font-bold text-ink">Key phrases</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {activeLesson.keyPhrases.map((phrase, idx) => (
                  <li
                    key={idx}
                    className="flex items-start justify-between gap-2 rounded-xl border border-line bg-soft/50 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{phrase.en}</p>
                      <p className="mt-1 font-khmer text-xs text-muted" lang="km">{phrase.km}</p>
                    </div>
                    <SpeakButton text={phrase.en} label="Listen" iconOnly variant="ghost" />
                  </li>
                ))}
              </ul>
            </Card>

            {/* Comprehension Quiz */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-ink">Comprehension quiz</h3>
                  <p className="text-sm text-muted">Answer every question to check your understanding and save your score.</p>
                </div>
                <Badge tone="brand">
                  {answeredCount} / {activeLesson.questions.length} answered
                </Badge>
              </div>

              {submitted && grade && (
                <div
                  className={cn(
                    'mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4',
                    grade.score >= 70
                      ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40'
                      : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40',
                  )}
                >
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Score: {grade.score}% ({grade.correct} of {grade.total} correct)
                    </p>
                    <p className="text-xs text-muted">Saved to your progress in this browser.</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAnswers(createEmptyAnswers(activeLesson.questions));
                      setSubmitted(false);
                      setGrade(null);
                    }}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
                  </Button>
                </div>
              )}

              <div className="space-y-5">
                {activeLesson.questions.map((question, idx) => (
                  <div key={question.id} className="rounded-2xl border border-line bg-soft/30 p-4 sm:p-5">
                    <QuestionCard
                      question={question}
                      value={answers[question.id]}
                      onChange={(value: AnswerValue | undefined) =>
                        setAnswers((current) => ({ ...current, [question.id]: value }))
                      }
                      mode={submitted ? 'review' : 'quiz'}
                      number={idx + 1}
                    />
                  </div>
                ))}
              </div>

              {!submitted && (
                <div className="mt-5 flex justify-end">
                  <Button variant="primary" size="md" onClick={handleSubmit} disabled={!allAnswered}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Submit answers
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
