'use client';

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Languages,
  Lightbulb,
  ListChecks,
  Target,
  Volume2,
} from 'lucide-react';
import type { Lesson, Level } from '@/types';
import { Badge, Card, Notice, SectionHeading } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';

export type LessonTabId =
  | 'objectives'
  | 'explanation'
  | 'vocabulary'
  | 'pronunciation'
  | 'examples'
  | 'practice'
  | 'quiz';

interface TabProps {
  lesson: Lesson;
  onGoToTab: (tab: LessonTabId) => void;
}

/* --------------------------------- Objectives -------------------------------- */

export function LessonObjectivesTab({ lesson, level, onGoToTab }: TabProps & { level: Level }) {
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">
            {level.cefr} · {level.name}
          </Badge>
          <Badge tone="neutral">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.durationMinutes} min
          </Badge>
          <Badge tone="neutral">
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" /> 7 learning steps
          </Badge>
        </div>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">{lesson.title}</h2>
        <p className="mt-1 font-khmer text-base text-muted sm:text-lg">{lesson.titleKm}</p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted sm:text-base">{lesson.summary}</p>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-ink sm:text-lg">What you’ll be able to do</h3>
              <p className="text-xs text-muted">By the end of this lesson</p>
            </div>
          </div>
          <ul className="space-y-3">
            {lesson.objectives.map((objective, index) => (
              <li key={index} className="flex items-start gap-3 rounded-2xl bg-soft/70 p-3.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <span className="text-sm leading-6 text-ink">{objective}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="border-brand-200 bg-brand-50/60 p-5 sm:p-6 dark:border-brand-900 dark:bg-brand-950/40">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand-600 shadow-card dark:text-brand-300">
              <Languages className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-khmer text-base font-bold text-ink sm:text-lg">គោលបំណងនៃមេរៀន</h3>
              <p className="font-khmer text-xs text-muted">បន្ទាប់ពីរៀនចប់ អ្នកនឹងអាច៖</p>
            </div>
          </div>
          <ul className="space-y-3">
            {lesson.objectivesKm.map((objective, index) => (
              <li key={index} className="flex items-start gap-3 rounded-2xl bg-card/70 p-3.5 dark:bg-card/50">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <span className="font-khmer text-sm leading-7 text-ink">{objective}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Start with the explanation, or jump to any section using the tabs above.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="md" onClick={() => onGoToTab('vocabulary')}>
            Preview vocabulary
          </Button>
          <Button variant="primary" size="md" onClick={() => onGoToTab('explanation')}>
            Start explanation <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Explanation -------------------------------- */

export function LessonExplanationTab({ lesson, onGoToTab }: TabProps) {
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink">Explanation</h2>
            <p className="text-sm text-muted">Read each part, then press Listen to hear it aloud.</p>
          </div>
        </div>
        <ol className="divide-y divide-line">
          {lesson.explanationEn.map((paragraph, index) => (
            <li key={index} className="flex gap-4 py-5 first:pt-0 last:pb-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-7 text-ink">{paragraph}</p>
                <div className="mt-3">
                  <SpeakButton text={paragraph} label="Listen to this part" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="border-brand-200 bg-brand-50/70 p-5 sm:p-6 dark:border-brand-900 dark:bg-brand-950/40">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand-600 shadow-card dark:text-brand-300">
            <Languages className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-khmer text-lg font-bold text-ink">ការពន្យល់ជាភាសាខ្មែរ</h2>
        </div>
        <div className="space-y-4">
          {lesson.explanationKm.map((paragraph, index) => (
            <p key={index} className="font-khmer text-[15px] leading-8 text-ink/90">
              {paragraph}
            </p>
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {lesson.pronunciationTips.length > 0 && (
            <Button variant="secondary" size="md" onClick={() => onGoToTab('pronunciation')}>
              <Volume2 className="h-4 w-4" aria-hidden="true" /> Pronunciation tips
            </Button>
          )}
          <Button variant="outline" size="md" onClick={() => onGoToTab('objectives')}>
            Back to objectives
          </Button>
        </div>
        <Button variant="primary" size="md" onClick={() => onGoToTab('vocabulary')}>
          Next: Vocabulary <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* --------------------------------- Vocabulary --------------------------------- */

export function LessonVocabularyTab({ lesson, onGoToTab }: TabProps) {
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            <Languages className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink">Key vocabulary</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              {lesson.vocab.length} words from this lesson. Listen to each word and example, then say them aloud.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {lesson.vocab.map((word, index) => (
          <Card key={`${word.en}-${index}`} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-ink">{word.en}</h3>
                  <Badge tone="neutral">{word.type}</Badge>
                </div>
                <p className="mt-0.5 text-sm font-medium text-brand-700 dark:text-brand-300">{word.ipa}</p>
              </div>
              <SpeakButton text={word.en} label={`Listen to ${word.en}`} iconOnly />
            </div>
            <p className="mt-3 font-khmer text-base font-semibold leading-7 text-ink">{word.km}</p>
            <div className="mt-3 flex-1 rounded-2xl bg-soft p-3.5">
              <p className="text-sm leading-6 text-ink">“{word.example}”</p>
              <p className="mt-1 font-khmer text-sm leading-6 text-muted">{word.exampleKm}</p>
              <div className="mt-3">
                <SpeakButton text={word.example} label="Listen to example" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={() => onGoToTab('pronunciation')}>
          Next: Pronunciation <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------- Pronunciation ------------------------------- */

export function LessonPronunciationTab({ lesson, onGoToTab }: TabProps) {
  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink">Pronunciation tips</h2>
            <p className="text-sm text-muted">Small mouth and sound habits that make a big difference.</p>
          </div>
        </div>
        <ul className="space-y-3">
          {lesson.pronunciationTips.map((tip, index) => (
            <li key={index} className="flex items-start gap-3 rounded-2xl bg-soft p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-card text-brand-600 shadow-card dark:text-brand-300">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm leading-6 text-ink">{tip}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5 sm:p-6">
        <SectionHeading
          title="IPA quick reference"
          description="Tap the speaker to hear each word, then repeat it aloud."
          className="mb-4"
        />
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {lesson.vocab.map((word, index) => (
            <li
              key={`${word.en}-${index}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{word.en}</p>
                <p className="text-sm text-brand-700 dark:text-brand-300">{word.ipa}</p>
              </div>
              <SpeakButton text={word.en} label={`Listen to ${word.en}`} iconOnly />
            </li>
          ))}
        </ul>
      </Card>

      <Notice tone="info">
        <p className="font-semibold">About the audio</p>
        <p className="mt-0.5">
          Audio uses your browser’s built-in text-to-speech voice, so the accent and quality depend on your device. There is
          no automatic pronunciation scoring in this app — listen carefully, repeat aloud and compare your voice with the
          model.
        </p>
      </Notice>

      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={() => onGoToTab('examples')}>
          Next: Examples <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- Examples ---------------------------------- */

export function LessonExamplesTab({ lesson, onGoToTab }: TabProps) {
  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-muted">
        Read each example, listen to the English sentence, and check the Khmer translation to make sure you understand it.
      </p>
      <div className="space-y-4">
        {lesson.examples.map((example, index) => (
          <Card key={index} className="p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold leading-7 text-ink">{example.en}</p>
                <p className="mt-1.5 font-khmer text-sm leading-7 text-muted sm:text-base">{example.km}</p>
                <div className="mt-3">
                  <SpeakButton text={example.en} label="Listen" />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={() => onGoToTab('practice')}>
          Next: Practice <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
