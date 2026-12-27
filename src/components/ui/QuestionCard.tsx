'use client';

import type { AnswerValue, Question } from '@/types';
import { cn } from '@/lib/utils';
import { getCorrectAnswerText, isQuestionCorrect } from '@/lib/quiz';
import { SpeakButton } from './SpeakButton';
import { QuestionInput } from './QuestionInput';

export interface QuestionCardProps {
  question: Question;
  value: AnswerValue | undefined;
  onChange?: (value: AnswerValue | undefined) => void;
  /** practice = parent reveals with `revealed`; quiz = never reveals; review = always revealed and locked. */
  mode?: 'practice' | 'quiz' | 'review';
  revealed?: boolean;
  number?: number;
  className?: string;
}

export function QuestionCard({
  question,
  value,
  onChange,
  mode = 'quiz',
  revealed = false,
  number,
  className,
}: QuestionCardProps) {
  const showFeedback = mode === 'review' || (mode === 'practice' && revealed);
  const locked = mode === 'review' || (mode === 'practice' && revealed);
  const correct = isQuestionCorrect(question, value);

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <div className="flex items-start gap-3">
          {typeof number === 'number' && (
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200">
              {number}
            </span>
          )}
          <div className="min-w-0 flex-1">
            {question.instruction && (
              <p className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                {question.instruction}
              </p>
            )}
            <p className="mt-1 whitespace-pre-line text-base font-semibold leading-7 text-ink">{question.prompt}</p>
          </div>
        </div>
        {question.audioText && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-soft/60 px-3 py-2.5">
            <SpeakButton text={question.audioText} label="Play audio" />
            <span className="text-xs text-muted">Audio uses your browser’s text-to-speech voice. You can replay it as often as you like.</span>
          </div>
        )}
      </div>

      <QuestionInput
        question={question}
        value={value}
        onChange={onChange ?? (() => {})}
        disabled={locked}
        revealed={showFeedback}
        correct={correct}
      />

      {showFeedback && (
        <div
          role="status"
          className={cn(
            'rounded-2xl border px-4 py-3.5 text-sm leading-6',
            correct
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100',
          )}
        >
          <p className="font-bold">{correct ? 'Correct!' : 'Not quite yet.'}</p>
          {!correct && (
            <p className="mt-1">
              <span className="font-semibold">Correct answer:</span> {getCorrectAnswerText(question)}
            </p>
          )}
          {question.explanation && <p className="mt-1.5 opacity-90">{question.explanation}</p>}
        </div>
      )}
    </div>
  );
}
