export type IncomePeriod = 'daily' | 'monthly' | 'yearly';

export type LanguageMode = 'hinglish' | 'english';

export type CityTier = 1 | 2 | 3;

export type VerdictTier = 'easy' | 'stretch' | 'risky' | 'disaster';

export type PersonaId =
  | 'papa-mode'
  | 'radio-rj'
  | 'breaking-news'
  | 'bollywood-drama'
  | 'cricket-box'
  | 'finance-shark';

export interface RadioClipSpec {
  id: string;
  persona: PersonaId;
  station: string;
  freq: string;
}

export interface CityProfile {
  city: string;
  region: string;
  tier: CityTier;
  livingCostRatio: number;
  monthlyFloorINR: number;
  detected: boolean;
}

export interface ParsedProduct {
  success: boolean;
  price: number | null;
  productName: string;
  storeName: string;
  sourceUrl: string;
  method?: 'microlink' | 'html-jsonld' | 'html-meta' | 'html-regex' | 'url-only';
  message: string;
}

export interface AffordabilityResult {
  currency: 'INR';
  incomeInput: number;
  incomePeriod: IncomePeriod;
  grossMonthly: number;
  grossYearly: number;
  estimatedMonthlyTax: number;
  netMonthly: number;
  cityProfile: CityProfile;
  inflationRate: number;
  inflationAdjustedEssentials: number;
  monthlyDisposableSurplus: number;
  productName: string;
  productPrice: number;
  surplusPercent: number;
  workDaysRequired: number;
  workHoursRequired: number;
  sip5YearValue: number;
  inflation5YearRealValue: number;
  verdict: VerdictTier;
  canAfford: boolean;
  verdictStamp: string;
  verdictSummary: string;
}

export interface KineticWord {
  text: string;
  highlight?: 'gold' | 'crimson' | 'emerald' | 'box-gold' | 'box-crimson';
}

export type CameraEffect = 'zoom-in' | 'slam' | 'shake' | 'pan-up' | 'verdict-stamp';

export type SfxType = 'boom' | 'whoosh' | 'riser' | 'cash' | 'siren' | 'stamp';

export interface MonologueBeat {
  id: string;
  kicker: string;
  words: KineticWord[];
  clips: RadioClipSpec[];
  statCallout?: {
    text: string;
    tone?: 'gold' | 'crimson' | 'emerald';
  };
  cameraEffect: CameraEffect;
  sfx: SfxType;
  minDurationMs: number;
}
