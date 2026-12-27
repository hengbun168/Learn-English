'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  ListChecks,
  RefreshCw,
  RotateCcw,
  Send,
  Shuffle,
  Target,
  Timer,
  XCircle,
  BookOpen,
  Play,
  type LucideIcon,
} from 'lucide-react';
import type { AnswerMap, Certificate, Question, QuizAttempt, QuizDefinition } from '@/types';
import { getQuizById } from '@/data/quizzes';
import { getLevel } from '@/data/curriculum';
import {
  createEmptyAnswers,
  getCorrectAnswerText,
  gradeQuiz,
  isQuestionAnswered,
  type QuizGrade,
} from '@/lib/quiz';
import { playFeedbackSound } from '@/lib/sound';
import { cn, createId, formatDateTime, formatSeconds, sample, shuffle } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { Button, LinkButton } from '@/components/ui/Button';
import {
  Badge,
  Card,
  Notice,
  ProgressBar,
  SectionHeading,
} from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/LoadingState';
import { QuestionCard } from '@/components/ui/QuestionCard';
import { CertificateView } from '@/components/ui/CertificateView';
import { QuizResources } from './QuizResources';

const KIND_LABEL: Record<QuizDefinition['kind'], string> = {
  assessment: 'Level assessment',
  special: 'Special challenge',
};

const CERTIFICATE_NOTE = 'Certificates are local study records saved only in this browser. They are not accredited qualifications and are not verified by any server.';

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Build the question list for a full run, following the quiz rules exactly. */
function buildFullQuestions(target: QuizDefinition): Question[] {
  if (target.questions && target.questions.length > 0) {
    return target.shuffle ? shuffle(target.questions) : [...target.questions];
  }
  const pool = target.pool ?? [];
  return sample(pool, target.randomCount ?? pool.length);
}

type CertificateChange = 'new' | 'upgraded' | 'kept';

interface QuizResultState {
  grade: QuizGrade;
  attempt: QuizAttempt | null;
  passed: boolean;
  certificate: Certificate | null;
  certificateChange: CertificateChange | null;
  saved: boolean;
  isRetry: boolean;
  questions: Question[];
  answers: AnswerMap;
  durationSeconds: number;
}

function Fact({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3', className)}>
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
        <p className="mt-0.5 text-sm font-semibold leading-6 text-ink">{value}</p>
      </div>
    </div>
  );
}

export function QuizRunner({ quizId }: { quizId: string }) {
  const quiz = getQuizById(quizId);
  const { data, hydrated, updateData } = useAcademy();
  const { toast, info } = useToast();
  const { cancel: cancelSpeech } = useSpeech();

  const [phase, setPhase] = useState<'start' | 'running' | 'result'>('start');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [isRetry, setIsRetry] = useState(false);
  const [retryOf, setRetryOf] = useState<string | undefined>(undefined);
  const [result, setResult] = useState<QuizResultState | null>(null);

  const startedAtRef = useRef<number | null>(null);
  const submittingRef = useRef(false);

  // One-second clock while a quiz is running; always derived from a real timestamp.
  useEffect(() => {
    if (phase !== 'running') return;
    const tick = () => {
      if (startedAtRef.current !== null) {
        setElapsed(Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000)));
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  if (!quiz) {
    return (
      <Card className="mx-auto max-w-lg p-6 text-center sm:p-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-muted">
          <ListChecks className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-ink">Quiz not found</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          We could not find a quiz with that address. Head back to the quizzes page to choose an assessment or
          special challenge.
        </p>
        <div className="mt-5 flex justify-center">
          <LinkButton href="/quizzes" variant="primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all quizzes
          </LinkButton>
        </div>
      </Card>
    );
  }

  const kindLabel = KIND_LABEL[quiz.kind];
  const level = quiz.levelId ? getLevel(quiz.levelId) : undefined;
  const poolSize = quiz.pool?.length ?? 0;
  const fixedCount = quiz.questions?.length ?? 0;
  const randomCount = quiz.randomCount !== undefined ? Math.min(quiz.randomCount, poolSize) : poolSize;
  const questionCount = fixedCount > 0 ? fixedCount : randomCount;
  const isRandomFormat = fixedCount === 0;

  /* ------------------------------- Run helpers ------------------------------ */

  const beginRun = (nextQuestions: Question[], options: { retry: boolean; retryOf?: string }) => {
    if (nextQuestions.length === 0) {
      toast('This quiz has no questions available right now.', 'error');
      return;
    }
    cancelSpeech();
    submittingRef.current = false;
    setQuestions(nextQuestions);
    setAnswers(createEmptyAnswers(nextQuestions));
    setIndex(0);
    setElapsed(0);
    startedAtRef.current = Date.now();
    setIsRetry(options.retry);
    setRetryOf(options.retryOf);
    setResult(null);
    setPhase('running');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFull = () => {
    beginRun(buildFullQuestions(quiz), { retry: false });
  };

  const handleRetakeFull = () => {
    beginRun(buildFullQuestions(quiz), { retry: false, retryOf: result?.attempt?.id });
  };

  const handleRetryIncorrect = () => {
    if (!result) return;
    const incorrect = result.grade.incorrectQuestions;
    if (incorrect.length === 0) return;
    beginRun([...incorrect], { retry: true });
  };

  /* -------------------------------- Running -------------------------------- */

  const total = questions.length;
  const safeIndex = Math.min(Math.max(index, 0), Math.max(total - 1, 0));
  const currentQuestion = questions[safeIndex];
  const currentValue = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredFlags = questions.map((question) => isQuestionAnswered(question, answers[question.id]));
  const answeredCount = answeredFlags.filter(Boolean).length;
  const remaining = Math.max(0, total - answeredCount);
  const allAnswered = total > 0 && remaining === 0;

  const handleSubmit = () => {
    if (phase !== 'running' || total === 0 || !allAnswered || submittingRef.current) return;
    if (!isRetry && !hydrated) {
      toast('Your saved data is still loading. Please try again in a moment.', 'error');
      return;
    }

    submittingRef.current = true;
    const grade = gradeQuiz(questions, answers);
    const passed = grade.score >= quiz.passScore;
    const now = Date.now();
    const durationSeconds = Math.max(1, Math.round((now - (startedAtRef.current ?? now)) / 1000));
    const timestamp = new Date(now).toISOString();
    const questionSnapshot = [...questions];
    const answerSnapshot: AnswerMap = { ...answers };
    startedAtRef.current = null;
    cancelSpeech();

    // Practice retry: never written to history or certificates.
    if (isRetry) {
      playFeedbackSound(passed ? 'complete' : 'wrong');
      if (data.settings.notifications.resultToasts) {
        toast(
          `Practice complete: ${grade.score}% (${grade.correct}/${grade.total}). This retry was not saved.`,
          passed ? 'success' : 'info',
        );
      }
      setResult({
        grade,
        attempt: null,
        passed,
        certificate: null,
        certificateChange: null,
        saved: false,
        isRetry: true,
        questions: questionSnapshot,
        answers: answerSnapshot,
        durationSeconds,
      });
      setPhase('result');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const existingCertificates = data.quizzes.certificates;
    const recipientName = data.settings.displayName.trim() || 'Fonzy English Academy Learner';
    const makeReference = () =>
      `FONZY-${createId('ref').replace(/^ref_/, '').replace(/-/g, '').slice(0, 8).toUpperCase()}`;

    let nextCertificates = existingCertificates;
    let savedCertificate: Certificate | null = null;
    let certificateChange: CertificateChange | null = null;

    if (passed) {
      const existing = existingCertificates.find((certificate) => certificate.quizId === quiz.id);
      if (!existing) {
        const created: Certificate = {
          id: createId('certificate'),
          quizId: quiz.id,
          quizTitle: quiz.title,
          kind: quiz.kind,
          ...(quiz.levelId ? { levelId: quiz.levelId } : {}),
          levelLabel: quiz.badgeLabel,
          recipientName,
          score: grade.score,
          issuedAt: timestamp,
          reference: makeReference(),
        };
        nextCertificates = [...existingCertificates, created];
        savedCertificate = created;
        certificateChange = 'new';
      } else if (existing.score < grade.score) {
        const upgraded: Certificate = {
          ...existing,
          score: grade.score,
          issuedAt: timestamp,
          recipientName,
          levelLabel: quiz.badgeLabel,
          reference: makeReference(),
        };
        nextCertificates = existingCertificates.map((certificate) =>
          certificate.id === existing.id ? upgraded : certificate,
        );
        savedCertificate = upgraded;
        certificateChange = 'upgraded';
      } else {
        savedCertificate = existing;
        certificateChange = 'kept';
      }
    }

    const attempt: QuizAttempt = {
      id: createId('attempt'),
      quizId: quiz.id,
      quizTitle: quiz.title,
      kind: quiz.kind,
      ...(quiz.levelId ? { levelId: quiz.levelId } : {}),
      score: grade.score,
      correct: grade.correct,
      total: grade.total,
      passed,
      durationSeconds,
      completedAt: timestamp,
      incorrectQuestions: grade.incorrectQuestions,
      ...(retryOf ? { retryOf } : {}),
    };

    updateData((prev) => ({
      ...prev,
      quizzes: {
        history: [...prev.quizzes.history, attempt],
        certificates: nextCertificates,
      },
    }));

    playFeedbackSound(passed ? 'complete' : 'wrong');
    if (data.settings.notifications.resultToasts) {
      if (passed) {
        const suffix =
          certificateChange === 'upgraded'
            ? 'Your certificate was upgraded.'
            : certificateChange === 'kept'
              ? 'Your existing higher certificate was kept.'
              : 'A local certificate was issued.';
        toast(`Passed with ${grade.score}% — ${suffix}`, 'success');
      } else {
        toast(
          `You scored ${grade.score}% — ${quiz.passScore}% is needed to pass. Review the answers and try again.`,
          'info',
        );
      }
    }

    setResult({
      grade,
      attempt,
      passed,
      certificate: savedCertificate,
      certificateChange,
      saved: true,
      isRetry: false,
      questions: questionSnapshot,
      answers: answerSnapshot,
      durationSeconds,
    });
    setPhase('result');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* --------------------------------- Start --------------------------------- */

  const renderStart = () => (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/quizzes"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All quizzes
      </Link>

      <Card className="overflow-hidden">
        <div className="border-b border-line bg-soft/50 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={quiz.kind === 'assessment' ? 'brand' : 'violet'}>{kindLabel}</Badge>
            <Badge tone="neutral">{quiz.badgeLabel}</Badge>
            {level && (
              <Badge tone="amber">
                {level.cefr} · {level.name}
              </Badge>
            )}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{quiz.title}</h1>
          <p className="mt-2 text-sm leading-7 text-muted sm:text-base">{quiz.description}</p>
        </div>

        <div className="grid gap-3 px-5 py-5 sm:grid-cols-2 sm:px-7">
          <Fact
            icon={ListChecks}
            label="Questions"
            value={
              isRandomFormat
                ? `${questionCount} random questions from a pool of ${poolSize}`
                : `${questionCount} fixed questions`
            }
          />
          <Fact icon={Target} label="Pass score" value={`${quiz.passScore}% or higher`} />
          <Fact
            icon={Shuffle}
            label="Order"
            value={quiz.shuffle ? 'Shuffled for every attempt' : 'Fixed order'}
          />
          <Fact icon={Clock} label="Time limit" value="None — the timer only records your time" />
          {quiz.resources && (
            <Fact
              className="sm:col-span-2"
              icon={quiz.resources.type === 'listening' ? Headphones : BookOpen}
              label={quiz.resources.type === 'listening' ? 'Listening resource' : 'Reading resource'}
              value={`${quiz.resources.title} — shown while you answer${
                quiz.resources.type === 'listening' ? ', with read-aloud playback you can replay' : ''
              }.`}
            />
          )}
        </div>

        <div className="border-t border-line px-5 py-5 sm:px-7">
          <h2 className="text-sm font-bold text-ink">Before you start</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>Answer every question — you can only submit once all questions are answered.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>
                There is no time limit. The timer only measures how long you take for your own record.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Target className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>You need {quiz.passScore}% or higher to pass this quiz.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>
                Passing issues a local certificate stored only in this browser; a better retake upgrades it. A
                failed attempt is saved to history without a certificate.
              </span>
            </li>
          </ul>

          {questionCount === 0 && (
            <Notice tone="warn" className="mt-4">
              This quiz has no questions available right now, so it cannot be started.
            </Notice>
          )}

          <div className="mt-5">
            {!hydrated ? (
              <LoadingState label="Loading quiz…" className="border-0 bg-transparent py-6 shadow-none" />
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button size="lg" onClick={handleStartFull} disabled={questionCount === 0} className="w-full sm:w-auto">
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Start quiz
                </Button>
                <p className="text-xs leading-5 text-muted">
                  {isRandomFormat
                    ? 'A new random set is drawn each time you start.'
                    : 'The same question set is used on each attempt.'}{' '}
                  {CERTIFICATE_NOTE}
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  /* -------------------------------- Running -------------------------------- */

  const renderRunning = () => {
    if (total === 0 || !currentQuestion) {
      return (
        <Card className="mx-auto max-w-xl p-6 text-center sm:p-8">
          <h1 className="text-lg font-bold text-ink">No questions to show</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            This quiz does not have any questions available right now. Please go back and choose another quiz.
          </p>
          <div className="mt-5 flex justify-center">
            <LinkButton href="/quizzes" variant="outline">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to all quizzes
            </LinkButton>
          </div>
        </Card>
      );
    }

    return (
      <div className="mx-auto max-w-3xl space-y-4 sm:space-y-5">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <Link
                href="/quizzes"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-muted transition hover:bg-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Exit
              </Link>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-6 text-ink sm:text-base">{quiz.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge tone={quiz.kind === 'assessment' ? 'brand' : 'violet'}>{kindLabel}</Badge>
                  {level && <Badge tone="neutral">{level.cefr}</Badge>}
                  {isRetry && (
                    <Badge tone="amber">
                      Practice retry: {total} {total === 1 ? 'question' : 'questions'}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-xl bg-soft px-3 py-2 text-sm font-bold tabular-nums text-ink"
              aria-label={`Elapsed time ${formatClock(elapsed)}`}
            >
              <Timer className="h-4 w-4 text-brand-600" aria-hidden="true" />
              {formatClock(elapsed)}
            </span>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted">
              <span>
                Question {safeIndex + 1} of {total}
              </span>
              <span>
                Answered {answeredCount} of {total}
              </span>
            </div>
            <ProgressBar value={total > 0 ? (answeredCount / total) * 100 : 0} tone="brand" label="Quiz progress" />
          </div>
        </Card>

        {isRetry && (
          <Notice tone="info">
            Practice retry: this run is not saved to quiz history and no certificate is issued.
          </Notice>
        )}

        {quiz.resources && <QuizResources resource={quiz.resources} />}

        <Card className="p-5 sm:p-6">
          <QuestionCard
            mode="quiz"
            question={currentQuestion}
            value={currentValue}
            onChange={(value) =>
              setAnswers((prev) => ({
                ...prev,
                [currentQuestion.id]: value,
              }))
            }
            number={safeIndex + 1}
          />
        </Card>

        <Card className="p-4 sm:p-5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Jump to question</p>
          <div
            className="scrollbar-thin mt-2 flex gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Question navigator"
          >
            {questions.map((item, itemIndex) => {
              const answered = answeredFlags[itemIndex];
              const current = itemIndex === safeIndex;
              return (
                <button
                  key={`${item.id}-${itemIndex}`}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Question ${itemIndex + 1}: ${answered ? 'answered' : 'not answered'}${
                    current ? ', current' : ''
                  }`}
                  aria-current={current ? 'step' : undefined}
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                    current
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                      : answered
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'border-line bg-card text-muted hover:border-brand-300 hover:text-ink',
                  )}
                >
                  {itemIndex + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => setIndex((current) => Math.max(0, current - 1))}
              disabled={safeIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setIndex((current) => Math.min(total - 1, current + 1))}
                disabled={safeIndex === total - 1}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              {safeIndex === total - 1 && (
                <Button
                  variant="success"
                  onClick={handleSubmit}
                  disabled={!allAnswered}
                  title={!allAnswered ? 'Answer all questions to submit' : undefined}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit quiz
                </Button>
              )}
            </div>
          </div>

          {!allAnswered ? (
            <p className="mt-3 text-xs font-medium text-muted" role="status">
              Answer all questions to submit ({remaining} {remaining === 1 ? 'question' : 'questions'} remaining).
            </p>
          ) : (
            <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-300" role="status">
              All questions answered.{' '}
              {safeIndex === total - 1 ? 'You are ready to submit.' : 'Go to the last question to submit.'}
            </p>
          )}
        </Card>
      </div>
    );
  };

  /* -------------------------------- Result --------------------------------- */

  const renderResult = (state: QuizResultState) => {
    const { grade, passed, certificate, certificateChange, isRetry: wasRetry } = state;
    const incorrectQuestions = grade.incorrectQuestions;

    let summaryText: string;
    if (wasRetry) {
      summaryText = passed
        ? `You reached the ${quiz.passScore}% pass mark on this practice retry. Keep going — you can now take the full quiz for a saved score.`
        : `You scored ${grade.score}% on this practice retry; the pass mark is ${quiz.passScore}%. Read the explanations below and try the missed questions again when you are ready.`;
    } else if (passed) {
      if (certificateChange === 'new') {
        summaryText = `You met the ${quiz.passScore}% pass mark. This attempt is saved to quiz history and a local certificate has been issued.`;
      } else if (certificateChange === 'upgraded') {
        summaryText = `You met the ${quiz.passScore}% pass mark. This attempt is saved to quiz history and your certificate has been upgraded to ${grade.score}%.`;
      } else if (certificateChange === 'kept') {
        summaryText = `You met the ${quiz.passScore}% pass mark. This attempt is saved to quiz history; your existing certificate (${certificate?.score ?? 0}%) was already equal or higher, so it was kept.`;
      } else {
        summaryText = `You met the ${quiz.passScore}% pass mark. This attempt is saved to quiz history.`;
      }
    } else {
      summaryText = `Not quite this time — you scored ${grade.score}% and need ${quiz.passScore}% to pass. Your attempt was saved to quiz history and no certificate was issued. Review the answers below, then retry only the missed questions or take the full quiz again.`;
    }

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Card className="overflow-hidden">
          <div
            className={cn(
              'px-5 py-6 sm:px-7',
              passed ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : 'bg-soft/70',
            )}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  {kindLabel}
                  {level ? ` · ${level.cefr} ${level.name}` : ''}
                </p>
                <h1 className="mt-1 text-xl font-extrabold text-ink sm:text-2xl">{quiz.title}</h1>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={passed ? 'green' : 'rose'}>
                    {passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {passed ? 'Passed' : 'Not passed'}
                  </Badge>
                  <Badge tone="neutral">
                    {grade.correct} of {grade.total} correct
                  </Badge>
                  <Badge tone="neutral">{formatSeconds(state.durationSeconds)}</Badge>
                  <Badge tone="neutral">Pass mark {quiz.passScore}%</Badge>
                  {wasRetry && <Badge tone="amber">Practice retry</Badge>}
                </div>
              </div>
              <div
                className={cn(
                  'flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-3xl border-2 bg-card shadow-card',
                  passed ? 'border-emerald-400' : 'border-line',
                )}
              >
                <span
                  className={cn(
                    'text-4xl font-extrabold tabular-nums',
                    passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink',
                  )}
                >
                  {grade.score}%
                </span>
                <span className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-muted">Your score</span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-ink">{summaryText}</p>
          </div>
        </Card>

        {wasRetry && (
          <Notice tone="info">
            Practice retry — not saved to quiz history and no certificate is issued.
          </Notice>
        )}

        {passed && certificate && <CertificateView certificate={certificate} />}

        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button onClick={handleRetakeFull}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retake full quiz
            </Button>
            {incorrectQuestions.length > 0 && (
              <Button variant="outline" onClick={handleRetryIncorrect}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Retry incorrect questions ({incorrectQuestions.length})
              </Button>
            )}
            <LinkButton href="/quizzes" variant="ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to all quizzes
            </LinkButton>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted">
            A full retake is saved to quiz history and can upgrade your certificate. Retrying incorrect questions
            is untracked practice — it is never saved and never issues a certificate.
          </p>
        </Card>

        {!passed && incorrectQuestions.length > 0 && (
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-ink">What to review</h2>
                <p className="mt-0.5 text-sm leading-6 text-muted">
                  {incorrectQuestions.length}{' '}
                  {incorrectQuestions.length === 1 ? 'question was' : 'questions were'} not correct on this
                  attempt. Study the correct answers, then retry just these questions or review the full quiz
                  below.
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {incorrectQuestions.map((question, questionIndex) => (
                <li
                  key={`${question.id}-${questionIndex}`}
                  className="rounded-2xl border border-line bg-soft/40 px-4 py-3"
                >
                  <p className="whitespace-pre-line text-sm font-semibold leading-6 text-ink">
                    {questionIndex + 1}. {question.prompt}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-emerald-700 dark:text-emerald-300">
                    <span className="font-semibold">Correct answer:</span> {getCorrectAnswerText(question)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <section aria-label="Review all answers">
          <SectionHeading
            title="Review all answers"
            description="Each question shows your answer, whether it was correct, the correct answer and the explanation."
            className="mb-4"
          />
          <ol className="space-y-4">
            {state.questions.map((question, questionIndex) => (
              <li key={`${question.id}-${questionIndex}`}>
                <Card className="p-5 sm:p-6">
                  <QuestionCard
                    mode="review"
                    question={question}
                    value={state.answers[question.id]}
                    number={questionIndex + 1}
                  />
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <p className="rounded-2xl border border-line bg-soft/50 px-4 py-3 text-xs leading-5 text-muted">
          {CERTIFICATE_NOTE} Completed {formatDateTime(new Date().toISOString())} after{' '}
          {formatSeconds(state.durationSeconds)}.
        </p>
      </div>
    );
  };

  return (
    <div className="pb-6">
      {phase === 'start' && renderStart()}
      {phase === 'running' && renderRunning()}
      {phase === 'result' && (result ? renderResult(result) : renderStart())}
    </div>
  );
}
