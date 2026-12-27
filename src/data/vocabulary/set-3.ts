import { v } from './helper';

/** Business, Travel, and Finance vocabulary. */
export const VOCAB_BUSINESS_TRAVEL_FINANCE = [
  // Business
  v('Business', 'business', 'អាជីវកម្ម / ធុរកិច្ច', '/ˈbɪznəs/', 'noun', 'She started a small business online.', 'នាងបានបង្កើតអាជីវកម្មតូចមួយនៅលើអ៊ីនធឺណិត។'),
  v('Business', 'company', 'ក្រុមហ៊ុន', '/ˈkʌmpəni/', 'noun', 'The company has three offices.', 'ក្រុមហ៊ុននេះមានការិយាល័យបី។'),
  v('Business', 'customer', 'អតិថិជន', '/ˈkʌstəmər/', 'noun', 'The customer asked for a discount.', 'អតិថិជនបានសុំការបញ្ចុះតម្លៃ។'),
  v('Business', 'product', 'ផលិតផល', '/ˈprɑːdʌkt/', 'noun', 'This product is made in Cambodia.', 'ផលិតផលនេះផលិតនៅកម្ពុជា។'),
  v('Business', 'service', 'សេវាកម្ម', '/ˈsɜːrvɪs/', 'noun', 'Their customer service is excellent.', 'សេវាកម្មអតិថិជនរបស់ពួកគេល្អណាស់។'),
  v('Business', 'market', 'ទីផ្សារ', '/ˈmɑːrkɪt/', 'noun', 'The market for online learning is growing.', 'ទីផ្សារសម្រាប់ការរៀនតាមអ៊ីនធឺណិតកំពុងរីកចម្រើន។'),
  v('Business', 'price', 'តម្លៃ', '/praɪs/', 'noun', 'The price includes delivery.', 'តម្លៃរួមបញ្ចូលការដឹកជញ្ជូន។'),
  v('Business', 'money', 'ប្រាក់', '/ˈmʌni/', 'noun', 'They saved money to open a shop.', 'ពួកគេបានសន្សំប្រាក់ដើម្បីបើកហាង។'),
  v('Business', 'profit', 'ប្រាក់ចំណេញ', '/ˈprɑːfɪt/', 'noun', 'The shop made a profit this month.', 'ហាងបានរកបានប្រាក់ចំណេញក្នុងខែនេះ។'),
  v('Business', 'meeting', 'ការប្រជុំ', '/ˈmiːtɪŋ/', 'noun', 'The meeting starts at nine o\'clock.', 'ការប្រជុំចាប់ផ្តើមនៅម៉ោងប្រាំបួន។'),
  v('Business', 'contract', 'កិច្ចសន្យា', '/ˈkɑːntrækt/', 'noun', 'Please read the contract carefully.', 'សូមអានកិច្ចសន្យាដោយប្រុងប្រយ័ត្ន។'),
  v('Business', 'manager', 'អ្នកគ្រប់គ្រង', '/ˈmænɪdʒər/', 'noun', 'The manager approved our plan.', 'អ្នកគ្រប់គ្រងបានអនុម័តផែនការរបស់យើង។'),
  v('Business', 'invoice', 'វិក្កយបត្រ', '/ˈɪnvɔɪs/', 'noun', 'Please pay the invoice within 14 days.', 'សូមបង់ប្រាក់តាមវិក្កយបត្រក្នុងរយៈពេល ១៤ ថ្ងៃ។'),

  // Travel
  v('Travel', 'travel', 'ការធ្វើដំណើរ', '/ˈtrævl/', 'noun', 'Travel helps you learn about new cultures.', 'ការធ្វើដំណើរជួយអ្នកឱ្យរៀនអំពីវប្បធម៌ថ្មីៗ។'),
  v('Travel', 'airport', 'ព្រលានយន្តហោះ', '/ˈerpɔːrt/', 'noun', 'We arrived at the airport early.', 'យើងបានទៅដល់ព្រលានយន្តហោះមុនម៉ោង។'),
  v('Travel', 'passport', 'លិខិតឆ្លងដែន', '/ˈpæspɔːrt/', 'noun', 'Don\'t forget your passport.', 'កុំភ្លេចលិខិតឆ្លងដែនរបស់អ្នក។'),
  v('Travel', 'ticket', 'សំបុត្រ', '/ˈtɪkɪt/', 'noun', 'I bought a train ticket online.', 'ខ្ញុំបានទិញសំបុត្ររថភ្លើងតាមអ៊ីនធឺណិត។'),
  v('Travel', 'hotel', 'សណ្ឋាគារ', '/hoʊˈtel/', 'noun', 'Our hotel is near the beach.', 'សណ្ឋាគាររបស់យើងនៅជិតឆ្នេរ។'),
  v('Travel', 'luggage', 'ឥវ៉ាន់', '/ˈlʌɡɪdʒ/', 'noun', 'My luggage is very heavy.', 'ឥវ៉ាន់របស់ខ្ញុំធ្ងន់ណាស់។'),
  v('Travel', 'map', 'ផែនទី', '/mæp/', 'noun', 'Can you show me the hotel on the map?', 'តើអ្នកអាចបង្ហាញសណ្ឋាគារនៅលើផែនទីបានទេ?'),
  v('Travel', 'taxi', 'តាក់ស៊ី', '/ˈtæksi/', 'noun', 'Let\'s take a taxi to the station.', 'តោះជិះតាក់ស៊ីទៅស្ថានីយ៍។'),
  v('Travel', 'bus', 'រថយន្តក្រុង', '/bʌs/', 'noun', 'The bus stops in front of the market.', 'រថយន្តក្រុងឈប់នៅមុខផ្សារ។'),
  v('Travel', 'train', 'រថភ្លើង', '/treɪn/', 'noun', 'The train leaves at six thirty.', 'រថភ្លើងចេញនៅម៉ោងប្រាំមួយកន្លះ។'),
  v('Travel', 'destination', 'គោលដៅធ្វើដំណើរ', '/ˌdestɪˈneɪʃn/', 'noun', 'Siem Reap is a popular destination.', 'សៀមរាបជាគោលដៅធ្វើដំណើរដែលពេញនិយម។'),
  v('Travel', 'direction', 'ទិសដៅ', '/dəˈrekʃn/', 'noun', 'Could you give me directions to the museum?', 'តើអ្នកអាចប្រាប់ផ្លូវទៅសារមន្ទីរបានទេ?'),
  v('Travel', 'reserve', 'កក់', '/rɪˈzɜːrv/', 'verb', 'I would like to reserve a room for two nights.', 'ខ្ញុំចង់កក់បន្ទប់មួយសម្រាប់ពីរយប់។'),

  // Finance
  v('Finance', 'finance', 'ហិរញ្ញវត្ថុ', '/ˈfaɪnæns/', 'noun', 'She studied finance at university.', 'នាងបានរៀនហិរញ្ញវត្ថុនៅសាកលវិទ្យាល័យ។'),
  v('Finance', 'bank', 'ធនាគារ', '/bæŋk/', 'noun', 'The bank opens at eight o\'clock.', 'ធនាគារបើកនៅម៉ោងប្រាំបី។'),
  v('Finance', 'savings', 'ប្រាក់សន្សំ', '/ˈseɪvɪŋz/', 'noun', 'He used his savings to buy a motorbike.', 'គាត់បានប្រើប្រាក់សន្សំរបស់គាត់ដើម្បីទិញម៉ូតូ។'),
  v('Finance', 'budget', 'ថវិកា', '/ˈbʌdʒɪt/', 'noun', 'We need a monthly budget.', 'យើងត្រូវការថវិកាប្រចាំខែ។'),
  v('Finance', 'income', 'ប្រាក់ចំណូល', '/ˈɪnkʌm/', 'noun', 'Her main income comes from teaching.', 'ប្រាក់ចំណូលសំខាន់របស់នាងមកពីការបង្រៀន។'),
  v('Finance', 'expense', 'ចំណាយ', '/ɪkˈspens/', 'noun', 'Rent is our biggest expense.', 'ថ្លៃឈ្នួលគឺជាចំណាយធំបំផុតរបស់យើង។'),
  v('Finance', 'loan', 'ប្រាក់កម្ចី', '/loʊn/', 'noun', 'They took a loan to expand the business.', 'ពួកគេបានខ្ចីប្រាក់កម្ចីដើម្បីពង្រីកអាជីវកម្ម។'),
  v('Finance', 'interest', 'ការប្រាក់', '/ˈɪntrəst/', 'noun', 'The bank charges five percent interest.', 'ធនាគារគិតការប្រាក់ប្រាំភាគរយ។'),
  v('Finance', 'investment', 'ការវិនិយោគ', '/ɪnˈvestmənt/', 'noun', 'Education is an investment in your future.', 'ការអប់រំគឺជាការវិនិយោគលើអនាគតរបស់អ្នក។'),
  v('Finance', 'salary', 'ប្រាក់ខែ', '/ˈsæləri/', 'noun', 'She receives her salary at the end of the month.', 'នាងទទួលបានប្រាក់ខែនៅចុងខែ។'),
  v('Finance', 'debt', 'បំណុល', '/det/', 'noun', 'He is working hard to pay off his debt.', 'គាត់កំពុងខិតខំធ្វើការដើម្បីសងបំណុល។'),
];
