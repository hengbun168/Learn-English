import type { Metadata } from 'next';
import { DashboardClient } from './DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard',
  description:
    'Your Fonzy English Academy dashboard: continue your next lesson, keep your streak alive, reach your daily goals and see your weekly study activity.',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
