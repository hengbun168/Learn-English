import type { WritingExercise } from '@/types';

/**
 * Writing exercises from pre-A1 to C1.
 * Each exercise is reviewed by the rule-based checker in `@/lib/writing`, which
 * only verifies measurable features (counts, punctuation, task requirements) —
 * it is not professional proofreading.
 */
export const WRITING_EXERCISES: WritingExercise[] = [
  {
    id: 'writing-alphabet',
    type: 'alphabet',
    title: 'The English Alphabet',
    titleKm: 'អក្សរអង់គ្លេស',
    level: 'pre-a1',
    instructions: 'Type the 26 English letters in order from A to Z, using lowercase letters.',
    instructionsKm: 'វាយអក្សរអង់គ្លេសទាំង ២៦ តួតាមលំដាប់ពី A ដល់ Z ដោយប្រើអក្សរតូច។',
    prompt: 'A B C … Z',
    hint: 'There are 26 letters: five vowels (a, e, i, o, u) and 21 consonants.',
    expectedAnswer: 'abcdefghijklmnopqrstuvwxyz',
    acceptedAnswers: ['a b c d e f g h i j k l m n o p q r s t u v w x y z'],
    modelAnswer: 'abcdefghijklmnopqrstuvwxyz',
    checklist: [
      'Say the alphabet aloud while you type.',
      'Count the letters: there should be 26.',
      'Remember the order of the tricky group: … l, m, n, o, p …',
    ],
  },
  {
    id: 'writing-spelling-basics',
    type: 'spelling',
    title: 'Spelling: First Words',
    titleKm: 'អក្ខរាវិរុទ្ធ៖ ពាក្យដំបូង',
    level: 'pre-a1',
    instructions:
      'Write the English word for each Khmer word: ១) ទឹក ២) ផ្ទះ ៣) សាលារៀន. Write the three English words in order, separated by spaces.',
    instructionsKm:
      'សរសេរពាក្យអង់គ្លេសសម្រាប់ពាក្យខ្មែរនីមួយៗ៖ ១) ទឹក ២) ផ្ទះ ៣) សាលារៀន។ សរសេរពាក្យអង់គ្លេសទាំងបីតាមលំដាប់ ដោយដាក់ចន្លោះរវាងពាក្យ។',
    prompt: 'ទឹក = ?   ផ្ទះ = ?   សាលារៀន = ?',
    hint: 'The words begin with w…, h… and s…. Write only the three English words: e.g. “apple banana rice”.',
    expectedAnswer: 'water house school',
    acceptedAnswers: ['water, house, school', 'water; house; school'],
    modelAnswer: 'water house school',
    checklist: [
      'Check each letter, not just the first one: w-a-t-e-r.',
      '“School” starts with the letters s-c-h.',
      'Write the words in the same order as the Khmer words.',
    ],
  },
  {
    id: 'writing-spelling-common',
    type: 'spelling',
    title: 'Spelling: Commonly Misspelled Words',
    titleKm: 'អក្ខរាវិរុទ្ធ៖ ពាក្យដែលងាយសរសេរខុស',
    level: 'a2',
    instructions:
      'Complete and write the three words correctly, in order: 1) bec__se (ព្រោះ) 2) fre__d (មិត្ត) 3) beau__ful (ស្រស់ស្អាត). Write only the three complete words, separated by spaces.',
    instructionsKm:
      'បំពេញ និងសរសេរពាក្យទាំងបីឱ្យត្រឹមត្រូវតាមលំដាប់៖ 1) bec__se (ព្រោះ) 2) fre__d (មិត្ត) 3) beau__ful (ស្រស់ស្អាត)។ សរសេរតែពាក្យពេញលេញទាំងបី ដោយដាក់ចន្លោះរវាងពាក្យ។',
    prompt: 'bec__se   fre__d   beau__ful',
    hint: 'Listen to each word: be-cause, fri-end, beau-ti-ful. The missing letters are “au”, “i” and “ti”.',
    expectedAnswer: 'because friend beautiful',
    acceptedAnswers: ['because, friend, beautiful', 'because; friend; beautiful'],
    modelAnswer: 'because friend beautiful',
    checklist: [
      '“Because” has “au” after c: b-e-c-a-u-s-e.',
      '“Friend” has “ie”: f-r-i-e-n-d.',
      '“Beautiful” has “eau” then “ti”: b-e-a-u-t-i-f-u-l.',
    ],
  },
  {
    id: 'writing-about-myself',
    type: 'sentence',
    title: 'Introduce Yourself',
    titleKm: 'ណែនាំខ្លួនអ្នក',
    level: 'a1',
    instructions:
      'Write 2–3 simple sentences about yourself (10–40 words). Include your name, where you are from, and what you do — work or study.',
    instructionsKm:
      'សរសេរប្រយោគសាមញ្ញ ២–៣ អំពីខ្លួនអ្នក (១០–៤០ ពាក្យ)។ បញ្ចូលឈ្មោះ ទីកន្លែងដើមកំណើត និងអ្វីដែលអ្នកធ្វើ — ការងារ ឬការសិក្សា។',
    prompt: 'My name is… I am from… I am a… / I study… / I work…',
    hint: 'Use the present simple: “My name is…”, “I am from…”, “I am a student.”',
    minWords: 10,
    maxWords: 40,
    minSentences: 2,
    requirements: [
      {
        label: 'Introduces your name (e.g. “My name is…” or “I am…”)',
        patterns: [/\bmy name is\b/i, /\bi am\b/i, /\bi['’]m\b/i],
      },
      {
        label: 'Mentions where you are from (e.g. “I am from…” or “I come from…”)',
        patterns: [/\b(i am|i['’]m|i come) from\s+[a-z]/i],
      },
      {
        label: 'Says what you do — work or study (e.g. “I am a student” or “I work…”)',
        patterns: [
          /\bi\s+(am|['’]m)\s+a(n)?\s+[a-z]+/i,
          /\bi\s+(study|work|teach|farm|run|manage|help)\b/i,
        ],
      },
    ],
    modelAnswer: 'My name is Dara. I am from Battambang. I am a student.',
    checklist: [
      'Capital letter at the start of every sentence.',
      'Full stop at the end of every sentence.',
      'Check the spelling of your hometown in English.',
    ],
  },
  {
    id: 'writing-last-weekend',
    type: 'grammar',
    title: 'What Did You Do Last Weekend?',
    titleKm: 'តើអ្នកបានធ្វើអ្វីចុងសប្តាហ៍មុន?',
    level: 'a2',
    instructions:
      'Write 3–4 sentences about what you did last weekend (20–70 words). Use the past simple and include at least two different past verbs.',
    instructionsKm:
      'សរសេរប្រយោគ ៣–៤ អំពីអ្វីដែលអ្នកបានធ្វើចុងសប្តាហ៍មុន (២០–៧០ ពាក្យ)។ ប្រើអតីតកាលសាមញ្ញ ហើយបញ្ចូលកិរិយាស័ព្ទអតីតកាលពីរផ្សេងគ្នាយ៉ាងតិច។',
    prompt: 'Last weekend, I…',
    hint: 'Irregular verbs: go → went, eat → ate, see → saw, buy → bought, have → had, do → did.',
    minWords: 20,
    maxWords: 70,
    minSentences: 3,
    requirements: [
      {
        label: 'Uses a past time expression (e.g. “last weekend”, “yesterday”, “on Saturday”, “two days ago”)',
        patterns: [
          /\blast (weekend|night|week|month|year|saturday|sunday|monday|tuesday|wednesday|thursday|friday)\b/i,
          /\byesterday\b/i,
          /\b(on|at)\s+(saturday|sunday|monday|tuesday|wednesday|thursday|friday)\b/i,
          /\b\w+\s+(days?|weeks?|months?|years?)\s+ago\b/i,
        ],
      },
      {
        label: 'Uses past-simple verbs (e.g. went, visited, played, cooked, didn’t)',
        patterns: [
          /\b(went|visited|played|watched|ate|cooked|studied|cleaned|met|saw|bought|had|did|took|made|walked|listened|helped|talked|danced|sang|wrote|drew|ran|swam|rode|drove|slept|sat|told|gave|got|came|felt|found|left|spent|sent|built|taught|thought|brought|caught|stayed|was|were)\b/i,
        ],
      },
      {
        label: 'Links ideas or events (e.g. “then”, “after that”, “and”, “but”, “because”)',
        patterns: [/\b(then|after that|afterwards|later|finally|and|but|because|so|also)\b/i],
      },
    ],
    modelAnswer:
      'Last weekend, I visited my grandmother in the countryside. In the morning, we cooked breakfast together. Then I helped her in the garden. In the evening, I watched a film with my family.',
    checklist: [
      'Use past simple for finished actions.',
      'Check irregular verbs: go → went, have → had, see → saw.',
      'Use time words like “In the morning” and “Then” to show the order.',
      'Do not use “was” or “were” with a base verb: “I was watched” is wrong.',
    ],
  },
  {
    id: 'writing-opinion-primary-english',
    type: 'paragraph',
    title: 'Should Children Learn English Early?',
    titleKm: 'តើកុមារគួររៀនអង់គ្លេសតាំងពីតូចទេ?',
    level: 'b1',
    instructions:
      'Write one paragraph (50–80 words) giving your opinion: should all children learn English from primary school? Give at least one reason and one example, and use linking words.',
    instructionsKm:
      'សរសេរកថាខណ្ឌមួយ (៥០–៨០ ពាក្យ) បង្ហាញមតិរបស់អ្នក៖ តើកុមារទាំងអស់គួររៀនភាសាអង់គ្លេសតាំងពីបឋមសិក្សាទេ? ផ្តល់ហេតុផលយ៉ាងតិចមួយ និងឧទាហរណ៍មួយ ហើយប្រើពាក្យភ្ជាប់ប្រយោគ។',
    prompt: 'In my opinion, children should / should not learn English from primary school because…',
    hint: 'Use “In my opinion…”, “because…”, “For example…” and “However,” to organise your paragraph.',
    minWords: 50,
    maxWords: 85,
    minSentences: 4,
    requirements: [
      {
        label: 'States a clear opinion (e.g. “I think”, “In my opinion”, “I believe”)',
        patterns: [
          /\bi (think|believe|feel|agree|disagree)\b/i,
          /\bin my opinion\b/i,
          /\bfrom my (point of view|perspective)\b/i,
        ],
      },
      {
        label: 'Gives a reason using “because”, “since” or “as”',
        patterns: [/\b(because|since|as)\b/i],
      },
      {
        label: 'Gives an example using “for example”, “for instance” or “such as”',
        patterns: [/\bfor example\b/i, /\bfor instance\b/i, /\bsuch as\b/i],
      },
      {
        label: 'Uses a linking word to add or contrast (also, however, moreover, in addition, but)',
        patterns: [/\b(also|however|moreover|in addition|furthermore|but|on the other hand)\b/i],
      },
    ],
    modelAnswer:
      'In my opinion, children should start learning English in primary school. Young children learn languages quickly because their brains are still developing. For example, my little cousin learned to sing English songs in just a few months. However, classes should be fun and full of games, not exams. This helps children build confidence early.',
    checklist: [
      'State your opinion in the first sentence.',
      'Support your opinion with a reason and a real or realistic example.',
      'Use linking words: because, for example, however.',
      'Keep to one clear paragraph with one main idea.',
    ],
  },
  {
    id: 'writing-finish-the-story',
    type: 'story',
    title: 'Finish the Story',
    titleKm: 'បញ្ចប់រឿង',
    level: 'b2',
    instructions:
      'Write a short story (80–120 words) that begins with the sentence below. Use past tenses, include a problem, and show how it is resolved.',
    instructionsKm:
      'សរសេររឿងខ្លីមួយ (៨០–១២០ ពាក្យ) ដែលចាប់ផ្តើមដោយប្រយោគខាងក្រោម។ ប្រើអតីតកាល បញ្ចូលបញ្ហាមួយ ហើយបង្ហាញពីរបៀបដែលវាត្រូវបានដោះស្រាយ។',
    prompt: 'It was raining heavily when Sopheak knocked on the door of the small guesthouse…',
    hint: 'Set the scene with the past continuous (was raining, was waiting), then use the past simple for the events. Use time linkers: while, suddenly, in the end.',
    minWords: 80,
    maxWords: 125,
    minSentences: 5,
    requirements: [
      {
        label: 'Begins with the given sentence or clearly refers to it (“It was raining…” / “knocked on the door”)',
        patterns: [/^it was raining/i, /\bknocked on the door\b/i],
      },
      {
        label: 'Uses the past continuous to set the scene (was/were + verb-ing)',
        patterns: [/\b(was|were)\s+[a-z]+ing\b/i],
      },
      {
        label: 'Uses a time or sequence linker (while, when, suddenly, then, later, in the end, finally)',
        patterns: [/\b(while|when|suddenly|then|later|in the end|finally|after|before|at last)\b/i],
      },
      {
        label: 'Shows a problem or difficulty (but, however, unfortunately, nobody, couldn’t, worried, lost)',
        patterns: [
          /\b(but|however|unfortunately|problem|trouble|couldn['’]t|could not|no one|nobody|lost|worried|afraid|too late|missed)\b/i,
        ],
      },
      {
        label: 'Shows a resolution or ending (in the end, finally, at last, decided, realised, never forgot)',
        patterns: [
          /\b(in the end|finally|at last|from that day|decided|realised|realized|never forgot|that was how|from then on)\b/i,
        ],
      },
    ],
    modelAnswer:
      'It was raining heavily when Sopheak knocked on the door of the small guesthouse. Nobody answered, and the lights were off. While he was waiting under the roof, he noticed a note on the door: “Back in ten minutes.” Unfortunately, the last bus had already left, so he could not go anywhere else. He sat down and watched the rain falling on the empty street. Suddenly, an old woman opened the gate and invited him inside. In the end, she gave him hot tea and a warm room for the night. Sopheak never forgot her kindness.',
    checklist: [
      'Start with the exact opening sentence.',
      'Use past continuous for the background and past simple for the main events.',
      'Include a clear problem and how it is solved.',
      'Check that every sentence begins with a capital letter and ends with punctuation.',
    ],
  },
  {
    id: 'writing-formal-email',
    type: 'email',
    title: 'A Formal Email to a Language School',
    titleKm: 'អ៊ីមែលផ្លូវការទៅសាលាភាសា',
    level: 'b2',
    instructions:
      'Write a formal email (60–110 words) to a language school asking about evening English courses. Ask at least two questions and end with a polite closing.',
    instructionsKm:
      'សរសេរអ៊ីមែលផ្លូវការ (៦០–១១០ ពាក្យ) ទៅសាលាភាសាមួយ ដើម្បីសួរអំពីវគ្គភាសាអង់គ្លេសពេលល្ងាច។ សួរយ៉ាងតិចពីរសំណួរ ហើយបញ្ចប់ដោយពាក្យគោរពផ្លូវការ។',
    prompt: 'Dear Sir or Madam, I am writing to ask about…',
    hint: 'Formal emails often start with “Dear Sir or Madam,” or “Dear Mr Chan,” and end with “Kind regards,” or “Yours faithfully,”.',
    minWords: 60,
    maxWords: 115,
    minSentences: 4,
    requirements: [
      {
        label: 'Opens with a formal greeting (“Dear …”)',
        patterns: [/^dear\b/i],
      },
      {
        label: 'States the purpose formally (“I am writing to…”, “I would like to…”)',
        patterns: [
          /\bi am writing (to|regarding|about|in order to)\b/i,
          /\bi would like to (ask|know|find out|enquire|inquire|enroll|enrol|register)\b/i,
        ],
      },
      {
        label: 'Asks politely for information (“Could you tell me…”, “I would be grateful if…”, “I would like to know…”)',
        patterns: [
          /\bcould you (tell|let|send|confirm|explain|advise)\b/i,
          /\bi would be grateful\b/i,
          /\bwould it be possible\b/i,
          /\bplease let me know\b/i,
          /\bi would like to know\b/i,
        ],
      },
      {
        label: 'Ends with a polite closing (“Kind regards”, “Yours faithfully”, “Yours sincerely”, “I look forward to hearing from you”)',
        patterns: [
          /\b(kind regards|best regards|yours faithfully|yours sincerely|thank you for your time|i look forward to hearing from you)\b/i,
        ],
      },
    ],
    modelAnswer:
      'Dear Sir or Madam,\n\nI am writing to ask about the evening English courses at your school. Could you tell me when the next beginner course starts and how much the tuition fees are? I would also like to know whether the course includes free study materials. Would it be possible to visit the school for a placement test this week? Thank you for your time and I look forward to hearing from you.\n\nKind regards,\nDara Sok.',
    checklist: [
      'Use a formal greeting, not “Hi” or “Hey”.',
      'Say why you are writing in the first sentence.',
      'Use polite question forms: “Could you…?”, “Would it be possible…?”',
      'Finish with a closing phrase and your name.',
    ],
  },
  {
    id: 'writing-professional-delay',
    type: 'professional',
    title: 'Professional Email: Explaining a Delay',
    titleKm: 'អ៊ីមែលវិជ្ជាជីវៈ៖ ពន្យល់អំពីការយឺតយ៉ាវ',
    level: 'c1',
    instructions:
      'Write a concise professional email (80–140 words) to a client, Mr Tanaka, explaining that a project delivery will be delayed by one week. Acknowledge the impact, give a brief reason, offer a clear new timeline and propose a next step.',
    instructionsKm:
      'សរសេរអ៊ីមែលវិជ្ជាជីវៈខ្លី (៨០–១៤០ ពាក្យ) ទៅកាន់អតិថិជនឈ្មោះលោកតាណាកា ដោយពន្យល់ថាការប្រគល់គម្រោងនឹងយឺតយ៉ាវមួយសប្តាហ៍។ ទទួលស្គាល់ផលប៉ះពាល់ ផ្តល់ហេតុផលខ្លីៗ ផ្តល់កាលវិភាគថ្មីច្បាស់លាស់ និងស្នើជំហានបន្ទាប់។',
    prompt: 'Subject: Update on the website project — revised delivery date',
    hint: 'Structure: purpose → reason → impact and apology → new timeline → next step. Keep the tone calm, specific and client-focused.',
    minWords: 80,
    maxWords: 145,
    minSentences: 5,
    requirements: [
      {
        label: 'Uses a clear subject line or formal greeting to the client',
        patterns: [/^subject\s*:/i, /^dear\b/i],
      },
      {
        label: 'States the delay clearly (delay, postponed, behind schedule, revised date)',
        patterns: [
          /\b(delay|delayed|postpone|postponed|behind schedule|revised (delivery )?date|extra week|one week later)\b/i,
        ],
      },
      {
        label: 'Gives a reason or cause (due to, because, following, unexpected, technical issue, supplier)',
        patterns: [
          /\b(due to|because|following|as a result of|owing to|unexpected|technical (issue|problem)|supplier)\b/i,
        ],
      },
      {
        label: 'Acknowledges the impact or apologises (apologise, apology, inconvenience, sorry)',
        patterns: [/\b(apologise|apologize|apology|inconvenience|sorry)\b/i],
      },
      {
        label: 'Offers a clear new timeline or compensation (new date, revised timeline, by Friday, next week, discount)',
        patterns: [
          /\b(new (delivery )?date|revised (timeline|schedule|date)|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|next (week|monday|tuesday|wednesday|thursday|friday)|discount|no additional (cost|charge))\b/i,
        ],
      },
      {
        label: 'Proposes a next step (call, meeting, update, confirm, let me know, schedule)',
        patterns: [/\b(call|meeting|update|confirm|let me know|schedule|discuss)\b/i],
      },
    ],
    modelAnswer:
      'Subject: Website project — revised delivery date\n\nDear Mr Tanaka,\n\nI am writing to inform you that the delivery of your new website will be delayed by one week. Due to an unexpected technical issue with our payment system, the final testing phase needs additional time. We sincerely apologise for any inconvenience this may cause and understand how important this launch is for your business.\n\nOur revised delivery date is Friday, 12 March. To minimise the impact, we will provide a 10% discount on the final invoice at no additional cost to you.\n\nCould we schedule a short call on Wednesday to confirm the new timeline and answer any questions? I will send a calendar invitation later today.\n\nKind regards,\nDara Sok.',
    checklist: [
      'Put the purpose in the first two sentences.',
      'Be specific about dates and next steps.',
      'Keep the tone calm and client-focused — avoid blaming colleagues.',
      'Proofread names, numbers and the subject line before sending.',
    ],
  },
];

export const WRITING_BY_ID: Record<string, WritingExercise> = Object.fromEntries(
  WRITING_EXERCISES.map((exercise) => [exercise.id, exercise]),
);

export function getWritingExercise(id: string): WritingExercise | undefined {
  return WRITING_BY_ID[id];
}
