'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  Shuffle,
  Trophy,
} from 'lucide-react';
import { getQuizzes } from '@/data/quizzes';
import { getLevel } from '@/data/curriculum';
import { cn, formatDateTime, formatSeconds } from '@/lib/utils';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from '@/components/ui/primitives';
import { LinkButton } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { CertificateGallery } from '@/components/quiz/CertificateGallery';

type QuizTab = 'assessments' | 'special' | 'history' | 'certificates';

export default function QuizzesPage() {
  const { data, hydrated } = useAcademy();
  const [activeTab, setActiveTab] = useState<QuizTab>('assessments');

  const allQuizzes = getQuizzes();
  const assessments = allQuizzes.filter((q) => q.kind === 'assessment');
  const specials = allQuizzes.filter((q) => q.kind === 'special');
  const history = [...data.quizzes.history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );
  const certificates = data.quizzes.certificates;

  const getBest = (quizId: string): { score: number; passed: boolean } | null => {
    const attempts = history.filter((item) => item.quizId === quizId);
    if (attempts.length === 0) return null;
    const best = attempts.reduce((max, item) => (item.score > max.score ? item : max), attempts[0]);
    return { score: best.score, passed: attempts.some((a) => a.passed) };
  };

  if (!hydrated) {
    return (
      <div>
        <PageHeader
          eyebrow="Test your skills"
          title="Quizzes & Assessments"
          description="Level assessments from Pre-A1 to C2, special skill challenges and local certificates."
          icon={ClipboardCheck}
        />
        <LoadingState label="Loading quizzes…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Test your skills"
        title="Quizzes & Assessments"
        description="Take random-question assessments for every CEFR level or challenge specific skills. All scoring uses your real answers, and passing earns a printable certificate stored locally."
        icon={ClipboardCheck}
      />

      <Notice tone="info">
        <p className="font-semibold">Local study certificates</p>
        <p className="mt-0.5">
          Score 70% or higher on any assessment or challenge to earn a certificate saved in this browser.
          Certificates are personal study records, not accredited institutional qualifications.
        </p>
      </Notice>

      <Tabs
        items={[
          { id: 'assessments', label: 'Level Assessments', icon: ClipboardCheck, count: assessments.length },
          { id: 'special', label: 'Special Challenges', icon: Trophy, count: specials.length },
          { id: 'history', label: 'Quiz History', icon: History, count: history.length },
          { id: 'certificates', label: 'Certificates', icon: Award, count: certificates.length },
        ]}
        active={activeTab}
        onChange={(id) => setActiveTab(id as QuizTab)}
        ariaLabel="Quiz sections"
      />

      {(activeTab === 'assessments' || activeTab === 'special') && (
        <div className="grid gap-4 md:grid-cols-2">
          {(activeTab === 'assessments' ? assessments : specials).map((quiz) => {
            const best = getBest(quiz.id);
            const level = quiz.levelId ? getLevel(quiz.levelId) : undefined;
            const questionCount = quiz.questions?.length ?? quiz.randomCount ?? quiz.pool?.length ?? 0;

            return (
              <Card
                key={quiz.id}
                className={cn(
                  'flex flex-col p-5 sm:p-6',
                  best?.passed && 'border-emerald-200 dark:border-emerald-900',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={quiz.kind === 'assessment' ? 'brand' : 'violet'}>
                      {level ? `${level.cefr} · ${level.name}` : quiz.badgeLabel}
                    </Badge>
                    {quiz.shuffle && (
                      <Badge tone="neutral">
                        <Shuffle className="h-3 w-3" aria-hidden="true" /> Random
                      </Badge>
                    )}
                  </div>
                  {best && (
                    <Badge tone={best.passed ? 'green' : 'amber'}>
                      {best.passed && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                      Best {best.score}%
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-extrabold text-ink">{quiz.title}</h2>
                <p className="mt-1.5 flex-1 text-sm leading-6 text-muted">{quiz.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted">
                  <span>{questionCount} questions</span>
                  <span>Pass mark: {quiz.passScore}%</span>
                  <span>{quiz.badgeLabel}</span>
                </div>

                <div className="mt-5">
                  <LinkButton
                    href={`/quizzes/${quiz.id}`}
                    variant={best?.passed ? 'outline' : 'primary'}
                    size="md"
                    className="w-full sm:w-auto"
                  >
                    {best ? 'Retake quiz' : 'Start quiz'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </LinkButton>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === 'history' && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-ink">Quiz history</h2>
          {history.length === 0 ? (
            <EmptyState
              icon={History}
              title="No quiz attempts yet"
              description="Complete a level assessment or special challenge and your real scores will appear here."
            />
          ) : (
            <ul className="space-y-3">
              {history.map((attempt) => (
                <li
                  key={attempt.id}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={attempt.passed ? 'green' : 'rose'}>
                        {attempt.passed ? 'Passed' : 'Not passed'} · {attempt.score}%
                      </Badge>
                      <Badge tone="neutral">
                        {attempt.correct} / {attempt.total} correct
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Clock className="h-3 w-3" aria-hidden="true" /> {formatSeconds(attempt.durationSeconds)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-ink">{attempt.quizTitle}</p>
                    <p className="text-xs text-muted">{formatDateTime(attempt.completedAt)}</p>
                  </div>
                  <LinkButton href={`/quizzes/${attempt.quizId}`} variant="outline" size="sm">
                    Retake
                  </LinkButton>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {activeTab === 'certificates' && <CertificateGallery certificates={certificates} />}
    </div>
  );
}
