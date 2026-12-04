import type { LocaleCode } from '../i18n/types';

export type CastId =
  | 'baburao'
  | 'gabbar'
  | 'amitabh'
  | 'srk'
  | 'nana'
  | 'akshay'
  | 'heroine'
  | 'mogambo'
  | 'rajpal'
  | 'pankaj'
  | 'munnabhai'
  | 'manoj'
  | 'vadivelu'
  | 'rajini'
  | 'kamal'
  | 'vijay'
  | 'santhanam'
  | 'suriya'
  | 'yogibabu'
  | 'brahmanandam'
  | 'allu'
  | 'mahesh'
  | 'prabhas'
  | 'ntr'
  | 'pawan'
  | 'uttam'
  | 'feluda'
  | 'mithun'
  | 'jatayu'
  | 'utpal'
  | 'bhanu'
  | 'ashok'
  | 'laxmikant'
  | 'archi'
  | 'munimji';

export type CastMood =
  | 'comedy'
  | 'mass'
  | 'intense'
  | 'villain'
  | 'glam'
  | 'classic'
  | 'truth';

export interface CastMember {
  id: CastId;
  /** Filename inside public/cast/ (e.g. "baburao.webp") */
  fileName: string;
  canonicalName: string;
  industry:
    | 'Bollywood'
    | 'Kollywood'
    | 'Tollywood'
    | 'Tollygunge'
    | 'Marathi Cinema'
    | 'Paisa Decode';
  mood: CastMood;
  /** Primary pop-art rim glow hex */
  accent: string;
  /** Secondary halftone highlight hex */
  accentSecondary: string;
  /** Short comic sticker tag rendered on the poster corner */
  reactionTag: string;
}

export interface ResolvedSpeaker {
  cast: CastMember;
  /** Full URL safe for both localhost and GitHub Pages base paths */
  imageUrl: string;
  /** Localized actor / character name shown on the nameplate */
  displayName: string;
  /** Localized film title + year shown on the nameplate */
  filmLabel: string;
}

/**
 * Centralized, scalable dataset of custom-generated Indian cinema pop-art portraits.
 * To add a new star later:
 * 1. Drop a 320x320 WebP portrait into `public/cast/<id>.webp`
 * 2. Add one entry to `CAST_DATASET`
 * 3. Add matching actor/character keywords to `SPEAKER_MATCH_RULES`
 */
export const CAST_DATASET: Record<CastId, CastMember> = {
  baburao: {
    id: 'baburao',
    fileName: 'baburao.webp',
    canonicalName: 'Baburao / Paresh Rawal',
    industry: 'Bollywood',
    mood: 'comedy',
    accent: '#f5b82e',
    accentSecondary: '#38bdf8',
    reactionTag: 'ARRE DEVA!',
  },
  gabbar: {
    id: 'gabbar',
    fileName: 'gabbar.webp',
    canonicalName: 'Gabbar / Amjad Khan',
    industry: 'Bollywood',
    mood: 'villain',
    accent: '#ff3b5c',
    accentSecondary: '#f59e0b',
    reactionTag: 'KITNE EMI THE?',
  },
  amitabh: {
    id: 'amitabh',
    fileName: 'amitabh.webp',
    canonicalName: 'Amitabh Bachchan',
    industry: 'Bollywood',
    mood: 'intense',
    accent: '#f59e0b',
    accentSecondary: '#ef4444',
    reactionTag: 'RISHTEY MEIN',
  },
  srk: {
    id: 'srk',
    fileName: 'srk.webp',
    canonicalName: 'Shah Rukh Khan',
    industry: 'Bollywood',
    mood: 'mass',
    accent: '#ec4899',
    accentSecondary: '#f5b82e',
    reactionTag: 'PICTURE ABHI',
  },
  nana: {
    id: 'nana',
    fileName: 'nana.webp',
    canonicalName: 'Nana Patekar',
    industry: 'Bollywood',
    mood: 'intense',
    accent: '#f97316',
    accentSecondary: '#ff3b5c',
    reactionTag: 'CONTROL!',
  },
  akshay: {
    id: 'akshay',
    fileName: 'akshay.webp',
    canonicalName: 'Raju / Akshay Kumar',
    industry: 'Bollywood',
    mood: 'comedy',
    accent: '#14b8a6',
    accentSecondary: '#f5b82e',
    reactionTag: '25 DIN SCHEME',
  },
  heroine: {
    id: 'heroine',
    fileName: 'heroine.webp',
    canonicalName: 'Indian Cinema Diva',
    industry: 'Bollywood',
    mood: 'glam',
    accent: '#f43f5e',
    accentSecondary: '#f5b82e',
    reactionTag: 'MY FAVOURITE',
  },
  mogambo: {
    id: 'mogambo',
    fileName: 'mogambo.webp',
    canonicalName: 'Mogambo / Amrish Puri',
    industry: 'Bollywood',
    mood: 'villain',
    accent: '#a855f7',
    accentSecondary: '#f5b82e',
    reactionTag: 'KHUSH HUA!',
  },
  vadivelu: {
    id: 'vadivelu',
    fileName: 'vadivelu.webp',
    canonicalName: 'Vadivelu',
    industry: 'Kollywood',
    mood: 'comedy',
    accent: '#facc15',
    accentSecondary: '#22d3ee',
    reactionTag: 'AYYAYYO!',
  },
  rajini: {
    id: 'rajini',
    fileName: 'rajini.webp',
    canonicalName: 'Superstar Rajinikanth',
    industry: 'Kollywood',
    mood: 'mass',
    accent: '#f5b82e',
    accentSecondary: '#ff3b5c',
    reactionTag: 'THALAIVAR',
  },
  kamal: {
    id: 'kamal',
    fileName: 'kamal.webp',
    canonicalName: 'Kamal Haasan',
    industry: 'Kollywood',
    mood: 'intense',
    accent: '#ef4444',
    accentSecondary: '#94a3b8',
    reactionTag: 'AARAMBHIKALAMA',
  },
  vijay: {
    id: 'vijay',
    fileName: 'vijay.webp',
    canonicalName: 'Thalapathy Vijay',
    industry: 'Kollywood',
    mood: 'mass',
    accent: '#22d3ee',
    accentSecondary: '#f97316',
    reactionTag: 'VERITHANAM',
  },
  brahmanandam: {
    id: 'brahmanandam',
    fileName: 'brahmanandam.webp',
    canonicalName: 'Brahmanandam',
    industry: 'Tollywood',
    mood: 'comedy',
    accent: '#f59e0b',
    accentSecondary: '#2dd4bf',
    reactionTag: 'COMEDY KING',
  },
  allu: {
    id: 'allu',
    fileName: 'allu.webp',
    canonicalName: 'Allu Arjun',
    industry: 'Tollywood',
    mood: 'mass',
    accent: '#ef4444',
    accentSecondary: '#f5b82e',
    reactionTag: 'THAGGEDE LE',
  },
  mahesh: {
    id: 'mahesh',
    fileName: 'mahesh.webp',
    canonicalName: 'Mahesh Babu',
    industry: 'Tollywood',
    mood: 'mass',
    accent: '#38bdf8',
    accentSecondary: '#f5b82e',
    reactionTag: 'SUPERSTAR',
  },
  prabhas: {
    id: 'prabhas',
    fileName: 'prabhas.webp',
    canonicalName: 'Prabhas',
    industry: 'Tollywood',
    mood: 'intense',
    accent: '#f5b82e',
    accentSecondary: '#dc2626',
    reactionTag: 'BAAHUBALI',
  },
  uttam: {
    id: 'uttam',
    fileName: 'uttam.webp',
    canonicalName: 'Uttam Kumar',
    industry: 'Tollygunge',
    mood: 'classic',
    accent: '#f5b82e',
    accentSecondary: '#2dd4bf',
    reactionTag: 'MAHANAYAK',
  },
  feluda: {
    id: 'feluda',
    fileName: 'feluda.webp',
    canonicalName: 'Feluda / Jatayu',
    industry: 'Tollygunge',
    mood: 'classic',
    accent: '#10b981',
    accentSecondary: '#f5b82e',
    reactionTag: 'MAGAJASTRA',
  },
  mithun: {
    id: 'mithun',
    fileName: 'mithun.webp',
    canonicalName: 'Mithun Chakraborty',
    industry: 'Tollygunge',
    mood: 'intense',
    accent: '#ef4444',
    accentSecondary: '#f5b82e',
    reactionTag: 'MARBO EKHANE',
  },
  jatayu: {
    id: 'jatayu',
    fileName: 'jatayu.webp',
    canonicalName: 'Santosh Dutta / Jatayu',
    industry: 'Tollygunge',
    mood: 'comedy',
    accent: '#f5b82e',
    accentSecondary: '#22d3ee',
    reactionTag: 'HIGHLY SUSPICIOUS!',
  },
  utpal: {
    id: 'utpal',
    fileName: 'utpal.webp',
    canonicalName: 'Utpal Dutt',
    industry: 'Tollygunge',
    mood: 'villain',
    accent: '#a855f7',
    accentSecondary: '#f5b82e',
    reactionTag: 'E BARO KATHIN',
  },
  bhanu: {
    id: 'bhanu',
    fileName: 'bhanu.webp',
    canonicalName: 'Bhanu / Paran Bandopadhyay',
    industry: 'Tollygunge',
    mood: 'comedy',
    accent: '#14b8a6',
    accentSecondary: '#f5b82e',
    reactionTag: 'MASIMA MALPOA!',
  },
  rajpal: {
    id: 'rajpal',
    fileName: 'rajpal.webp',
    canonicalName: 'Rajpal Yadav',
    industry: 'Bollywood',
    mood: 'comedy',
    accent: '#f97316',
    accentSecondary: '#facc15',
    reactionTag: 'PAANI PAANI!',
  },
  pankaj: {
    id: 'pankaj',
    fileName: 'pankaj.webp',
    canonicalName: 'Pankaj Tripathi',
    industry: 'Bollywood',
    mood: 'classic',
    accent: '#f59e0b',
    accentSecondary: '#14b8a6',
    reactionTag: 'GURUJEE GYAN',
  },
  munnabhai: {
    id: 'munnabhai',
    fileName: 'munnabhai.webp',
    canonicalName: 'Munna Bhai / Circuit',
    industry: 'Bollywood',
    mood: 'mass',
    accent: '#f59e0b',
    accentSecondary: '#ec4899',
    reactionTag: 'TENSION NAHI!',
  },
  manoj: {
    id: 'manoj',
    fileName: 'manoj.webp',
    canonicalName: 'Manoj Bajpayee',
    industry: 'Bollywood',
    mood: 'intense',
    accent: '#ef4444',
    accentSecondary: '#f59e0b',
    reactionTag: 'MINIMUM GUY',
  },
  santhanam: {
    id: 'santhanam',
    fileName: 'santhanam.webp',
    canonicalName: 'Santhanam / Vivek',
    industry: 'Kollywood',
    mood: 'comedy',
    accent: '#22d3ee',
    accentSecondary: '#ec4899',
    reactionTag: 'COUNTER PUNCH!',
  },
  suriya: {
    id: 'suriya',
    fileName: 'suriya.webp',
    canonicalName: 'Suriya',
    industry: 'Kollywood',
    mood: 'intense',
    accent: '#f97316',
    accentSecondary: '#ef4444',
    reactionTag: 'ROLEX SIR',
  },
  yogibabu: {
    id: 'yogibabu',
    fileName: 'yogibabu.webp',
    canonicalName: 'Yogi Babu',
    industry: 'Kollywood',
    mood: 'comedy',
    accent: '#84cc16',
    accentSecondary: '#f5b82e',
    reactionTag: 'ENNAMMA IPPADI!',
  },
  ntr: {
    id: 'ntr',
    fileName: 'ntr.webp',
    canonicalName: 'Jr. NTR / Ram Charan',
    industry: 'Tollywood',
    mood: 'mass',
    accent: '#f97316',
    accentSecondary: '#3b82f6',
    reactionTag: 'RRR MASS',
  },
  pawan: {
    id: 'pawan',
    fileName: 'pawan.webp',
    canonicalName: 'Pawan Kalyan',
    industry: 'Tollywood',
    mood: 'mass',
    accent: '#ef4444',
    accentSecondary: '#f5b82e',
    reactionTag: 'POWER STAR',
  },
  ashok: {
    id: 'ashok',
    fileName: 'ashok.webp',
    canonicalName: 'Ashok Saraf',
    industry: 'Marathi Cinema',
    mood: 'comedy',
    accent: '#f97316',
    accentSecondary: '#ec4899',
    reactionTag: 'DHANANJAY MANE',
  },
  laxmikant: {
    id: 'laxmikant',
    fileName: 'laxmikant.webp',
    canonicalName: 'Laxmikant Berde',
    industry: 'Marathi Cinema',
    mood: 'comedy',
    accent: '#f59e0b',
    accentSecondary: '#22d3ee',
    reactionTag: 'LAKSHYA!',
  },
  archi: {
    id: 'archi',
    fileName: 'archi.webp',
    canonicalName: 'Rinku Rajguru (Archi)',
    industry: 'Marathi Cinema',
    mood: 'glam',
    accent: '#ec4899',
    accentSecondary: '#f59e0b',
    reactionTag: 'MARATHIT SANGITLA',
  },
  munimji: {
    id: 'munimji',
    fileName: 'munimji.webp',
    canonicalName: 'Paisa Munimji',
    industry: 'Paisa Decode',
    mood: 'truth',
    accent: '#23c778',
    accentSecondary: '#f5b82e',
    reactionTag: 'REALITY CHECK',
  },
};

export const ALL_CAST_IDS: readonly CastId[] = Object.keys(CAST_DATASET) as CastId[];

interface SpeakerMatchRule {
  castId: CastId;
  /** Substrings matched case-insensitively across Latin + Devanagari + Bengali + Tamil + Telugu */
  keywords: readonly string[];
}

const SPEAKER_MATCH_RULES: readonly SpeakerMatchRule[] = [
  // Reality-check / math fact beats first so they always show Munimji lifting the blindfold
  {
    castId: 'munimji',
    keywords: [
      '20/4/10',
      'home math',
      'wedding math',
      'runway math',
      'founder math',
      'होम लोन',
      'शादी का सच',
      'रनवे',
      'स्टार्टअप का सच',
      'হোম লোন',
      'বিয়ের বাস্তব',
      'রানওয়ে',
      'স্টার্টআপ সত্য',
      'ஹோம் லோன்',
      'கல்யாண உண்மை',
      'ரன்வே',
      'ஸ்டார்ட்அப் உண்மை',
      'హోమ్ లోన్',
      'పెళ్లి నిజం',
      'రన్‌వే',
      'స్టార్టప్ నిజం',
      'लग्नाचं वास्तव',
      'खरं वास्तव',
      'বাস্তব সত্য',
      'reality check',
      'munimji',
      'मुनीमजी',
      'মুনিমজি',
      'முனீம்ஜி',
      'మునీంజీ',
      'असली हिसाब',
      'বাস্তব হিসেব',
      'நிஜக் கணக்கு',
      'అసలు లెక్క',
      'अस्सल हिशोब',
    ],
  },
  // Tamil Kollywood (dedicated portraits first)
  {
    castId: 'santhanam',
    keywords: ['santhanam', 'சந்தானம்', 'vivek', 'விவேக்', 'goundamani', 'கவுண்டமணி', 'பாஸ் என்கிற பாஸ்கரன்'],
  },
  {
    castId: 'yogibabu',
    keywords: ['yogi babu', 'யோகி பாபு', 'yogibabu'],
  },
  {
    castId: 'suriya',
    keywords: ['suriya', 'சூர்யா', 'சூரரைப் போற்று', 'ரோலக்ஸ்'],
  },
  {
    castId: 'vadivelu',
    keywords: ['vadivelu', 'வடிவேலு', 'கைப்புள்ள', 'நேசமணி', 'வின்னர்'],
  },
  {
    castId: 'rajini',
    keywords: ['rajini', 'ரஜினிகாந்த்', 'பாட்ஷா', 'படையப்பா', 'எந்திரன்', 'ஜெயிலர்'],
  },
  {
    castId: 'kamal',
    keywords: ['kamal', 'கமல்ஹாசன்', 'விக்ரம்'],
  },
  {
    castId: 'vijay',
    keywords: ['vijay', 'விஜய்', 'மாஸ்டர்', 'கில்லி', 'லியோ'],
  },
  // Telugu Tollywood
  {
    castId: 'ntr',
    keywords: ['ntr', 'ఎన్టీఆర్', 'రామ్ చరణ్', 'ram charan', 'rrr'],
  },
  {
    castId: 'pawan',
    keywords: ['pawan', 'పవన్ కళ్యాణ్', 'గబ్బర్ సింగ్', 'అత్తారింటికి'],
  },
  {
    castId: 'brahmanandam',
    keywords: ['brahmanandam', 'బ్రహ్మానందం', 'నవీన్ పొలిశెట్టి', 'నవీన్', 'భట్టు', 'జయసూర్య', 'పద్మశ్రీ', 'sunil', 'సునీల్', 'vennela', 'వెన్నెల కిషోర్'],
  },
  {
    castId: 'allu',
    keywords: ['allu', 'अल्लू अर्जुन', 'అల్లు అర్జున్', 'పుష్ప', 'पुष्पा', 'pushpa', 'అల వైకుంఠపురములో'],
  },
  {
    castId: 'mahesh',
    keywords: ['mahesh', 'మహేష్ బాబు', 'పోకిరి', 'అతడు', 'దూకుడు', 'ఖలేజా', 'బిజినెస్‌మ్యాన్'],
  },
  {
    castId: 'prabhas',
    keywords: ['prabhas', 'ప్రభాస్', 'బాహుబలి', 'సలార్'],
  },
  // Bengali Tollygunge
  {
    castId: 'jatayu',
    keywords: ['jatayu', 'জটায়ু', 'সন্তোষ দত্ত', 'santosh dutta'],
  },
  {
    castId: 'utpal',
    keywords: ['utpal', 'উৎপল দত্ত', 'হীরক রাজার', 'গোলমাল'],
  },
  {
    castId: 'bhanu',
    keywords: ['bhanu', 'ভানু', 'পরাণ', 'paran', 'রবি ঘোষ', 'রবি ঘোষ ও তপেন', 'রুদ্রনীল', 'খরাজ'],
  },
  {
    castId: 'uttam',
    keywords: ['uttam', 'উত্তম কুমার', 'প্রসেনজিৎ', 'দেব', 'নায়ক', 'চ্যালেঞ্জ'],
  },
  {
    castId: 'feluda',
    keywords: ['feluda', 'সৌমিত্র', 'ফেলুদা', 'সোনার কেল্লা', 'ফেলুনাথ', 'গুপী'],
  },
  {
    castId: 'mithun',
    keywords: ['mithun', 'মিঠুন', 'ফাটাকেষ্ট'],
  },
  // Marathi Cinema
  {
    castId: 'laxmikant',
    keywords: ['laxmikant', 'लक्ष्मीकांत बेर्डे', 'लक्ष्या', 'झपाटलेला', 'धूमधडाका'],
  },
  {
    castId: 'archi',
    keywords: ['rinku', 'रिंकू राजगुरू', 'आर्ची', 'archi', 'सैराट', 'sairat'],
  },
  {
    castId: 'ashok',
    keywords: ['ashok', 'अशोक सराफ', 'प्रथमेश परब', 'स्वप्नील जोशी', 'अंकुश चौधरी', 'रितेश देशमुख', 'धनंजय माने', 'दगडू', 'मकरंद अनासपुरे', 'भरत जाधव'],
  },
  // Heroines / Divas (Hindi & Telugu)
  {
    castId: 'heroine',
    keywords: ['kareena', 'करीना कपूर', 'alia', 'आलिया भट्ट', 'రమ్యకృష్ణ', 'శివగామి', 'deepika', 'priyanka', 'विद्या बालन', 'कंगना'],
  },
  // Bollywood Legends
  {
    castId: 'rajpal',
    keywords: ['rajpal', 'राजपाल यादव', 'छोटा पंडित', 'बंड्या', 'चुप चुप के', 'भूल भुलैया'],
  },
  {
    castId: 'pankaj',
    keywords: ['pankaj', 'पंकज त्रिपाठी', 'कालीन भैया', 'मिर्ज़ापुर', 'स्त्री'],
  },
  {
    castId: 'munnabhai',
    keywords: ['munna bhai', 'munnabhai', 'संजय दत्त', 'sanjay', 'अरशद वारसी', 'arshad', 'सर्किट', 'मुन्ना भाई'],
  },
  {
    castId: 'manoj',
    keywords: ['manoj', 'मनोज बाजपेयी', 'सरदार ख़ान', 'तिग्मांशु', 'गैंग्स ऑफ़ वासेपुर', 'फैमिली मैन'],
  },
  {
    castId: 'baburao',
    keywords: ['paresh', 'baburao', 'परेश रावल', 'बाबूराव', 'हेरा फेरी', 'hera pheri'],
  },
  {
    castId: 'gabbar',
    keywords: ['amjad', 'gabbar', 'अमजद ख़ान', 'गब्बर', 'प्रवीण तरडे', 'नागराज मंजुळे', 'शोले', 'sholay'],
  },
  {
    castId: 'mogambo',
    keywords: ['amrish', 'mogambo', 'अमरीश पुरी', 'मोगैम्बो', 'mr. india', 'मिस्टर इंडिया'],
  },
  {
    castId: 'nana',
    keywords: ['nana', 'नाना पाटेकर', 'उदय शेट्टी', 'सनी देओल', 'sunny', 'अजय देवगन', 'ajay', 'वेलकम', 'दामिनी', 'नटसम्राट'],
  },
  {
    castId: 'amitabh',
    keywords: ['amitabh', 'अमिताभ बच्चन', 'deewaar', 'shahenshah', 'don'],
  },
  {
    castId: 'srk',
    keywords: ['shah rukh', 'srk', 'शाहरुख़ ख़ान', 'hrithik', 'ऋतिक रोशन', 'ranbir', 'रणबीर कपूर', 'aamir', 'आमिर ख़ान', 'salman', 'सलमान ख़ान'],
  },
  {
    castId: 'akshay',
    keywords: ['akshay', 'अक्षय कुमार', 'अनिल कपूर', 'मजनू भाई', 'ranveer', 'रणवीर सिंह', 'john', 'जॉन अब्राहम'],
  },
];

const LOCALE_DEFAULT_CAST: Record<LocaleCode, CastId> = {
  en: 'baburao',
  hi: 'baburao',
  bn: 'feluda',
  ta: 'vadivelu',
  te: 'brahmanandam',
  mr: 'ashok',
};

export function getCastImageUrl(fileName: string): string {
  const envBase = import.meta.env?.BASE_URL;
  const base = typeof envBase === 'string' && envBase.length > 0 ? envBase : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}cast/${fileName}`;
}

export function resolveCastForSpeaker(params: {
  icon?: string;
  film?: string;
  year?: number;
  locale?: LocaleCode;
}): ResolvedSpeaker {
  const { icon = '', film = '', year, locale = 'en' } = params;
  const haystack = `${icon} ${film}`.toLowerCase();

  let matchedId: CastId = LOCALE_DEFAULT_CAST[locale] ?? 'munimji';

  if (!icon.trim() && !film.trim()) {
    matchedId = 'munimji';
  } else {
    for (const rule of SPEAKER_MATCH_RULES) {
      if (rule.keywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
        matchedId = rule.castId;
        break;
      }
    }
  }

  const cast = CAST_DATASET[matchedId];
  const displayName = icon.trim() || cast.canonicalName;
  const filmLabel = film.trim()
    ? year
      ? `${film} (${year})`
      : film
    : cast.industry;

  return {
    cast,
    imageUrl: getCastImageUrl(cast.fileName),
    displayName,
    filmLabel,
  };
}
