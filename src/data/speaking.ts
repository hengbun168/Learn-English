import type { SpeakingPhrase } from '@/types';

/** Speaking phrases from Pre-A1 to C1 for read-aloud and speech practice. */
export const SPEAKING_PHRASES: SpeakingPhrase[] = [
  {
    id: 'speaking-greeting',
    text: 'Hello! Good morning. How are you?',
    translationKm: 'សូស្តី! អរុណសួស្តី។ អ្នកសុខសប្បាយទេ?',
    level: 'pre-a1',
    focus: 'Greetings',
    tip: 'Say “How are you?” with a rising tone at the end. Stress “morning” — GOOD MOR-ning.',
  },
  {
    id: 'speaking-introduction',
    text: 'My name is Sokha. Nice to meet you.',
    translationKm: 'ខ្ញុំឈ្មោះសុខា។ រីករាយដែលបានស្គាល់អ្នក។',
    tip: 'Link “nice to” smoothly: /naɪs tə/. Stress “NAME” and “MEET”.',
    level: 'pre-a1',
    focus: 'Introducing yourself',
  },
  {
    id: 'speaking-order-food',
    text: 'Can I have a bowl of noodles and a glass of water, please?',
    translationKm: 'សូមឱ្យខ្ញុំនូវចានមី និងទឹកមួយកែវបានទេ?',
    level: 'a1',
    focus: 'Ordering food politely',
    tip: 'Keep “Can I have…” flowing as one group, then pause slightly before “and a glass of water”. End with a polite rising “please”.',
  },
  {
    id: 'speaking-ask-directions',
    text: 'Excuse me, where is the nearest bus stop?',
    translationKm: 'សុំទោស តើចំណតរថយន្តក្រុងជិតបំផុតនៅឯណា?',
    level: 'a1',
    focus: 'Asking for directions',
    tip: 'Stress “NEAREST” and “BUS STOP”. Start with “Excuse me” (/ɪkˈskjuːz miː/) to sound polite.',
  },
  {
    id: 'speaking-shopping',
    text: 'How much is this jacket? Do you have it in a larger size?',
    translationKm: 'អាវហ្សាក់ឃ្លុបនេះតម្លៃប៉ុន្មាន? តើមានទំហំធំជាងនេះទេ?',
    level: 'a2',
    focus: 'Shopping and asking about size',
    tip: 'Stress “HOW MUCH” and “LARGER”. Pronounce “jacket” as /ˈdʒækɪt/ — two short syllables.',
  },
  {
    id: 'speaking-appointment',
    text: 'I’d like to make an appointment with the dentist for Thursday morning.',
    translationKm: 'ខ្ញុំចង់កក់ណាត់ជួបពេទ្យធ្មេញនៅព្រឹកថ្ងៃព្រហស្បតិ៍។',
    level: 'a2',
    focus: 'Making an appointment',
    tip: 'Blend “I’d like to” into /aɪd laɪk tə/. Stress the key information: “APPOINTMENT”, “DENTIST”, “THURSDAY”.',
  },
  {
    id: 'speaking-opinion',
    text: 'In my opinion, learning English opens the door to better jobs.',
    translationKm: 'តាមមតិខ្ញុំ ការរៀនភាសាអង់គ្លេសបើកទ្វារទៅរកការងារប្រសើរជាង។',
    level: 'b1',
    focus: 'Giving opinions',
    tip: 'Pause after “In my opinion,”. Stress the content words: “ENGLISH”, “OPENS”, “BETTER JOBS”.',
  },
  {
    id: 'speaking-job-interview',
    text: 'I have two years of experience in customer service, and I enjoy working in a team.',
    translationKm: 'ខ្ញុំមានបទពិសោធន៍ពីរឆ្នាំក្នុងសេវាអតិថិជន ហើយខ្ញុំចូលចិត្តធ្វើការជាក្រុម។',
    level: 'b1',
    focus: 'Job interviews',
    tip: 'Keep a steady, confident pace. Slightly stress “TWO YEARS”, “EXPERIENCE” and “TEAM”. Breathe at the comma.',
  },
  {
    id: 'speaking-negotiation',
    text: 'We would be happy to meet your deadline if we could agree on a longer payment period.',
    translationKm: 'យើងនឹងរីករាយក្នុងការបំពេញតាមកាលកំណត់របស់អ្នក ប្រសិនបើយើងអាចឯកភាពលើរយៈពេលទូទាត់ប្រាក់វែងជាងនេះ។',
    level: 'b2',
    focus: 'Negotiation with polite conditionals',
    tip: 'Use a calm, falling tone at the end. Stress “DEADLINE” and “LONGER PAYMENT PERIOD”. Link “would be” → /wʊd bi/.',
  },
  {
    id: 'speaking-presentation',
    text: 'Today I’d like to outline three key reasons why our team should invest in staff training.',
    translationKm: 'ថ្ងៃនេះ ខ្ញុំចង់បង្ហាញហេតុផលសំខាន់បីយ៉ាង ដែលក្រុមរបស់យើងគួរវិនិយោគលើការបណ្តុះបណ្តាលបុគ្គលិក។',
    level: 'b2',
    focus: 'Presentations',
    tip: 'Pause after “Today” and before “three key reasons”. Slightly stress “THREE”, “KEY” and “STAFF TRAINING”.',
  },
  {
    id: 'speaking-diplomatic',
    text: 'I appreciate your concern, and I’d like to suggest an approach that addresses both sides.',
    translationKm: 'ខ្ញុំយល់គុណតម្លៃនៃការព្រួយបារម្ភរបស់អ្នក ហើយខ្ញុំចង់ស្នើវិធីសាស្ត្រមួយដែលដោះស្រាយបានទាំងសងខាង។',
    level: 'c1',
    focus: 'Diplomatic language',
    tip: 'Soften the message with a warm tone on “appreciate”. Pause at the comma, then stress “APPROACH” and “BOTH SIDES”.',
  },
  {
    id: 'speaking-nuanced-disagreement',
    text: 'Although the proposal has some merits, I’m not entirely convinced it’s cost-effective in the long run.',
    translationKm: 'ទោះបីជាសំណើនេះមានចំណុចល្អខ្លះក៏ដោយ ក៏ខ្ញុំមិនទាន់ជឿជាក់ទាំងស្រុងថាវាចំណេញថ្លៃក្នុងរយៈពេលវែងនោះទេ។',
    level: 'c1',
    focus: 'Nuanced disagreement',
    tip: 'Contrast the two halves: a slight rise on “merits”, then a measured fall on “long run”. Stress “NOT ENTIRELY CONVINCED” and “COST-EFFECTIVE”.',
  },
];

export const SPEAKING_BY_ID: Record<string, SpeakingPhrase> = Object.fromEntries(
  SPEAKING_PHRASES.map((phrase) => [phrase.id, phrase]),
);

export function getSpeakingPhrase(id: string): SpeakingPhrase | undefined {
  return SPEAKING_BY_ID[id];
}
