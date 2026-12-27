'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, RotateCcw, Trophy } from 'lucide-react';
import type { AnswerMap, AnswerValue, Lesson } from '@/types';
import { Badge, Card, ProgressBar } from '@/components/ui/primitives';
import { Button, LinkButton } from '@/components/ui/Button';
import { QuestionCard } from '@/components/ui/QuestionCard';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { createEmptyAnswers, gradeQuiz, isQuestionAnswered, type QuizGrade } from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { cn, percentage } from '@/lib/utils';
import type { LessonTabId } from './LessonStudyTabs';

const QUIZ_PASS_SCORE = 70;

export function LessonQuizTab({
  lesson,
  nextLesson,
  isComplete,
  bestScore,
  onMarkComplete,
  onGoToTab,
}: {
  lesson: Lesson;
  nextLesson: Lesson | null;
  isComplete: boolean;
  bestScore: number | undefined;
  onMarkComplete: () => void;
  onGoToTab: (tab: LessonTabId) => void;
}) {
  const { data, updateData } = useAcademy();
  const { success, info } = useToast();

  const [quizAnswers, setQuizAnswers] = useState<AnswerMap>(() => createEmptyAnswers(lesson.quiz));
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizGrade, setQuizGrade] = useState<QuizGrade | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const totalQuestions = lesson.quiz.length;
  const answeredCount = lesson.quiz.filter((question) =>
    isQuestionAnswered(question, quizAnswers[question.id]),
  ).length;
  const allAnswered = totalQuestions > 0 && answeredCount === totalQuestions;
  const passed = quizGrade !== null && quizGrade.score >= QUIZ_PASS_SCORE;

  useEffect(() => {
    if (!quizSubmitted) return;
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [quizSubmitted]);

  const handleAnswer = (questionId: string, value: AnswerValue | undefined) => {
    if (quizSubmitted) return;
    setQuizAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const handleSubmit = () => {
    if (quizSubmitted || !allAnswered) return;
    const grade = gradeQuiz(lesson.quiz, quizAnswers);
    const didPass = grade.score >= QUIZ_PASS_SCORE;
    const wasComplete = Boolean(data.progress.completedLessons[lesson.id]);
    const nowIso = new Date().toISOString();

    setQuizGrade(grade);
    setQuizSubmitted(true);

    updateData((current) => {
      const existing = current.progress.completedLessons[lesson.id];
      const nextBestScore = Math.max(existing?.bestScore ?? 0, grade.score);
      const nextCompletedLessons = { ...current.progress.completedLessons };
      if (didPass) {
        nextCompletedLessons[lesson.id] = {
          completedAt: existing?.completedAt ?? nowIso,
          bestScore: nextBestScore,
        };
      } else if (existing) {
        nextCompletedLessons[lesson.id] = {
          completedAt: existing.completedAt,
          bestScore: nextBestScore,
        };
      }
      return {
        ...current,
        progress: {
          ...current.progress,
          lastLessonId: lesson.id,
          completedLessons: nextCompletedLessons,
        },
      };
    });

    playFeedbackSound(didPass ? 'complete' : 'wrong');
    if (didPass) {
      success(
        wasComplete
          ? `Quiz passed with ${grade.score}% — your best score is saved.`
          : `Quiz passed with ${grade.score}% — this lesson is now marked complete.`,
      );
    } else {
      info(
        `You scored ${grade.score}%. You need ${QUIZ_PASS_SCORE}% to pass — review the explanations and try again.`,
      );
    }
  };

  const handleRetake = () => {
    setQuizAnswers(createEmptyAnswers(lesson.quiz));
    setQuizSubmitted(false);
    setQuizGrade(null);
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">Lesson quiz</h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
                Answer all {totalQuestions} questions, then submit to see your score. Score {QUIZ_PASS_SCORE}% or higher to
                pass and mark this lesson complete.
              </p>
            </div>
          </div>
          <Badge tone={quizSubmitted ? (passed ? 'green' : 'amber') : 'brand'} className="self-start">
            {answeredCount} of {totalQuestions} answered
          </Badge>
        </div>
        <ProgressBar
          className="mt-4"
          value={percentage(answeredCount, totalQuestions)}
          tone={quizSubmitted ? (passed ? 'green' : 'amber') : 'brand'}
          label={quizSubmitted ? 'Quiz submitted' : 'Quiz progress'}
          showValue
        />
      </Card>

      {quizSubmitted && quizGrade && (
        <div ref={resultRef}>
          <Card
            className={cn(
              'p-5 sm:p-6',
              passed
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/40'
                : 'border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/40',
            )}
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white',
                    passed ? 'bg-emerald-600' : 'bg-amber-500',
                  )}
                >
                  {passed ? (
                    <Trophy className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <RotateCcw className="h-6 w-6" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p
                    className={cn(
                      'text-xs font-bold uppercase tracking-wide',
                      passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300',
                    )}
                  >
                    {passed ? 'Quiz passed' : 'Not passed yet'}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-ink">{quizGrade.score}%</p>
                  <p className="mt-1 text-sm text-muted">
                    {quizGrade.correct} of {quizGrade.total} correct · Pass mark {QUIZ_PASS_SCORE}%
                    {typeof bestScore === 'number' ? ` · Best score ${bestScore}%` : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {passed && nextLesson && (
                  <LinkButton href={`/lessons/${nextLesson.id}`} variant="primary" size="md">
                    Next lesson <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </LinkButton>
                )}
                <Button variant={passed ? 'outline' : 'primary'} size="md" onClick={handleRetake}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retake quiz
                </Button>
                {!passed && (
                  <Button variant="outline" size="md" onClick={() => onGoToTab('explanation')}>
                    Review explanation
                  </Button>
                )}
                {!passed && !isComplete && (
                  <Button variant="ghost" size="md" onClick={onMarkComplete}>
                    Mark lesson complete
                  </Button>
                )}
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-ink/80">
              {passed
                ? 'Well done! Your quiz result has been saved and this lesson is marked complete.'
                : `You need ${QUIZ_PASS_SCORE}% to pass. Read the explanations under each question below, review the lesson tabs, then retake the quiz when you are ready.`}
            </p>
          </Card>
        </div>
      )}

      {lesson.quiz.map((question, index) => (
        <Card key={question.id} className="p-5 sm:p-6">
          <QuestionCard
            question={question}
            value={quizAnswers[question.id]}
            onChange={(value) => handleAnswer(question.id, value)}
            mode={quizSubmitted ? 'review' : 'quiz'}
            number={index + 1}
          />
        </Card>
      ))}

      {totalQuestions > 0 && (
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted" role="status">
            {quizSubmitted
              ? 'Review the answers above, or retake the quiz to try again.'
              : allAnswered
                ? 'All questions answered — you are ready to submit.'
                : `Answer every question to submit (${answeredCount} of ${totalQuestions} answered).`}
          </p>
          {!quizSubmitted && (
            <Button variant="primary" size="lg" onClick={handleSubmit} disabled={!allAnswered}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Submit quiz
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
