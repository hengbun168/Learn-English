import { v } from './helper';

/** Daily English, Family, and Food vocabulary. */
export const VOCAB_DAILY_FAMILY_FOOD = [
  // Daily English
  v('Daily English', 'hello', 'សួស្តី', '/həˈloʊ/', 'interjection', 'Hello, how are you?', 'សួស្តី អ្នកសុខសប្បាយយ៉ាងណា?'),
  v('Daily English', 'goodbye', 'លាហើយ', '/ˌɡʊdˈbaɪ/', 'interjection', 'Goodbye, see you tomorrow!', 'លាហើយ ជួបគ្នាថ្ងៃស្អែក!'),
  v('Daily English', 'please', 'សូម', '/pliːz/', 'adverb', 'Please speak slowly.', 'សូមនិយាយយឺតៗ។'),
  v('Daily English', 'thank you', 'អរគុណ', '/ˈθæŋk juː/', 'interjection', 'Thank you for your help.', 'អរគុណសម្រាប់ជំនួយរបស់អ្នក។'),
  v('Daily English', 'sorry', 'សុំទោស', '/ˈsɑːri/', 'adjective', 'Sorry, I am late.', 'សុំទោស ខ្ញុំមកយឺត។'),
  v('Daily English', 'yes', 'បាទ/ចាស', '/jes/', 'adverb', 'Yes, I am a student.', 'បាទ/ចាស ខ្ញុំជាសិស្ស។'),
  v('Daily English', 'no', 'ទេ', '/noʊ/', 'adverb', 'No, thank you.', 'ទេ អរគុណ។'),
  v('Daily English', 'excuse me', 'សូមទោស', '/ɪkˈskjuːz miː/', 'phrase', 'Excuse me, where is the bank?', 'សូមទោស តើធនាគារនៅឯណា?'),
  v('Daily English', 'welcome', 'សូមស្វាគមន៍', '/ˈwelkəm/', 'interjection', 'Welcome to Cambodia!', 'សូមស្វាគមន៍មកកាន់ប្រទេសកម្ពុជា!'),
  v('Daily English', 'morning', 'ព្រឹក', '/ˈmɔːrnɪŋ/', 'noun', 'I study English every morning.', 'ខ្ញុំរៀនភាសាអង់គ្លេសរាល់ព្រឹក។'),
  v('Daily English', 'evening', 'ល្ងាច', '/ˈiːvnɪŋ/', 'noun', 'We eat dinner in the evening.', 'យើងញ៉ាំបាយល្ងាចនៅពេលល្ងាច។'),
  v('Daily English', 'today', 'ថ្ងៃនេះ', '/təˈdeɪ/', 'adverb', 'I have a lesson today.', 'ខ្ញុំមានមេរៀនថ្ងៃនេះ។'),
  v('Daily English', 'tomorrow', 'ថ្ងៃស្អែក', '/təˈmɑːroʊ/', 'adverb', 'See you tomorrow!', 'ជួបគ្នាថ្ងៃស្អែក!'),
  v('Daily English', 'yesterday', 'ម្សិលមិញ', '/ˈjestərdeɪ/', 'adverb', 'I went to the market yesterday.', 'ខ្ញុំបានទៅផ្សារម្សិលមិញ។'),
  v('Daily English', 'friend', 'មិត្តភក្តិ', '/frend/', 'noun', 'My friend is very kind.', 'មិត្តភក្តិរបស់ខ្ញុំចិត្តល្អណាស់។'),

  // Family
  v('Family', 'family', 'គ្រួសារ', '/ˈfæməli/', 'noun', 'I love my family.', 'ខ្ញុំស្រលាញ់គ្រួសាររបស់ខ្ញុំ។'),
  v('Family', 'mother', 'ម្តាយ', '/ˈmʌðər/', 'noun', 'My mother is a teacher.', 'ម្តាយរបស់ខ្ញុំជាគ្រូបង្រៀន។'),
  v('Family', 'father', 'ឪពុក', '/ˈfɑːðər/', 'noun', 'My father works in a hospital.', 'ឪពុករបស់ខ្ញុំធ្វើការនៅមន្ទីរពេទ្យ។'),
  v('Family', 'parents', 'ឪពុកម្តាយ', '/ˈperənts/', 'noun', 'My parents support my studies.', 'ឪពុកម្តាយរបស់ខ្ញុំគាំទ្រការសិក្សារបស់ខ្ញុំ។'),
  v('Family', 'sister', 'បងស្រី / ប្អូនស្រី', '/ˈsɪstər/', 'noun', 'My sister is ten years old.', 'ប្អូនស្រីរបស់ខ្ញុំមានអាយុដប់ឆ្នាំ។'),
  v('Family', 'brother', 'បងប្រុស / ប្អូនប្រុស', '/ˈbrʌðər/', 'noun', 'My brother likes football.', 'បងប្រុសរបស់ខ្ញុំចូលចិត្តបាល់ទាត់។'),
  v('Family', 'child', 'កុមារ / កូន', '/tʃaɪld/', 'noun', 'The child is playing outside.', 'កុមារកំពុងលេងនៅខាងក្រៅ។'),
  v('Family', 'son', 'កូនប្រុស', '/sʌn/', 'noun', 'Their son is a doctor.', 'កូនប្រុសរបស់ពួកគេជាវេជ្ជបណ្ឌិត។'),
  v('Family', 'daughter', 'កូនស្រី', '/ˈdɔːtər/', 'noun', 'Her daughter studies at university.', 'កូនស្រីរបស់នាងរៀននៅសាកលវិទ្យាល័យ។'),
  v('Family', 'grandmother', 'ជីដូន', '/ˈɡrænmʌðər/', 'noun', 'My grandmother tells great stories.', 'ជីដូនរបស់ខ្ញុំនិយាយរឿងល្អៗ។'),
  v('Family', 'grandfather', 'ជីតា', '/ˈɡrænfɑːðər/', 'noun', 'My grandfather lives in the countryside.', 'ជីតារបស់ខ្ញុំរស់នៅជនបទ។'),
  v('Family', 'cousin', 'បងប្អូនជីដូនមួយ', '/ˈkʌzn/', 'noun', 'I play with my cousin every weekend.', 'ខ្ញុំលេងជាមួយបងប្អូនជីដូនមួយរាល់ចុងសប្តាហ៍។'),

  // Food
  v('Food', 'food', 'អាហារ', '/fuːd/', 'noun', 'Khmer food is delicious.', 'អាហារខ្មែរឆ្ងាញ់ណាស់។'),
  v('Food', 'rice', 'បាយ / អង្ករ', '/raɪs/', 'noun', 'We eat rice every day.', 'យើងញ៉ាំបាយរាល់ថ្ងៃ។'),
  v('Food', 'water', 'ទឹក', '/ˈwɔːtər/', 'noun', 'Can I have some water, please?', 'សូមទឹកបន្តិចបានទេ?'),
  v('Food', 'bread', 'នំបុ័ង', '/bred/', 'noun', 'I eat bread for breakfast.', 'ខ្ញុំញ៉ាំនំបុ័ងសម្រាប់អាហារព្រឹក។'),
  v('Food', 'egg', 'ពងមាន់ / ស៊ុត', '/eɡ/', 'noun', 'She cooks an egg for breakfast.', 'នាងចម្អិនពងមាន់សម្រាប់អាហារព្រឹក។'),
  v('Food', 'fish', 'ត្រី', '/fɪʃ/', 'noun', 'This fish is fresh.', 'ត្រីនេះស្រស់។'),
  v('Food', 'chicken', 'សាច់មាន់', '/ˈtʃɪkɪn/', 'noun', 'We had chicken and rice for lunch.', 'យើងបានញ៉ាំសាច់មាន់និងបាយសម្រាប់អាហារថ្ងៃត្រង់។'),
  v('Food', 'vegetable', 'បន្លែ', '/ˈvedʒtəbl/', 'noun', 'Vegetables are good for your health.', 'បន្លែល្អសម្រាប់សុខភាពរបស់អ្នក។'),
  v('Food', 'fruit', 'ផ្លែឈើ', '/fruːt/', 'noun', 'Mango is my favorite fruit.', 'ស្វាយជាផ្លែឈើដែលខ្ញុំចូលចិត្តបំផុត។'),
  v('Food', 'milk', 'ទឹកដោះគោ', '/mɪlk/', 'noun', 'The baby drinks milk every morning.', 'ទារកផឹកទឹកដោះគោរាល់ព្រឹក។'),
  v('Food', 'coffee', 'កាហ្វេ', '/ˈkɔːfi/', 'noun', 'I drink coffee without sugar.', 'ខ្ញុំផឹកកាហ្វេគ្មានស្ករ។'),
  v('Food', 'tea', 'តែ', '/tiː/', 'noun', 'Would you like some tea?', 'តើអ្នកចង់បានតែទេ?'),
  v('Food', 'breakfast', 'អាហារព្រឹក', '/ˈbrekfəst/', 'noun', 'Breakfast is at seven o\'clock.', 'អាហារព្រឹកនៅម៉ោងប្រាំពីរ។'),
];
