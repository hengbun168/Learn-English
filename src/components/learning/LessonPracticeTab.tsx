'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, ListChecks, RotateCcw } from 'lucide-react';
import type { AnswerMap, AnswerValue, Lesson, Question } from '@/types';
import { Card, ProgressBar } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { QuestionCard } from '@/components/ui/QuestionCard';
import { useToast } from '@/components/providers/ToastProvider';
import {
  createEmptyAnswers,
  isQuestionAnswered,
  isQuestionCorrect,
} from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { percentage } from '@/lib/utils';
import type { LessonTabId } from './LessonStudyTabs';

export function LessonPracticeTab({
  lesson,
  onGoToTab,
}: {
  lesson: Lesson;
  onGoToTab: (tab: LessonTabId) => void;
}) {
  const { info } = useToast();
  const [practiceAnswers, setPracticeAnswers] = useState<AnswerMap>(() => createEmptyAnswers(lesson.practice));
  const [practiceRevealed, setPracticeRevealed] = useState<Record<string, boolean>>({});

  const checkedQuestions = lesson.practice.filter((question) => practiceRevealed[question.id]);
  const checkedCount = checkedQuestions.length;
  const correctCount = checkedQuestions.filter((question) =>
    isQuestionCorrect(question, practiceAnswers[question.id]),
  ).length;
  const remainingCount = lesson.practice.length - checkedCount;
  const anyAnswered = lesson.practice.some((question) => isQuestionAnswered(question, practiceAnswers[question.id]));
  const anyProgress = anyAnswered || checkedCount > 0;

  const handleAnswer = (questionId: string, value: AnswerValue | undefined) => {
    setPracticeAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const handleCheck = (question: Question) => {
    const value = practiceAnswers[question.id];
    if (!isQuestionAnswered(question, value) || practiceRevealed[question.id]) return;
    setPracticeRevealed((current) => ({ ...current, [question.id]: true }));
    playFeedbackSound(isQuestionCorrect(question, value) ? 'correct' : 'wrong');
  };

  const handleCheckAll = () => {
    const nextRevealed: Record<string, boolean> = { ...practiceRevealed };
    let newlyChecked = 0;
    for (const question of lesson.practice) {
      if (!nextRevealed[question.id] && isQuestionAnswered(question, practiceAnswers[question.id])) {
        nextRevealed[question.id] = true;
        newlyChecked += 1;
      }
    }
    if (newlyChecked === 0) {
      info('Answer at least one question first, then check your answers.');
      return;
    }
    setPracticeRevealed(nextRevealed);
  };

  const handleTryAgain = () => {
    setPracticeAnswers(createEmptyAnswers(lesson.practice));
    setPracticeRevealed({});
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <ListChecks className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">Practice</h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
                Answer each question, then check it to see instant feedback and an explanation. Practice is just for you — it
                does not change your quiz score.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleCheckAll} disabled={!anyAnswered}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Check all
            </Button>
            <Button variant="outline" size="sm" onClick={handleTryAgain} disabled={!anyProgress}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
            </Button>
          </div>
        </div>

        {checkedCount > 0 && (
          <div
            role="status"
            className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-brand-900 dark:bg-brand-950/50"
          >
            <div>
              <p className="text-sm font-bold text-ink">
                {correctCount} of {checkedCount} checked correctly
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {remainingCount === 0
                  ? correctCount === lesson.practice.length
                    ? 'Perfect score — you are ready for the quiz!'
                    : 'Review the feedback above, then try again or move on to the quiz.'
                  : `${remainingCount} ${remainingCount === 1 ? 'question' : 'questions'} not checked yet.`}
              </p>
            </div>
            <ProgressBar
              className="w-full sm:w-44"
              value={percentage(correctCount, checkedCount)}
              tone={correctCount === checkedCount ? 'green' : 'brand'}
              label="Practice score"
              showValue
            />
          </div>
        )}
      </Card>

      {lesson.practice.map((question, index) => {
        const revealed = Boolean(practiceRevealed[question.id]);
        const answered = isQuestionAnswered(question, practiceAnswers[question.id]);
        return (
          <Card key={question.id} className="p-5 sm:p-6">
            <QuestionCard
              question={question}
              value={practiceAnswers[question.id]}
              onChange={(value) => handleAnswer(question.id, value)}
              mode="practice"
              revealed={revealed}
              number={index + 1}
            />
            <div className="mt-4 flex justify-end border-t border-line pt-4">
              <Button
                size="sm"
                variant={revealed ? 'outline' : 'secondary'}
                disabled={!answered || revealed}
                onClick={() => handleCheck(question)}
              >
                {revealed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Checked
                  </>
                ) : (
                  <>
                    <ListChecks className="h-4 w-4" aria-hidden="true" /> Check answer
                  </>
                )}
              </Button>
            </div>
          </Card>
        );
      })}

      <div className="flex justify-end">
        <Button variant="primary" size="md" onClick={() => onGoToTab('quiz')}>
          Next: Quiz <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
