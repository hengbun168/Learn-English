import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LEVELS, getLevel } from '@/data/curriculum';
import { LevelDetailClient } from './LevelDetailClient';

interface LevelPageProps {
  params: Promise<{ levelId: string }>;
}

export function generateStaticParams() {
  return LEVELS.map((level) => ({ levelId: level.id }));
}

export async function generateMetadata({ params }: LevelPageProps): Promise<Metadata> {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) {
    return { title: 'Level not found' };
  }
  return {
    title: `${level.cefr} ${level.name} — Learning Path`,
    description: level.description,
  };
}

export default async function LevelPage({ params }: LevelPageProps) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();
  return <LevelDetailClient levelId={level.id} />;
}
