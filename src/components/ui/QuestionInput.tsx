'use client';

import type { AnswerValue, Question } from '@/types';
import { cn } from '@/lib/utils';
import { isQuestionCorrect, rotateOptions } from '@/lib/quiz';

function findChipSequence(words: string[], value: string): number[] | null {
  const target = value.trim();
  if (!target) return [];
  const tokens = target.split(/\s+/);
  const chipTokens = words.map((word) => word.trim().split(/\s+/));
  const failed = new Set<string>();
  const search = (position: number, used: number[]): number[] | null => {
    if (position === tokens.length) return [];
    const key = `${position}:${used.join(',')}`;
    if (failed.has(key)) return null;
    for (let i = 0; i < words.length; i += 1) {
      if (used.includes(i)) continue;
      const piece = chipTokens[i];
      if (position + piece.length > tokens.length) continue;
      if (!piece.every((token, offset) => tokens[position + offset] === token)) continue;
      const rest = search(position + piece.length, [...used, i]);
      if (rest) return [i, ...rest];
    }
    failed.add(key);
    return null;
  };
  return search(0, []);
}

export function QuestionInput({
  question,
  value,
  onChange,
  disabled = false,
  revealed = false,
  correct = false,
}: {
  question: Question;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue | undefined) => void;
  disabled?: boolean;
  revealed?: boolean;
  correct?: boolean;
}) {
  switch (question.type) {
    case 'multiple-choice': {
      const selected = typeof value === 'string' ? value : '';
      return (
        <div role="radiogroup" aria-label={question.prompt} className="grid gap-2.5">
          {question.options.map((option, index) => {
            const isSelected = selected === option;
            const isAnswer = revealed && option === question.answer;
            const isWrong = revealed && isSelected && !isAnswer;
            return (
              <button
                key={`${option}-${index}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => onChange(option)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-default',
                  !revealed && isSelected && 'border-brand-500 bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100',
                  !revealed && !isSelected && 'border-line bg-card text-ink hover:border-brand-300 hover:bg-soft',
                  isAnswer && 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
                  isWrong && 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950 dark:text-rose-100',
                  revealed && !isAnswer && !isWrong && 'border-line bg-card text-muted',
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                    isAnswer
                      ? 'bg-emerald-600 text-white'
                      : isWrong
                        ? 'bg-rose-600 text-white'
                        : isSelected
                          ? 'bg-brand-600 text-white'
                          : 'bg-soft text-muted',
                  )}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="min-w-0 flex-1 pt-0.5 leading-6">{option}</span>
              </button>
            );
          })}
        </div>
      );
    }
    case 'true-false': {
      const selected = typeof value === 'boolean' ? value : null;
      return (
        <div role="radiogroup" aria-label={question.prompt} className="grid grid-cols-2 gap-3">
          {[true, false].map((option) => {
            const isSelected = selected === option;
            const isAnswer = revealed && option === question.answer;
            const isWrong = revealed && isSelected && !isAnswer;
            return (
              <button
                key={String(option)}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => onChange(option)}
                className={cn(
                  'rounded-2xl border px-4 py-3.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-default',
                  !revealed && isSelected && 'border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-100',
                  !revealed && !isSelected && 'border-line bg-card text-ink hover:border-brand-300 hover:bg-soft',
                  isAnswer && 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-100',
                  isWrong && 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-100',
                  revealed && !isAnswer && !isWrong && 'border-line bg-card text-muted',
                )}
              >
                {option ? 'True' : 'False'}
              </button>
            );
          })}
        </div>
      );
    }
    case 'fill-blank':
    case 'translation': {
      return (
        <input
          type="text"
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={question.instruction ?? question.prompt}
          placeholder={question.type === 'translation' ? 'Type your translation…' : 'Type your answer…'}
          className={cn(
            'w-full rounded-2xl border bg-card px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/70 focus:ring-2 disabled:cursor-default disabled:opacity-80',
            revealed
              ? correct
                ? 'border-emerald-400 focus:ring-emerald-200'
                : 'border-rose-400 focus:ring-rose-200'
              : 'border-line focus:border-brand-500 focus:ring-brand-100 dark:focus:ring-brand-900',
          )}
        />
      );
    }
    case 'matching': {
      const answers = value && typeof value === 'object' ? value : {};
      const rights = Array.from(new Set(question.pairs.map((pair) => pair.right)));
      return (
        <div className="grid gap-3">
          {question.pairs.map((pair, index) => {
            const options = rotateOptions(rights, `${question.id}-${index}`);
            const chosen = answers[pair.left] ?? '';
            const rowCorrect = revealed && chosen === pair.right;
            const rowWrong = revealed && chosen !== pair.right;
            return (
              <div key={pair.left} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1.2fr]">
                <span className="rounded-xl bg-soft px-3 py-2.5 text-sm font-semibold text-ink">{pair.left}</span>
                <span className="hidden text-muted sm:block" aria-hidden="true">→</span>
                <select
                  value={chosen}
                  disabled={disabled}
                  aria-label={`Match for ${pair.left}`}
                  onChange={(event) => onChange({ ...answers, [pair.left]: event.target.value })}
                  className={cn(
                    'w-full rounded-xl border bg-card px-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-default',
                    rowCorrect && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950',
                    rowWrong && 'border-rose-500 bg-rose-50 dark:bg-rose-950',
                    !revealed && 'border-line',
                  )}
                >
                  <option value="">Choose a match…</option>
                  {options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      );
    }
    case 'word-order': {
      const selectedIndices = findChipSequence(question.words, typeof value === 'string' ? value : '') ?? [];
      const selectedText = typeof value === 'string' ? value : '';
      const pick = (index: number) => {
        const next = [...selectedIndices, index].map((i) => question.words[i]).join(' ');
        onChange(next);
      };
      const removeAt = (position: number) => {
        const next = selectedIndices.filter((_, i) => i !== position).map((i) => question.words[i]).join(' ');
        onChange(next);
      };
      return (
        <div className="space-y-3">
          <div
            className={cn(
              'flex min-h-[58px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3',
              revealed
                ? correct
                  ? 'border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/40'
                  : 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/40'
                : 'border-line bg-soft/60',
            )}
            aria-label="Your sentence"
          >
            {selectedIndices.length === 0 && (
              <span className="px-1 text-sm text-muted">Tap the words below in the correct order.</span>
            )}
            {selectedIndices.map((chipIndex, position) => (
              <button
                key={`${chipIndex}-${position}`}
                type="button"
                disabled={disabled}
                onClick={() => removeAt(position)}
                className="rounded-xl border border-brand-200 bg-card px-3 py-1.5 text-sm font-semibold text-brand-800 shadow-sm transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-default dark:border-brand-800 dark:text-brand-200"
                title={disabled ? undefined : 'Remove word'}
              >
                {question.words[chipIndex]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {question.words.map((word, index) => {
              const usedCount = selectedIndices.filter((i) => i === index).length;
              return (
                <button
                  key={`${word}-${index}`}
                  type="button"
                  disabled={disabled || usedCount > 0}
                  onClick={() => pick(index)}
                  className="rounded-xl border border-line bg-card px-3 py-2 text-sm font-semibold text-ink shadow-sm transition hover:border-brand-300 hover:bg-brand-50 disabled:invisible"
                >
                  {word}
                </button>
              );
            })}
          </div>
          {!disabled && selectedText.length > 0 && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-xs font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              Clear all words
            </button>
          )}
        </div>
      );
    }
  }
}

export function computeCorrect(question: Question, value: AnswerValue | undefined): boolean {
  return isQuestionCorrect(question, value);
}
