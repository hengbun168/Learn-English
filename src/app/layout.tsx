import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/noto-sans-khmer';
import './globals.css';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { AcademyProvider } from '@/components/providers/AcademyProvider';
import { SpeechProvider } from '@/components/providers/SpeechProvider';

export const metadata: Metadata = {
  title: {
    default: 'Fonzy English Academy — Learn English From Zero. Build Your Future.',
    template: '%s · Fonzy English Academy',
  },
  description:
    'Learn English from Pre-A1 to C2 with clear Khmer explanations, structured lessons, an offline bilingual dictionary, vocabulary, flashcards, grammar, listening, speaking, reading, writing and quizzes.',
  applicationName: 'Fonzy English Academy',
  keywords: ['English', 'Khmer', 'learn English', 'CEFR', 'offline dictionary', 'Fonzy English Academy'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ToastProvider>
          <AcademyProvider>
            <SpeechProvider>{children}</SpeechProvider>
          </AcademyProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
