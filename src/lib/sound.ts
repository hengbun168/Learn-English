/**
 * Tiny optional interface sounds generated with the Web Audio API.
 * These are beeps only — not pronunciation audio or speech assessment.
 */

let soundEnabled = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

type AudioContextConstructor = typeof AudioContext;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as typeof window & { webkitAudioContext?: AudioContextConstructor };
  const Ctor = window.AudioContext ?? win.webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function playSequence(notes: Array<{ frequency: number; start: number; duration: number }>): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    for (const note of notes) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(note.frequency, now + note.start);
      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.05, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now + note.start);
      oscillator.stop(now + note.start + note.duration + 0.02);
    }
    const closeAfter = Math.max(...notes.map((note) => note.start + note.duration)) + 0.2;
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, closeAfter * 1000);
  } catch {
    // Audio failures are ignored.
  }
}

export type FeedbackSound = 'correct' | 'wrong' | 'complete' | 'flip';

export function playFeedbackSound(kind: FeedbackSound): void {
  switch (kind) {
    case 'correct':
      playSequence([
        { frequency: 660, start: 0, duration: 0.1 },
        { frequency: 880, start: 0.1, duration: 0.14 },
      ]);
      break;
    case 'wrong':
      playSequence([{ frequency: 220, start: 0, duration: 0.2 }]);
      break;
    case 'complete':
      playSequence([
        { frequency: 523, start: 0, duration: 0.12 },
        { frequency: 659, start: 0.12, duration: 0.12 },
        { frequency: 784, start: 0.24, duration: 0.2 },
      ]);
      break;
    case 'flip':
      playSequence([{ frequency: 440, start: 0, duration: 0.06 }]);
      break;
  }
}
