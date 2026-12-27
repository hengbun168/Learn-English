import type { Level } from '@/types';

/** The seven CEFR-aligned levels of the academy, from absolute beginner to mastery. */
export const LEVELS: Level[] = [
  {
    id: 'pre-a1',
    number: 0,
    cefr: 'Pre-A1',
    name: 'Foundation',
    nameKm: 'មូលដ្ឋាន',
    tagline: 'Start from the very beginning',
    description:
      'Your first steps in English: the alphabet, letter sounds, first words, numbers, greetings and simple questions.',
    descriptionKm:
      'ជំហានដំបូងរបស់អ្នកក្នុងភាសាអង់គ្លេស៖ អក្ខរក្រម សំឡេងអក្សរ ពាក្យដំបូង លេខ ពាក្យស្លោក និងសំណួរសាមញ្ញ។',
    focus: ['Alphabet & sounds', 'First words', 'Numbers & colors', 'Greetings', 'Basic questions'],
  },
  {
    id: 'a1',
    number: 1,
    cefr: 'A1',
    name: 'Beginner',
    nameKm: 'អ្នកចាប់ផ្តើម',
    tagline: 'Handle everyday basics',
    description:
      'Introduce yourself, talk about family and daily routines, order food, go shopping and find your way around town.',
    descriptionKm:
      'ណែនាំខ្លួន និយាយអំពីគ្រួសារ និងជីវិតប្រចាំថ្ងៃ កម្ជុបអាហារ ទិញទំនិញ និងរកផ្លូវក្នុងក្រុង។',
    focus: ['Present simple', 'Pronouns & possessives', 'Food & shopping', 'Prepositions of place'],
  },
  {
    id: 'a2',
    number: 2,
    cefr: 'A2',
    name: 'Elementary',
    nameKm: 'បឋមកម្រិត',
    tagline: 'Talk about the past and future',
    description:
      'Describe past events, make plans, compare things, talk about quantities, travel with confidence and describe people.',
    descriptionKm:
      'ពិពណ៌នាព្រឹត្តិការណ៍អតីតកាល រៀបចំផែនការ ប្រៀបធៀបរបស់ផ្សេងៗ និយាយអំពីបរិមាណ ធ្វើដំណើរ និងពិពណ៌នាមនុស្ស។',
    focus: ['Past simple', 'Future plans', 'Comparatives', 'Quantifiers', 'Travel & directions'],
  },
  {
    id: 'b1',
    number: 3,
    cefr: 'B1',
    name: 'Intermediate',
    nameKm: 'មធ្យមកម្រិត',
    tagline: 'Connect ideas and share opinions',
    description:
      'Use the present perfect, tell stories, discuss possibilities, report what people said and support your opinions with reasons.',
    descriptionKm:
      'ប្រើបច្ចុប្បន្នកាលបរិបូណ៌ និទានរឿង ពិភាក្សាលទ្ធភាព រាយការណ៍សម្តីអ្នកដទៃ និងគាំទ្រមតិដោយហេតុផល។',
    focus: ['Present perfect', 'Narrative tenses', 'Conditionals', 'Passive & reported speech', 'Opinions'],
  },
  {
    id: 'b2',
    number: 4,
    cefr: 'B2',
    name: 'Upper-Intermediate',
    nameKm: 'មធ្យមកម្រិតខ្ពស់',
    tagline: 'Work, study and argue with confidence',
    description:
      'Handle complex grammar, write professional emails and reports, give presentations, debate ideas and use academic vocabulary.',
    descriptionKm:
      'ប្រើវេយ្យាករណ៍ស្មុគស្មាញ សរសេរអ៊ីមែល និងរបាយការណ៍វិជ្ជាជីវៈ ធ្វើបទបង្ហាញ ជជែកវែកញែក និងប្រើពាក្យសព្ទសិក្សា។',
    focus: ['Relative clauses', 'Modals of deduction', 'Linking words', 'Professional writing', 'Academic vocabulary'],
  },
  {
    id: 'c1',
    number: 5,
    cefr: 'C1',
    name: 'Advanced',
    nameKm: 'កម្រិតខ្ពស់',
    tagline: 'Express yourself precisely and persuasively',
    description:
      'Master collocations, idioms, academic argument, critical thinking, diplomatic communication and essay writing.',
    descriptionKm:
      'ស្ទាត់ការផ្គូផ្គងពាក្យ ពាក្យស្លោក ការជជែកសិក្សា ការគិតវិភាគ ការទំនាក់ទំនងវិជ្ជាជីវៈ និងការសរសេរអត្ថបទ។',
    focus: ['Collocations', 'Idioms', 'Academic argument', 'Critical thinking', 'Essays & summaries'],
  },
  {
    id: 'c2',
    number: 6,
    cefr: 'C2',
    name: 'Mastery',
    nameKm: 'កម្រិតស្ទាត់ជំនាញ',
    tagline: 'Refine nuance, style and influence',
    description:
      'Command nuance and connotation, decode cultural references, read complex texts critically, negotiate diplomatically and edit like a professional.',
    descriptionKm:
      'គ្រប់គ្រងអត្ថន័យបង្កប់ យល់ការយោងវប្បធម៌ អានអត្ថបទស្មុគស្មាញដោយរិះគន់ ចរចាដោយការទូត និងកែសម្រួលអត្ថបទដូចអ្នកជំនាញ។',
    focus: ['Connotation & nuance', 'Cultural references', 'Inference & tone', 'Negotiation', 'Mastery editing'],
  },
];
