import type { FaqItem } from '@/types';

/** Honest answers about how the academy works. */
export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Does the translator use AI or an online translation service?',
    answer:
      'No. The translator is an offline dictionary: it checks for exact phrases first, then individual dictionary words, using entries built into the site plus any custom entries you add. Words it does not know are kept unchanged and clearly flagged, so it never pretends to give a full sentence translation when it cannot. It is a study aid, not a replacement for a human translator.',
  },
  {
    question: 'Where is my progress and vocabulary saved?',
    answer:
      'Everything you do — lesson progress, quiz history, certificates, flashcard schedule, translator history and custom entries — is saved only in your browser’s LocalStorage on this device. Nothing is sent to a server. That also means your progress does not sync to other devices or browsers, and clearing your browser data will erase it, so export a backup from Settings now and then.',
  },
  {
    question: 'Do I need an account or an internet connection to study?',
    answer:
      'There is no login, no account, no database and no backend. All lessons, grammar explanations, reading passages, exercises and quizzes are part of the site itself, so once a page has loaded you can study without a network connection. Text-to-speech voices depend on your operating system and browser, and they usually work offline.',
  },
  {
    question: 'Why can’t I hear the audio, or why doesn’t speech practice work on my device?',
    answer:
      'Audio uses your browser’s built-in Web Speech API. Available English voices differ by browser and operating system, and some browsers offer none at all. If no voice is available, the app shows a clear message and you can still read every word aloud yourself. Speech recognition is also limited to certain browsers (often Chrome or Edge) and microphones; when it is unavailable, the app says so honestly and never invents a pronunciation score.',
  },
  {
    question: 'Are the certificates official or recognised by employers or universities?',
    answer:
      'No. Certificates are issued locally by this app as a record of your study when you pass a quiz with 70% or more. They are stored only in this browser, use a local reference code and are not accredited or verified by any institution. You can print them for your own motivation, but they are not a substitute for an official exam such as IELTS or a recognised CEFR test.',
  },
  {
    question: 'Does the writing checker correct all my mistakes?',
    answer:
      'No, and it does not claim to. The writing review is rule-based: it checks measurable things such as word count, sentence count, capital letters, ending punctuation, spacing, a short list of common misspellings and whether your text includes the task’s required parts. It cannot judge meaning, tone, style or subtle grammar, so treat it as a first pass and not as professional proofreading.',
  },
  {
    question: 'Is everything free? What is the catch?',
    answer:
      'Every feature you see is free to use. The academy does not depend on paid AI services, advertising networks or data brokers, so there is nothing to upsell and no personal data to collect. The trade-off is that features are intentionally simple and transparent: an offline dictionary instead of machine translation, rule-based writing feedback instead of an essay grader, and local certificates instead of verified credentials.',
  },
  {
    question: 'Why does a translation say “Some words are not available in the offline dictionary yet”?',
    answer:
      'That message appears when your text contains a word or phrase that is not in the built-in dictionary. The translator keeps the unknown word in its original language so the output is never misleading, translates what it can, and marks the result as partial. You can add your own English–Khmer entries in the Translator to improve future results on this device.',
  },
];
