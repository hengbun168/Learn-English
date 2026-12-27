'use client';

import { useState } from 'react';
import { CheckCheck, CheckCircle2, ListChecks, RotateCcw, XCircle } from 'lucide-react';
import type { AnswerMap, AnswerValue, GrammarTopic, Question } from '@/types';
import { isQuestionAnswered, isQuestionCorrect } from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { cn, percentage } from '@/lib/utils';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Badge, Card, EmptyState, ProgressBar, SectionHeading } from '@/components/ui/primitives';
import { QuestionCard } from '@/components/ui/QuestionCard';

export interface GrammarPracticeProps {
  topic: GrammarTopic;
}

/**
 * Practice block for one grammar topic. The parent mounts this with `key={topic.id}`,
 * so answers and revealed feedback reset automatically when the learner switches topic.
 */
export function GrammarPractice({ topic }: GrammarPracticeProps) {
  const { info, success } = useToast();
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const exercises = topic.exercises;
  const total = exercises.length;
  const answeredCount = exercises.filter((question) => isQuestionAnswered(question, answers[question.id])).length;
  const checkedQuestions = exercises.filter((question) => Boolean(revealed[question.id]));
  const checkedCount = checkedQuestions.length;
  const correctCount = checkedQuestions.filter((question) => isQuestionCorrect(question, answers[question.id])).length;
  const hasProgress = answeredCount > 0 || checkedCount > 0;

  const handleChange = (questionId: string, value: AnswerValue | undefined) => {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const checkQuestion = (question: Question) => {
    if (revealed[question.id]) return;
    if (!isQuestionAnswered(question, answers[question.id])) return;
    const correct = isQuestionCorrect(question, answers[question.id]);
    setRevealed((current) => ({ ...current, [question.id]: true }));
    playFeedbackSound(correct ? 'correct' : 'wrong');
  };

  const checkAll = () => {
    const answered = exercises.filter((question) => isQuestionAnswered(question, answers[question.id]));
    if (answered.length === 0) {
      info('Answer at least one exercise before checking your answers.');
      return;
    }

    const nextRevealed: Record<string, boolean> = { ...revealed };
    for (const question of answered) nextRevealed[question.id] = true;
    setRevealed(nextRevealed);

    const correct = answered.filter((question) => isQuestionCorrect(question, answers[question.id])).length;
    const unanswered = total - answered.length;
    const allCorrect = correct === answered.length;

    if (allCorrect && unanswered === 0) {
      playFeedbackSound('complete');
      success(`Perfect! ${correct} of ${total} correct.`);
      return;
    }

    playFeedbackSound(allCorrect ? 'correct' : 'wrong');
    if (unanswered > 0) {
      info(
        `${correct} of ${answered.length} checked answers are correct. ${unanswered} exercise${unanswered === 1 ? '' : 's'} still unanswered.`,
      );
    } else {
      info(`${correct} of ${total} correct. Read the feedback, then tap “Try again” to retry.`);
    }
  };

  const tryAgain = () => {
    setAnswers({});
    setRevealed({});
  };

  if (total === 0) {
    return (
      <Card className="p-5 sm:p-6">
        <SectionHeading title="Practice" description="Check your understanding with quick exercises." />
        <EmptyState
          icon={ListChecks}
          title="No exercises yet"
          description="This topic does not have practice questions right now. Review the examples and tips above, then check back later."
          className="border-0 bg-transparent py-8"
        />
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <SectionHeading
        title="Practice"
        description={`${total} exercise${total === 1 ? '' : 's'} · Check each answer for instant feedback, or check them all at once.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={tryAgain} disabled={!hasProgress}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
            <Button variant="primary" size="sm" onClick={checkAll}>
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Check all answers
            </Button>
          </div>
        }
      />

      {checkedCount > 0 && (
        <div className="rounded-2xl border border-line bg-soft/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="text-sm font-bold text-ink">
              <span
                className={
                  correctCount === checkedCount
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-brand-700 dark:text-brand-300'
                }
              >
                {correctCount} of {checkedCount} correct
              </span>
            </p>
            <p className="text-xs font-medium text-muted">
              {checkedCount} of {total} question{total === 1 ? '' : 's'} checked
            </p>
          </div>
          <ProgressBar
            className="mt-2.5"
            value={percentage(correctCount, checkedCount)}
            tone={correctCount === checkedCount ? 'green' : correctCount * 2 >= checkedCount ? 'brand' : 'amber'}
            label="Accuracy on checked questions"
          />
        </div>
      )}

      <ol className="mt-5 space-y-4">
        {exercises.map((question, index) => {
          const value = answers[question.id];
          const answered = isQuestionAnswered(question, value);
          const isRevealed = Boolean(revealed[question.id]);
          const isCorrect = isRevealed && isQuestionCorrect(question, value);

          return (
            <li
              key={question.id}
              className={cn(
                'rounded-2xl border p-4 transition-colors sm:p-5',
                isRevealed
                  ? isCorrect
                    ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20'
                    : 'border-rose-200 bg-rose-50/40 dark:border-rose-900 dark:bg-rose-950/20'
                  : 'border-line bg-soft/40',
              )}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                  Exercise {index + 1}
                </span>
                {isRevealed ? (
                  <Badge tone={isCorrect ? 'green' : 'rose'}>
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Review
                      </>
                    )}
                  </Badge>
                ) : (
                  <span className="text-xs font-medium text-muted">{answered ? 'Ready to check' : 'Not answered yet'}</span>
                )}
              </div>

              <QuestionCard
                question={question}
                value={value}
                onChange={(next) => handleChange(question.id, next)}
                mode="practice"
                revealed={isRevealed}
              />

              {!isRevealed && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <p className="text-xs leading-5 text-muted">
                    {answered ? 'Press “Check answer” to see if you are right.' : 'Complete your answer to unlock checking.'}
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => checkQuestion(question)}
                    disabled={!answered}
                    aria-label={`Check answer for exercise ${index + 1}`}
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    Check answer
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {checkedCount === total && (
        <p className="mt-4 text-xs leading-5 text-muted">
          All exercises checked. Tap “Try again” to clear your answers and retry.
        </p>
      )}
    </Card>
  );
}
