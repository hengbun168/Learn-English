import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getQuizById, getQuizzes } from '@/data/quizzes';
import { QuizRunner } from '@/components/quiz/QuizRunner';

interface QuizPageProps {
  params: Promise<{ quizId: string }>;
}

export function generateStaticParams() {
  return getQuizzes().map((quiz) => ({ quizId: quiz.id }));
}

export async function generateMetadata({ params }: QuizPageProps): Promise<Metadata> {
  const { quizId } = await params;
  const quiz = getQuizById(quizId);
  if (!quiz) return { title: 'Quiz not found' };
  return {
    title: quiz.title,
    description: quiz.description,
  };
}

export default async function QuizPage({ params }: QuizPageProps) {
  const { quizId } = await params;
  const quiz = getQuizById(quizId);
  if (!quiz) notFound();
  return <QuizRunner quizId={quiz.id} />;
}
