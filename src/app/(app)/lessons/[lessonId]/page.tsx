import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_LESSONS, getLessonById, getLevel } from '@/data/curriculum';
import { LessonClient } from './LessonClient';

interface LessonPageProps {
  params: Promise<{ lessonId: string }>;
}

export function generateStaticParams() {
  return ALL_LESSONS.map((lesson) => ({ lessonId: lesson.id }));
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  if (!lesson) {
    return { title: 'Lesson not found' };
  }
  const level = getLevel(lesson.levelId);
  return {
    title: level ? `${lesson.title} — ${level.cefr} ${level.name}` : lesson.title,
    description: lesson.summary,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  if (!lesson) notFound();
  return <LessonClient lessonId={lesson.id} />;
}
