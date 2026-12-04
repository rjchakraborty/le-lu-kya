export type IncomePeriod = 'daily' | 'monthly' | 'yearly';

export type LanguageMode = 'hinglish' | 'english';

export type CityTier = 1 | 2 | 3;

export type VerdictTier = 'easy' | 'stretch' | 'risky' | 'disaster';

export type DecisionMode = 'product' | 'car' | 'home' | 'shaadi' | 'quit-job' | 'startup';

export interface UserFinancialProfile {
  income: number;
  period: IncomePeriod;
  /** Optional liquid savings / emergency corpus in INR */
  savings: number;
  /** Optional existing monthly EMIs / fixed debt obligations in INR */
  existingMonthlyEmi: number;
  /** Whether the user is supporting family/dependents */
  supportingFamily: boolean;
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

export type DecisionInput =
  | {
      mode: 'product';
      productName: string;
      productPrice: number;
    }
  | {
      mode: 'car';
      carName: string;
      onRoadPrice: number;
      payCash: boolean;
    }
  | {
      mode: 'home';
      propertyLabel: string;
      propertyPrice: number;
      downPaymentPercent: number;
    }
  | {
      mode: 'shaadi';
      weddingStyle: string;
      totalBudget: number;
      splitCost: boolean;
    }
  | {
      mode: 'quit-job';
      breakMonths: number;
      monthlySideIncome: number;
    }
  | {
      mode: 'startup';
      ventureName: string;
      seedCapital: number;
      monthlyBurn: number;
    };

export interface ReceiptLineItem {
  label: string;
  value: string;
  dividerBefore?: boolean;
}

export interface DecisionResult {
  mode: DecisionMode;
  modeLabel: string;
  title: string;
  currency: 'INR';
  verdict: VerdictTier;
  canAfford: boolean;
  verdictStamp: string;
  verdictSummary: string;
  /** Actionable "When Can I? / Safe Target" guidance shown on the Reality Receipt */
  safeTargetAdvice: string;
  /** Pre-formatted WhatsApp/Instagram shareable roast snippet */
  shareText: string;
  /** Core baseline numbers */
  netMonthly: number;
  cityProfile: CityProfile;
  inflationRate: number;
  monthlyDisposableSurplus: number;
  /** Key headline stats used by the kinetic monologue beats */
  primaryAmount: number;
  headlineMetricLabel: string;
  headlineMetricValue: string;
  headlineMetricTone: 'gold' | 'crimson' | 'emerald';
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  secondaryMetricTone: 'gold' | 'crimson' | 'emerald';
  futureMetricValue: string;
  /** Structured rows rendered on the thermal-paper Reality Receipt */
  receiptRows: ReceiptLineItem[];
  /** Present when mode === 'product' so existing 100-dialogue product catalog is reused */
  productAffordability?: AffordabilityResult;
}

export interface KineticWord {
  text: string;
  highlight?: 'gold' | 'crimson' | 'emerald' | 'box-gold' | 'box-crimson';
}

export type CameraEffect = 'zoom-in' | 'slam' | 'shake' | 'pan-up' | 'verdict-stamp';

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

export interface BeatSpeaker {
  castId: string;
  imageUrl: string;
  displayName: string;
  filmLabel: string;
  accent: string;
  accentSecondary: string;
  reactionTag: string;
  mood: 'comedy' | 'mass' | 'intense' | 'villain' | 'glam' | 'classic' | 'truth';
}

export interface MonologueBeat {
  id: string;
  kicker: string;
  words: KineticWord[];
  filmCredit?: string;
  speaker?: BeatSpeaker;
  statCallout?: {
    text: string;
    tone?: 'gold' | 'crimson' | 'emerald';
  };
  cameraEffect: CameraEffect;
  minDurationMs: number;
}
