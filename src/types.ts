export type IncomePeriod = 'daily' | 'monthly' | 'yearly';

export type LanguageMode = 'hinglish' | 'english';

export type CityTier = 1 | 2 | 3;

export type VerdictTier = 'easy' | 'stretch' | 'risky' | 'disaster';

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

export type AudioStatus = 'idle' | 'speaking' | 'blocked' | 'unavailable' | 'muted';

export type BeatSlotKey =
  | 'intro'
  | 'city-inflation'
  | 'work-days'
  | 'surplus:affordable'
  | 'surplus:unaffordable'
  | 'opportunity'
  | 'verdict:easy'
  | 'verdict:stretch'
  | 'verdict:risky'
  | 'verdict:disaster';

export interface DialogueSelection {
  introId: string;
  cityId: string;
  workDaysId: string;
  surplusId: string;
  opportunityId: string;
  verdictId: string;
}

export interface MonologueBeat {
  id: string;
  kicker: string;
  words: KineticWord[];
  spokenText: string;
  spokenPrefixWords?: number;
  filmCredit?: string;
  statCallout?: {
    text: string;
    tone?: 'gold' | 'crimson' | 'emerald';
  };
  cameraEffect: CameraEffect;
  sfx: SfxType;
  minDurationMs: number;
}
