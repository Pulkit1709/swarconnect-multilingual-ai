/**
 * Intent Engine for Hindi + Telugu Voice Bot
 * Implements multilingual keyword analysis, regex name extraction, and dynamic state-aware conversational responses.
 */

// Intent definition mappings with multi-language keywords
const INTENT_KEYWORDS = {
  greeting: [
    'namaste', 'namaskar', 'namaskaram', 'namaskaramu', 'hello', 'hi', 'hey', 'pranam',
    'నమస్తే', 'నమస్కారం', 'नमस्ते', 'नमस्कार'
  ],
  help: [
    'help', 'sahayam', 'saayam', 'madad', 'help chahiye', 'help karo', 'ela help', 'kaise help',
    'సహాయం', 'సాయం', 'మదद', 'मदद', 'सहायता'
  ],
  demo: [
    'demo', 'chupinchu', 'schedule', 'meeting', 'walkthrough', 'presentation', 'dikhao',
    'డెమో', 'చూపించు', 'मीटिंग', 'डेमो', 'दिखाओ'
  ],
  pricing: [
    'price', 'cost', 'entha', 'kithna', 'kitna', 'rates', 'charges', 'pricing', 'paisa', 'paise',
    'ధర', 'ఎంత', 'ఖరీదు', 'कीमत', 'मूल्य'
  ],
  booking: [
    'book', 'reserve', 'appoint', 'slot', 'register', 'confirm', 'schedule slot',
    'బుక్', 'రిజర్వ్', 'स्लॉट', 'बुक'
  ],
  thanking: [
    'thank you', 'thanks', 'shukriya', 'dhanyavad', 'dhanyavadhamulu', 'dhanyavadhallu', 'dhanyavadamulu',
    'ధన్యవాదాలు', 'ధన్యవాదములు', 'धन्यवाद', 'शुक्रिया'
  ],
  goodbye: [
    'bye', 'goodbye', 'vellostha', 'poina', 'velli vastha', 'phir milenge', 'alvida',
    'వెళ్ళొస్తా', 'బై', 'अलविदा', 'फिर मिलेंगे'
  ]
};

// Response Templates mixing Hindi + Telugu + English naturally
const RESPONSES = {
  greeting: [
    (name) => name 
      ? `Namaste ${name} ji! Aapko kaise help chahiye? Nenu meeku software demo book cheyana ledha pricing details cheppana?`
      : `Namaste ji! I am your Hindi-Telugu Assistant. Cheppandi, aapko kaise help chahiye?`,
    (name) => name
      ? `Namaskaram ${name} garu! Welcome. Aapka custom setup ready hai. How can I assist you today?`
      : `Namaskaram! Swagatham. Nenu meeku ela help cheyagalanu? Please tell me how I can help.`
  ],
  introducing_name: [
    (name) => `Namaste ${name} ji, bahut pyara naam hai! Nenu gurtu pettukuntanu. Cheppandi, meeku demo schedule cheyana ledha rates explain cheyana?`,
    (name) => `Hello ${name} garu, nice meeting you! Aapke name database entry complete ayyindi. How can I help you today?`
  ],
  help: [
    (name) => name
      ? `Sure ${name} ji, nenu help chestanu. System setup, booking demo, or pricing pricing gurinchi complete support options ready unnay. Cheppandi!`
      : `Beshak ji, nenu help chestanu. Aap software demo, pricing queries, or appointments schedule cheyochu. What would you like to do?`,
    (name) => name
      ? `${name} garu, let me guide you. Meeku software implementation demo kavala ledha price list kavala? Just text or voice loop lo cheppandi.`
      : `Hello! I can explain project details, schedule meetings, or share pricing. Meeku em details kavalo cheppandi.`
  ],
  demo: [
    (name) => name
      ? `Sure ${name} ji, meeku software live demo arrange chestanu. Direct executive call support schedule avtundi. Time and date flexible ga select cheyandi.`
      : `Beshak! Technical demo ready ga undi. Nenu meeku schedule coordinate chestanu. Please specify your preferred date and time.`,
    (name) => name
      ? `Yes ${name} garu, live platform demo schedule chestanu. It takes 15 minutes. Cheppandi, when are you comfortable?`
      : `Absolutely! Live interactive product demo register chesedham. Mee active contact number register cheyamantara?`
  ],
  pricing: [
    (name) => name
      ? `${name} ji, standard plans ₹9,999 per month nunchi start avtay. Customized enterprise discount deals direct product demo meeting tarvata select chedam.`
      : `Our software plans start at ₹9,999/month. Customer size and usage constraints batti special custom pricing package offer chestam. Details email cheyana?`,
    (name) => name
      ? `${name} garu, pricing chala transparent ga undi. We have Basic, Pro, and Enterprise options. Custom configuration detail checklist meeting scheduled dashboard lo pampistanu.`
      : `Pricing queries simple ga handle chedam. Basic setup is ₹9,999. Special corporate licensing details demo meeting lo detail ga share chestanu.`
  ],
  booking: [
    (name) => name
      ? `Perfect ${name} ji! Appoint slot book chesedham. Request ticket forward chesanu, our support champion will ping you within 30 minutes.`
      : `Excellent, dynamic slot coordinate chesedham. Direct confirmation message mee email and mobile number ki share avtundi.`,
    (name) => name
      ? `Sure ${name} garu! Verification code and session invite schedule dynamic ga lock chesam. I have booked it for you!`
      : `Slot confirmed! Live call invite and documentation summary active log dashboard ki automatic push aypoyindi.`
  ],
  thanking: [
    (name) => name
      ? `Welcome ${name} ji! Anytime help kavali ante cheppandi. Have a wonderful day!`
      : `Dhanyavadhamulu! Aapko help karke khushi hui. Inkemaina clarifications kavala?`,
    (name) => name
      ? `Welcome garu! ${name} ji, happy to serve you. Keep speaking to test custom features.`
      : `Mee feedback ki thanks! Glad I could assist you. Happy testing!`
  ],
  goodbye: [
    (name) => name
      ? `Goodbye ${name} ji, phir milenge! Take care and call back whenever you need assistance.`
      : `Alvida! Dhanyavaadh. Vellostha ji. Call back anytime!`,
    (name) => name
      ? `Poina ${name} garu, subhadinam! Feel free to restart the session.`
      : `Goodbye! Have a great time. Dubara call back cheyandi!`
  ],
  unknown: [
    (name) => name
      ? `Acha ${name} ji, nenu exact ga follow kaledu. Software demo, pricing levels, and slot bookings details gurinchi adagandi.`
      : `Pardon, mujhe poori tarah samajh nahi aaya. Can you repeat? Software demo or pricing plans relative queries directly specify cheyandi.`,
    (name) => name
      ? `${name} garu, sorry. Adhi clear ga ledu. Please ask about software pricing, demo availability, or booking slot.`
      : `Namaste! Nenu full ga follow kaledu. Software demo schedule details, rates review, and bookings code logic explain cheyana?`
  ]
};

// Regex patterns to capture name introductions in Hindi, Telugu, and English
const NAME_PATTERNS = [
  /(?:mera naam|naa peru|my name is|naam hai|peru|naam)\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]{2,15})/i,
  /peru\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]{2,15})/i,
  /naam\s+([a-zA-Z\u0900-\u097F\u0C00-\u0C7F]{2,15})/i,
  /i am\s+([a-zA-Z]{2,15})/i
];

/**
 * Classifies the intent of user text.
 * @param {string} text - Cleaned lowercased input text
 * @returns {string} - Detected intent
 */
function classifyIntent(text) {
  // Check if name is introduced directly in text
  for (const pattern of NAME_PATTERNS) {
    if (pattern.test(text)) {
      return 'introducing_name';
    }
  }

  let matchedIntent = 'unknown';
  let maxScore = 0;

  // Keyword scoring
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (text.includes(kw)) {
        score += 1;
        // Exact keyword matching gives extra weight
        const regex = new RegExp(`\\b${kw}\\b`, 'i');
        if (regex.test(text)) {
          score += 1.5;
        }
      }
    }

    if (score > maxScore) {
      maxScore = score;
      matchedIntent = intent;
    }
  }

  return matchedIntent;
}

/**
 * Extracts username from text using patterns
 * @param {string} text - Input text
 * @returns {string|null} - Extracted name or null
 */
function extractName(text) {
  for (const pattern of NAME_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      // Capitalize first letter
      const name = match[1].trim();
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
  }
  return null;
}

/**
 * Detects dominant language of the query based on character ranges or vocabulary
 * @param {string} text - Input query
 * @returns {string} - 'hindi' | 'telugu' | 'english-mix'
 */
function detectLanguage(text) {
  // Telugu Unicode block is 0C00–0C7F
  const teluguRegex = /[\u0C00-\u0C7F]/;
  // Devanagari Unicode block is 0900–097F
  const devanagariRegex = /[\u0900-\u097F]/;

  if (teluguRegex.test(text)) return 'telugu';
  if (devanagariRegex.test(text)) return 'hindi';

  // Fallback to vocabulary checks (simple heuristic)
  const teluguKeywords = ['peru', 'kavali', 'entha', 'ela', 'garu', 'namaskaram', 'chupinchu', 'vellostha'];
  const hindiKeywords = ['naam', 'mera', 'apka', 'hai', 'kitna', 'kaise', 'ji', 'shukriya', 'milenge'];

  const lower = text.toLowerCase();
  let telCount = teluguKeywords.filter(w => lower.includes(w)).length;
  let hinCount = hindiKeywords.filter(w => lower.includes(w)).length;

  if (telCount > hinCount && telCount > 0) return 'telugu-english';
  if (hinCount > telCount && hinCount > 0) return 'hinglish';

  return 'multilingual-mix';
}

/**
 * Processes chat query and updates state.
 * @param {string} rawText - User message
 * @param {object} context - Session context containing previous state
 * @returns {object} - Processed response details
 */
export function processQuery(rawText, context = {}) {
  const text = (rawText || '').trim();
  const lowerText = text.toLowerCase();

  // 1. Detect language
  const language = detectLanguage(text);

  // 2. Extract / update name
  let userName = context.userName || null;
  const newName = extractName(text);
  if (newName) {
    userName = newName;
  }

  // 3. Classify intent
  let intent = classifyIntent(lowerText);

  // Handle name edge case (if context has name, and intent was classified as introducing_name, re-classify unless name actually changed)
  if (intent === 'introducing_name' && newName) {
    userName = newName;
  } else if (intent === 'introducing_name' && !newName) {
    intent = 'greeting'; // Fallback
  }

  // 4. Update memory context
  const previousIntent = context.currentIntent || null;
  const currentIntent = intent;

  // Contextual follow-up memory logic
  // E.g. If user said their name earlier, and now asks for booking or demo, the bot responds contextually.
  let targetResponses = RESPONSES[intent];
  if (!targetResponses) {
    targetResponses = RESPONSES.unknown;
  }

  // Choose a random response template from options (for variety)
  const templateIndex = Math.floor(Math.random() * targetResponses.length);
  const responseText = targetResponses[templateIndex](userName);

  return {
    responseText,
    intent,
    language,
    updatedContext: {
      userName,
      previousIntent,
      currentIntent,
      topic: intent === 'demo' || intent === 'pricing' || intent === 'booking' ? intent : (context.topic || null)
    }
  };
}
