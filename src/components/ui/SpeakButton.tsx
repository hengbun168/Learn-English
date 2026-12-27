'use client';

import { useId } from 'react';
import { Square, Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '@/components/providers/SpeechProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

export function SpeakButton({
  text,
  lang = 'en',
  label = 'Listen',
  iconOnly = false,
  variant = 'secondary',
  size = 'sm',
  className,
  title,
}: {
  text: string;
  lang?: 'en' | 'km';
  label?: string;
  iconOnly?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  title?: string;
}) {
  const id = useId();
  const { supported, speaking, activeId, speak, cancel } = useSpeech();
  const { info } = useToast();
  const active = speaking && activeId === id;

  const handleClick = () => {
    if (active) {
      cancel();
      return;
    }
    if (!supported) {
      info('Audio is not available in this browser. You can still read the text aloud slowly and clearly.');
      return;
    }
    const started = speak(text, { id, lang: lang === 'km' ? 'km-KH' : 'en-US' });
    if (!started) info('There is no text to read aloud, or audio is unavailable in this browser.');
  };

  const accessibleLabel = active ? 'Stop audio' : `${label}: ${text.slice(0, 60)}${text.length > 60 ? '…' : ''}`;
  const icon = active ? (
    <Square className="h-4 w-4" aria-hidden="true" />
  ) : supported ? (
    <Volume2 className="h-4 w-4" aria-hidden="true" />
  ) : (
    <VolumeX className="h-4 w-4" aria-hidden="true" />
  );

  return (
    <Button
      variant={active ? 'primary' : variant}
      size={iconOnly ? 'icon' : size}
      onClick={handleClick}
      className={className}
      aria-label={accessibleLabel}
      title={title ?? (supported ? (active ? 'Stop audio' : 'Read aloud') : 'Speech audio is not supported in this browser')}
    >
      {icon}
      {!iconOnly && <span>{active ? 'Stop' : label}</span>}
    </Button>
  );
}
