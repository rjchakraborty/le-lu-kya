import type { DecisionMode, KineticWord, VerdictTier } from '../types';

export type LocaleCode = 'hi' | 'bn' | 'ta' | 'te' | 'mr' | 'en';

export interface LanguageMeta {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  cinemaTag: string;
  shortCode: string;
  /** CSS font-family stack for display headlines & kinetic subtitles in this script */
  displayFont: string;
  /** CSS font-family stack for UI body copy in this script */
  bodyFont: string;
  /** Optional Google Fonts family query loaded on demand when this language is active */
  googleFontFamily?: string;
}

export interface UIStrings {
  brandTagline: string;
  chooseLanguageEyebrow: string;
  chooseLanguageHeading: string;
  chooseLanguageSub: string;
  // Step 1
  step1Eyebrow: string;
  step1HeadingPrefix: string;
  step1HeadingAccent: string;
  step1HeadingSuffix: string;
  step1Subcopy: string;
  periodDaily: string;
  periodMonthly: string;
  periodYearly: string;
  quickFill: string;
  savingsLabel: string;
  emiLabel: string;
  responsibilityLabel: string;
  optionalTag: string;
  soloLabel: string;
  familyLabel: string;
  step1Cta: string;
  // Step 2
  step2Eyebrow: string;
  step2HeadingPrefix: string;
  step2HeadingAccent: string;
  step2HeadingSuffix: string;
  editBtn: string;
  backBtn: string;
  runCheckCta: string;
  modes: Record<DecisionMode, { label: string; tagline: string }>;
  // Step 3
  pausedBanner: string;
  speedLabel: string;
  pauseBtn: string;
  resumeBtn: string;
  replayBtn: string;
  nextLineBtn: string;
  receiptBtn: string;
  statDaySingular: string;
  statDayPlural: string;
  statSurplusLabel: string;
  statFiveYrsLabel: string;
  // Step 4
  receiptSubtitle: string;
  verdictLabel: string;
  safeTargetLabel: string;
  replayDramaBtn: string;
  copyRoastBtn: string;
  roastCopiedBtn: string;
  tryAnotherBtn: string;
  editProfileBtn: string;
}

export interface RegionalDialogueCtx {
  title: string;
  priceDisplay: string;
  cityLabel: string;
  netMonthlyDisplay: string;
  headlineValue: string;
  secondaryValue: string;
  futureValue: string;
  workDays?: number;
  surplusPct?: number;
  safeTargetAdvice: string;
  verdictSummary: string;
  verdictStamp: string;
}

export interface RegionalBeatVariant {
  id: string;
  film: string;
  icon: string;
  year: number;
  kicker: string;
  text: (ctx: RegionalDialogueCtx) => string;
  highlights?: (ctx: RegionalDialogueCtx) => Record<string, KineticWord['highlight']>;
}

export interface LanguagePack {
  meta: LanguageMeta;
  ui: UIStrings;
  verdictStamps: Record<VerdictTier, string>;
  /** Product mode beat pools */
  productIntro: readonly RegionalBeatVariant[];
  productReality: readonly RegionalBeatVariant[];
  productWorkDays: readonly RegionalBeatVariant[];
  productSurplusOk: readonly RegionalBeatVariant[];
  productSurplusBad: readonly RegionalBeatVariant[];
  productOpportunity: readonly RegionalBeatVariant[];
  /** Verdict climax pools shared across modes */
  verdicts: Record<VerdictTier, readonly RegionalBeatVariant[]>;
  /** Mode-specific hooks, blindfold-removing truths & practical impact beats for the 5 life modes */
  lifeHooks: Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>;
  lifeTruths: Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>;
  lifeImpacts: Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>;
}

/** Modular expansion pack merged cleanly onto a base LanguagePack in registry.ts */
export interface LanguagePackExpansion {
  productIntro?: readonly RegionalBeatVariant[];
  productReality?: readonly RegionalBeatVariant[];
  productWorkDays?: readonly RegionalBeatVariant[];
  productSurplusOk?: readonly RegionalBeatVariant[];
  productSurplusBad?: readonly RegionalBeatVariant[];
  productOpportunity?: readonly RegionalBeatVariant[];
  verdicts?: Partial<Record<VerdictTier, readonly RegionalBeatVariant[]>>;
  lifeHooks?: Partial<Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>>;
  lifeTruths?: Partial<Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>>;
  lifeImpacts?: Partial<Record<Exclude<DecisionMode, 'product'>, readonly RegionalBeatVariant[]>>;
}
