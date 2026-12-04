import type {
  DecisionMode,
  DecisionResult,
  DialogueSelection,
  KineticWord,
  LanguageMode,
  MonologueBeat,
} from '../types';
import { buildFilmyMonologue } from './monologueBuilder.ts';
import { formatCompactINR, formatINR } from '../utils/formatters.ts';

interface LifeBeatVariant {
  id: string;
  film: string;
  year: number;
  hinglish: (r: DecisionResult) => { kicker: string; text: string; hl: Record<string, KineticWord['highlight']> };
  english: (r: DecisionResult) => { kicker: string; text: string; hl: Record<string, KineticWord['highlight']> };
}

function tokenize(
  sentence: string,
  highlights: Record<string, KineticWord['highlight']> = {}
): KineticWord[] {
  return sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const clean = raw.replace(/[^a-zA-Z0-9₹%]/g, '').toLowerCase();
      const rawLower = raw.toLowerCase();
      for (const [key, hl] of Object.entries(highlights)) {
        const keyLower = key.toLowerCase();
        if (clean === keyLower || rawLower === keyLower || (keyLower.length >= 4 && rawLower.includes(keyLower))) {
          return { text: raw, highlight: hl };
        }
      }
      return { text: raw };
    });
}

const LIFE_HISTORY_KEY = 'le-lu-kya:life-dialogue-history:v1';

function pickVariant(slotKey: string, variants: readonly LifeBeatVariant[]): LifeBeatVariant {
  if (variants.length <= 1) return variants[0];
  let history: Record<string, string[]> = {};
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(LIFE_HISTORY_KEY) : null;
    if (raw) history = JSON.parse(raw) as Record<string, string[]>;
  } catch {
    history = {};
  }
  const seen = Array.isArray(history[slotKey]) ? history[slotKey] : [];
  let unseen = variants.filter((v) => !seen.includes(v.id));
  if (unseen.length === 0) {
    const lastId = seen[seen.length - 1];
    unseen = variants.filter((v) => v.id !== lastId);
    history[slotKey] = [];
  }
  const chosen = unseen[Math.floor(Math.random() * unseen.length)] ?? variants[0];
  history[slotKey] = [...(history[slotKey] ?? []), chosen.id].slice(-variants.length);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LIFE_HISTORY_KEY, JSON.stringify(history));
    }
  } catch {
    // Ignore storage errors
  }
  return chosen;
}

const MODE_HOOKS: Record<Exclude<DecisionMode, 'product'>, readonly LifeBeatVariant[]> = {
  car: [
    {
      id: 'car-hook-dhoom',
      film: 'Dhoom',
      year: 2004,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // DHOOM MACHALE?',
        text: `DHOOM MACHANE SE PEHLE ${formatCompactINR(r.primaryAmount)} KA HISAB DEKH LE!`,
        hl: { dhoom: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // BEFORE THE TEST DRIVE',
        text: `HOLD THE KEYS! CHECK ${formatCompactINR(r.primaryAmount)} AGAINST YOUR PAYCHECK FIRST!`,
        hl: { keys: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'car-hook-znmd',
      film: 'Zindagi Na Milegi Dobara',
      year: 2011,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // ROAD TRIP SAPNA',
        text: `ROAD TRIP ACHHA HAI, PAR ${formatCompactINR(r.primaryAmount)} KI GAADI TERI SALARY JHEL PAYEGI?`,
        hl: { gaadi: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // DREAM DRIVE',
        text: `ROAD TRIPS ARE FUN, BUT CAN YOUR SALARY SURVIVE ${formatCompactINR(r.primaryAmount)}?`,
        hl: { survive: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'car-hook-welcome',
      film: 'Welcome',
      year: 2007,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // SHOWROOM FEVER',
        text: `CONTROL UDAY! SHOWROOM MEIN ${formatCompactINR(r.primaryAmount)} SIGN KARNE SE PEHLE RUK!`,
        hl: { control: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // SHOWROOM FEVER',
        text: `STEP AWAY FROM THE DEALER! CHECK ${formatCompactINR(r.primaryAmount)} BEFORE YOU SIGN!`,
        hl: { dealer: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
  ],
  home: [
    {
      id: 'home-hook-deewaar',
      film: 'Deewaar',
      year: 1975,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // MERE PAAS BANGLA HAI?',
        text: `BANGLA CHAHIYE? ${formatCompactINR(r.primaryAmount)} KA FLAT 20 SAAL KA WAADA HAI!`,
        hl: { bangla: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // THE 20-YEAR VOW',
        text: `BUYING A ${formatCompactINR(r.primaryAmount)} HOME IS A 20-YEAR COMMITMENT — CHECK THE MATH!`,
        hl: { '20-year': 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'home-hook-wake-up-sid',
      film: 'Wake Up Sid',
      year: 2009,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // APNA GHAR',
        text: `APNA GHAR SABKA SAPNA HAI, PAR ${formatCompactINR(r.primaryAmount)} KA EMI CHECK KAR!`,
        hl: { sapna: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // OWN ROOF',
        text: `EVERYONE DREAMS OF OWNING — LET’S TEST ${formatCompactINR(r.primaryAmount)} AGAINST REALITY!`,
        hl: { reality: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'home-hook-hera-pheri',
      film: 'Hera Pheri',
      year: 2000,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // BROKER ALERT',
        text: `BROKER BOLEGA LAST FLAT HAI! PAR ${formatCompactINR(r.primaryAmount)} TERA BUDGET JHELEGA?`,
        hl: { broker: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // BROKER PRESSURE',
        text: `BROKERS ALWAYS SAY LAST UNIT! CAN YOUR BUDGET HANDLE ${formatCompactINR(r.primaryAmount)}?`,
        hl: { brokers: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
  ],
  shaadi: [
    {
      id: 'shaadi-hook-bbb',
      film: 'Band Baaja Baaraat',
      year: 2010,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // BAND BAAJA BUDGET',
        text: `SHAADI 2 DIN KI HAI, PAR ${formatCompactINR(r.primaryAmount)} KA BILL SAALON CHALEGA!`,
        hl: { shaadi: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // BIG FAT BILL',
        text: `A WEDDING LASTS 2 DAYS, BUT ${formatCompactINR(r.primaryAmount)} HITS FOR YEARS!`,
        hl: { years: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'shaadi-hook-ddlj',
      film: 'Dilwale Dulhania Le Jayenge',
      year: 1995,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // LOG KYA KAHENGE',
        text: `PANEER TIKKA KE LIYE ${formatCompactINR(r.primaryAmount)} UDAA RAHA HAI? ZARA RUK!`,
        hl: { paneer: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // RELATIVES VS SAVINGS',
        text: `SPENDING ${formatCompactINR(r.primaryAmount)} TO IMPRESS 400 RELATIVES? CHECK THIS FIRST!`,
        hl: { relatives: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'shaadi-hook-3idiots',
      film: '3 Idiots',
      year: 2009,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // ALL IS WELL?',
        text: `ALL IS WELL BOLNE SE ${formatCompactINR(r.primaryAmount)} KA CATERING BILL KAM NAHI HOGA!`,
        hl: { catering: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // REALITY CHECK',
        text: `CHANTING ALL IS WELL WON’T SHRINK A ${formatCompactINR(r.primaryAmount)} WEDDING BILL!`,
        hl: { wedding: 'crimson', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
  ],
  'quit-job': [
    {
      id: 'quit-hook-tamasha',
      film: 'Tamasha',
      year: 2015,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // RESIGNATION DRAFT',
        text: `HR KO MAIL BHEJNE SE PEHLE APNA ${r.headlineMetricValue} RUNWAY DEKH LE!`,
        hl: { mail: 'crimson', [r.headlineMetricValue]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // DRAFT RESIGNATION',
        text: `BEFORE HITTING SEND TO HR, CHECK YOUR ${r.headlineMetricValue} RUNWAY!`,
        hl: { send: 'crimson', [r.headlineMetricValue]: 'box-gold' },
      }),
    },
    {
      id: 'quit-hook-3idiots',
      film: '3 Idiots',
      year: 2009,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // PASSION VS RENT',
        text: `PASSION FOLLOW KARNA GREAT HAI, PAR HAR MAHINE ${r.secondaryMetricValue} BILL AATA HAI!`,
        hl: { passion: 'gold', [r.secondaryMetricValue]: 'box-crimson' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // PASSION VS RENT',
        text: `FOLLOWING PASSION IS GREAT, YET ${r.secondaryMetricValue} IN BILLS STILL KNOCKS MONTHLY!`,
        hl: { passion: 'gold', [r.secondaryMetricValue]: 'box-crimson' },
      }),
    },
    {
      id: 'quit-hook-znmd',
      film: 'Zindagi Na Milegi Dobara',
      year: 2011,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // CAREER BREAK',
        text: `BAG PACK KARNE SE PEHLE DEKH — TERE PAAS ${r.headlineMetricValue} KA BACKUP HAI!`,
        hl: { backup: 'gold', [r.headlineMetricValue]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // CAREER BREAK',
        text: `BEFORE PACKING YOUR BAGS — YOUR SAVINGS GIVE YOU ${r.headlineMetricValue} OF RUNWAY!`,
        hl: { runway: 'gold', [r.headlineMetricValue]: 'box-gold' },
      }),
    },
  ],
  startup: [
    {
      id: 'startup-hook-rocket',
      film: 'Rocket Singh: Salesman of the Year',
      year: 2009,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // FOUNDER MODE',
        text: `ZERO SE HERO BANNA HAI? PEHLE ${formatCompactINR(r.primaryAmount)} SEED KA REALITY CHECK!`,
        hl: { hero: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // FOUNDER MODE',
        text: `READY TO BUILD FROM ZERO? TEST YOUR ${formatCompactINR(r.primaryAmount)} SEED PLAN FIRST!`,
        hl: { zero: 'gold', [formatCompactINR(r.primaryAmount)]: 'box-gold' },
      }),
    },
    {
      id: 'startup-hook-guru',
      film: 'Guru',
      year: 2007,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // BADA SAPNA',
        text: `BADA BUSINESS KHOLNA HAI? ${r.secondaryMetricValue} MONTHLY BURN JHELNE KI TAAQAT DEKH!`,
        hl: { burn: 'crimson', [r.secondaryMetricValue]: 'box-crimson' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // BIG DREAM',
        text: `DREAMING BIG IS FREE — SURVIVING ${r.secondaryMetricValue} MONTHLY BURN IS THE REAL TEST!`,
        hl: { burn: 'crimson', [r.secondaryMetricValue]: 'box-crimson' },
      }),
    },
    {
      id: 'startup-hook-gully',
      film: 'Gully Boy',
      year: 2019,
      hinglish: (r) => ({
        kicker: 'SCENE 01 // APNA STARTUP',
        text: `PITCH DECK READY HAI, PAR TERA ${r.headlineMetricValue} SURVIVAL RUNWAY KYA KEHTA HAI?`,
        hl: { pitch: 'gold', [r.headlineMetricValue]: 'box-gold' },
      }),
      english: (r) => ({
        kicker: 'SCENE 01 // STARTUP REALITY',
        text: `YOUR PITCH DECK LOOKS SLICK — NOW CHECK YOUR ${r.headlineMetricValue} SURVIVAL RUNWAY!`,
        hl: { survival: 'gold', [r.headlineMetricValue]: 'box-gold' },
      }),
    },
  ],
};

const MODE_TRUTHS: Record<Exclude<DecisionMode, 'product'>, readonly LifeBeatVariant[]> = {
  car: [
    {
      id: 'car-truth-depreciation',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'SHOWROOM SE BAHAR NIKALTE HI GAADI 15% GIR JAATI HAI — PAR EMI FULL CHALTI HAI!',
        hl: { '15%': 'box-crimson', emi: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'THE MOMENT YOU DRIVE OUT, YOUR CAR LOSES 15% VALUE — WHILE THE EMI NEVER DROPS!',
        hl: { '15%': 'box-crimson', emi: 'crimson' },
      }),
    },
    {
      id: 'car-truth-running',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // ASLI KHARCHA',
        text: 'GAADI SIRF EMI NAHI — PETROL, INSURANCE, PARKING AUR SERVICE HAR MAHINE KHOON CHUSTE HAIN!',
        hl: { petrol: 'gold', insurance: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // HIDDEN REALITY',
        text: 'A CAR IS NEVER JUST EMI — FUEL, INSURANCE, PARKING, AND SERVICE DRAIN YOU MONTHLY!',
        hl: { fuel: 'gold', drain: 'crimson' },
      }),
    },
    {
      id: 'car-truth-flex',
      film: 'Reality Check',
      year: 2026,
      hinglish: (r) => ({
        kicker: 'SCENE 02 // FLEX VS REALITY',
        text: `INSTAGRAM REEL 1 DIN CHALTI HAI — ${r.secondaryMetricValue} 4 SAAL TAK HAR MAHINE KATEGA!`,
        hl: { reel: 'gold', [r.secondaryMetricValue]: 'box-crimson' },
      }),
      english: (r) => ({
        kicker: 'SCENE 02 // FLEX VS REALITY',
        text: `THE SHOWROOM FLEX LASTS ONE WEEKEND — ${r.secondaryMetricValue} HITS YOUR ACCOUNT FOR 4 YEARS!`,
        hl: { flex: 'gold', [r.secondaryMetricValue]: 'box-crimson' },
      }),
    },
  ],
  home: [
    {
      id: 'home-truth-double',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: '20 SAAL KE LOAN MEIN BANK KO ALMOST DOUBLE PAISA MILTA HAI — INTEREST HI ASLI TRAP HAI!',
        hl: { double: 'box-crimson', interest: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'ON A 20-YEAR LOAN YOU PAY NEARLY DOUBLE — BANK INTEREST IS THE SILENT WEALTH KILLER!',
        hl: { double: 'box-crimson', interest: 'crimson' },
      }),
    },
    {
      id: 'home-truth-stamp',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // HIDDEN COSTS',
        text: 'FLAT PRICE SIRF SHURUAAT HAI — STAMP DUTY, REGISTRATION AUR INTERIORS ALAG SE LAGTE HAIN!',
        hl: { stamp: 'crimson', interiors: 'gold' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // HIDDEN COSTS',
        text: 'THE TICKET PRICE IS JUST STEP ONE — STAMP DUTY, REGISTRY, AND INTERIORS HIT EXTRA!',
        hl: { stamp: 'crimson', extra: 'gold' },
      }),
    },
    {
      id: 'home-truth-rent',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // RENT VS EMI',
        text: 'RENT DENA WASTE NAHI HAI — PAR AADHI SALARY EMI MEIN PHASANA 20 SAAL KA JAIL HAI!',
        hl: { rent: 'emerald', jail: 'box-crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // RENT VS EMI',
        text: 'RENTING IS NOT DEAD MONEY — LOCKING HALF YOUR PAY INTO A 20-YEAR EMI IS!',
        hl: { renting: 'emerald', emi: 'box-crimson' },
      }),
    },
  ],
  shaadi: [
    {
      id: 'shaadi-truth-log',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'LOG KYA KAHENGE 2 DIN CHALTA HAI — PAR 13.5% PERSONAL LOAN 3 SAAL TAK RULATA HAI!',
        hl: { '13.5%': 'box-crimson', loan: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'WHAT WILL RELATIVES SAY LASTS 2 DAYS — A 13.5% WEDDING LOAN HURTS FOR 3 YEARS!',
        hl: { '13.5%': 'box-crimson', loan: 'crimson' },
      }),
    },
    {
      id: 'shaadi-truth-paneer',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // ASLI SACH',
        text: '400 RISHTEDAAR PANEER TIKKA KHA KE BHOOL JAYENGE — BILL SIRF TUMHEIN BHARNA HAI!',
        hl: { paneer: 'gold', bill: 'box-crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // HARD TRUTH',
        text: '400 GUESTS WILL FORGET THE MENU BY MONDAY — YOU ARE THE ONE PAYING THE BILL!',
        hl: { forget: 'gold', bill: 'box-crimson' },
      }),
    },
    {
      id: 'shaadi-truth-start',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // NEW CHAPTER',
        text: 'NAYI ZINDAGI MEMORIES SE SHURU HONI CHAHIYE, CREDIT CARD KE BOJH SE NAHI!',
        hl: { memories: 'emerald', credit: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // NEW CHAPTER',
        text: 'A MARRIAGE SHOULD START WITH MEMORIES AND PEACE — NOT CREDIT CARD DEBT!',
        hl: { memories: 'emerald', debt: 'crimson' },
      }),
    },
  ],
  'quit-job': [
    {
      id: 'quit-truth-panic',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'BINA EMERGENCY FUND KE RESIGN KIYA TOH 2ND MONTH MEIN HI DESPERATE OFFER LENA PADEGA!',
        hl: { emergency: 'gold', desperate: 'box-crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'QUIT WITHOUT RUNWAY AND BY MONTH TWO YOU WILL ACCEPT ANY DESPERATE LOWBALL OFFER!',
        hl: { runway: 'gold', lowball: 'box-crimson' },
      }),
    },
    {
      id: 'quit-truth-landlord',
      film: 'Reality Check',
      year: 2026,
      hinglish: (r) => ({
        kicker: 'SCENE 02 // 1 TAREEKH REALITY',
        text: `SALARY RUK JAATI HAI, PAR ${r.cityProfile.detected ? r.cityProfile.city.toUpperCase() : 'INDIA'} KA LANDLORD 1 TAREEKH KO HI AATA HAI!`,
        hl: { landlord: 'crimson', salary: 'gold' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // 1ST OF THE MONTH',
        text: 'YOUR SALARY STOPS ON DAY ONE, BUT YOUR LANDLORD AND GROCERY BILLS NEVER PAUSE!',
        hl: { landlord: 'crimson', never: 'gold' },
      }),
    },
    {
      id: 'quit-truth-freedom',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // ASLI FREEDOM',
        text: 'TRUE FREEDOM TAB AATI HAI JAB 6+ MAHINE KA CASH BANK MEIN HO — BINA PANIC KE!',
        hl: { freedom: 'emerald', cash: 'gold' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // REAL LEVERAGE',
        text: 'REAL CAREER LEVERAGE COMES FROM 6+ MONTHS OF LIQUID CASH — NOT ANGRY RESIGNATIONS!',
        hl: { leverage: 'emerald', cash: 'gold' },
      }),
    },
  ],
  startup: [
    {
      id: 'startup-truth-oxygen',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: '90% STARTUPS IDEA SE NAHI, RUNWAY KHATAM HONE SE BAND HOTE HAIN — CASH IS OXYGEN!',
        hl: { '90%': 'box-crimson', oxygen: 'gold' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BLINDFOLD OFF',
        text: 'MOST STARTUPS DO NOT DIE FROM BAD IDEAS — THEY DIE WHEN CASH RUNS OUT!',
        hl: { cash: 'box-crimson', die: 'crimson' },
      }),
    },
    {
      id: 'startup-truth-customers',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // FOUNDER TRUTH',
        text: 'DAY JOB CHHODNE SE PEHLE PAYING CUSTOMERS LAO — PITCH DECK SE GHAR NAHI CHALTA!',
        hl: { customers: 'emerald', pitch: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // FOUNDER TRUTH',
        text: 'GET PAYING CUSTOMERS BEFORE QUITTING YOUR SALARY — A PITCH DECK DOES NOT PAY RENT!',
        hl: { customers: 'emerald', rent: 'crimson' },
      }),
    },
    {
      id: 'startup-truth-revenue',
      film: 'Reality Check',
      year: 2026,
      hinglish: () => ({
        kicker: 'SCENE 02 // BURN REALITY',
        text: 'REVENUE LATE AATA HAI, PAR RENT, SERVER AUR BILLS 1 TAREEKH KO HI AA JAATE HAIN!',
        hl: { revenue: 'gold', bills: 'crimson' },
      }),
      english: () => ({
        kicker: 'SCENE 02 // BURN REALITY',
        text: 'REVENUE ALWAYS ARRIVES LATE, WHILE RENT, SERVERS, AND BILLS ARRIVE RIGHT ON TIME!',
        hl: { revenue: 'gold', bills: 'crimson' },
      }),
    },
  ],
};

/**
 * Builds a punchy, 5-beat readable Bollywood drama monologue for any of the 6 decision modes.
 * Product mode delegates directly to the 100-template catalog; life modes use short, fun,
 * non-repeating Bollywood variations + blindfold-removing Indian reality facts.
 */
export function buildDecisionMonologue(
  result: DecisionResult,
  language: LanguageMode,
  productSelection?: DialogueSelection
): MonologueBeat[] {
  if (result.mode === 'product' && result.productAffordability) {
    return buildFilmyMonologue(result.productAffordability, language, productSelection);
  }

  const isEn = language === 'english';
  const mode = result.mode as Exclude<DecisionMode, 'product'>;
  const hookVariant = pickVariant(`hook:${mode}`, MODE_HOOKS[mode]);
  const truthVariant = pickVariant(`truth:${mode}`, MODE_TRUTHS[mode]);
  const hookLoc = hookVariant[language](result);
  const truthLoc = truthVariant[language](result);
  const verdictTone: 'emerald' | 'gold' | 'crimson' =
    result.verdict === 'easy' ? 'emerald' : result.verdict === 'stretch' ? 'gold' : 'crimson';

  const beats: MonologueBeat[] = [
    {
      id: `${mode}-hook`,
      kicker: hookLoc.kicker,
      words: tokenize(hookLoc.text, hookLoc.hl),
      filmCredit: `${hookVariant.film} (${hookVariant.year})`,
      cameraEffect: 'slam',
      minDurationMs: 2400,
    },
    {
      id: `${mode}-truth`,
      kicker: truthLoc.kicker,
      statCallout: {
        text: result.headlineMetricValue,
        tone: result.headlineMetricTone,
      },
      words: tokenize(truthLoc.text, truthLoc.hl),
      cameraEffect: result.headlineMetricTone === 'crimson' ? 'shake' : 'zoom-in',
      minDurationMs: 2600,
    },
    {
      id: `${mode}-secondary`,
      kicker: `SCENE 03 // ${result.secondaryMetricLabel}`,
      statCallout: {
        text: result.secondaryMetricValue,
        tone: result.secondaryMetricTone,
      },
      words: tokenize(
        isEn
          ? `YOUR TAKE-HOME IS ${formatINR(result.netMonthly)}/MO — FEEL THAT ${result.secondaryMetricValue} HIT!`
          : `TERI NET SALARY ${formatINR(result.netMonthly)}/MO HAI — YE ${result.secondaryMetricValue} KA PRESSURE DEKH!`,
        { [formatINR(result.netMonthly)]: 'gold', [result.secondaryMetricValue]: result.secondaryMetricTone === 'crimson' ? 'box-crimson' : 'emerald' }
      ),
      cameraEffect: 'pan-up',
      minDurationMs: 2500,
    },
    {
      id: `${mode}-safe-target`,
      kicker: isEn ? 'SCENE 04 // THE SMART MOVE' : 'SCENE 04 // ASLI SMART MOVE',
      words: tokenize(result.safeTargetAdvice.toUpperCase(), {
        safe: 'emerald',
        target: 'gold',
        months: 'gold',
      }),
      cameraEffect: 'zoom-in',
      minDurationMs: 2700,
    },
    {
      id: `${mode}-verdict`,
      kicker: isEn ? 'FINAL VERDICT // PICTURE CLEAR HAI' : 'FINAL VERDICT // ASLI FAISLA',
      statCallout: {
        text: result.verdictStamp,
        tone: verdictTone,
      },
      words: tokenize(result.verdictSummary.toUpperCase(), {
        debt: 'box-crimson',
        emi: 'box-crimson',
        cleanly: 'emerald',
        peacefully: 'emerald',
      }),
      cameraEffect: 'verdict-stamp',
      minDurationMs: 2900,
    },
  ];

  return beats;
}
