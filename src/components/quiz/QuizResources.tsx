'use client';

import { useEffect, useRef } from 'react';
import { BookOpen, Headphones, Play, Square } from 'lucide-react';
import type { QuizResource } from '@/types';
import { Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { SpeakButton } from '@/components/ui/SpeakButton';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { cn } from '@/lib/utils';

const PLAY_ALL_ID = 'quiz-listening-resource';

/**
 * Reading passage or listening dialogue attached to a quiz. Shown while the learner
 * answers questions so the text/audio can be revisited as often as needed.
 */
export function QuizResources({ resource, className }: { resource: QuizResource; className?: string }) {
  const { supported, speaking, activeId, speak, cancel } = useSpeech();
  const { info } = useToast();
  const isListening = resource.type === 'listening';
  const lines = resource.lines ?? [];
  const allText = lines.map((line) => `${line.speaker}: ${line.text}`).join(' ');
  const playingAll = speaking && activeId === PLAY_ALL_ID;

  const playingRef = useRef(playingAll);
  playingRef.current = playingAll;

  // Stop whole-dialogue playback if the resource leaves the screen.
  useEffect(
    () => () => {
      if (playingRef.current) cancel();
    },
    [cancel],
  );

  const handlePlayAll = () => {
    if (playingAll) {
      cancel();
      return;
    }
    if (!supported) {
      info('Audio is not available in this browser. You can still read the dialogue below.');
      return;
    }
    const started = speak(allText, { id: PLAY_ALL_ID, lang: 'en-US' });
    if (!started) info('There is no dialogue text to play.');
  };

  return (
    <Card className={cn('overflow-hidden', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-soft/60 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            {isListening ? (
              <Headphones className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
              {isListening ? 'Listening resource' : 'Reading resource'}
            </p>
            <h3 className="truncate text-sm font-bold text-ink sm:text-base">{resource.title}</h3>
          </div>
        </div>
        {isListening && (
          <Button
            variant={playingAll ? 'primary' : 'secondary'}
            size="sm"
            onClick={handlePlayAll}
            aria-label={playingAll ? 'Stop playing the dialogue' : 'Play the whole dialogue'}
          >
            {playingAll ? (
              <Square className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            {playingAll ? 'Stop' : 'Play all'}
          </Button>
        )}
      </div>

      <div className="px-4 py-4 sm:px-5">
        {isListening ? (
          lines.length > 0 ? (
            <ul className="scrollbar-thin max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {lines.map((line, lineIndex) => (
                <li
                  key={`${lineIndex}-${line.speaker}-${line.text.slice(0, 24)}`}
                  className="flex items-start gap-3 rounded-xl border border-line bg-card px-3 py-2.5"
                >
                  <span
                    className="mt-0.5 w-16 shrink-0 truncate text-xs font-bold text-brand-700 dark:text-brand-300"
                    title={line.speaker}
                  >
                    {line.speaker}
                  </span>
                  <p className="min-w-0 flex-1 text-sm leading-6 text-ink">{line.text}</p>
                  <SpeakButton
                    text={line.text}
                    label="Play line"
                    iconOnly
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No dialogue lines were provided for this resource.</p>
          )
        ) : (
          <div className="scrollbar-thin max-h-80 overflow-y-auto whitespace-pre-line rounded-xl border border-line bg-soft/40 px-4 py-3 text-sm leading-7 text-ink">
            {resource.text?.trim() || 'No passage text was provided for this resource.'}
          </div>
        )}

        <p className="mt-3 text-xs leading-5 text-muted">
          {isListening
            ? supported
              ? 'Audio uses your browser’s built-in text-to-speech voice. Play each line or the whole dialogue as often as you need.'
              : 'Audio is not available in this browser, but you can still read the dialogue lines above and answer the questions.'
            : 'The passage stays open while you answer the questions. Scroll inside the box to read it again whenever you need.'}
        </p>
      </div>
    </Card>
  );
}
