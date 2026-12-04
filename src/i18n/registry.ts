import type {
  LanguageMeta,
  LanguagePack,
  LanguagePackExpansion,
  LocaleCode,
} from './types';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from './languages.ts';
import hiPack from './locales/hi.ts';
import bnPack from './locales/bn.ts';
import taPack from './locales/ta.ts';
import tePack from './locales/te.ts';
import mrPack from './locales/mr.ts';
import enPack from './locales/en.ts';
import hiExtra from './expansions/hiExtra.ts';
import bnExtra from './expansions/bnExtra.ts';
import taExtra from './expansions/taExtra.ts';
import teExtra from './expansions/teExtra.ts';
import mrExtra from './expansions/mrExtra.ts';
import enExtra from './expansions/enExtra.ts';

export { getLanguageMeta, SUPPORTED_LANGUAGES };
export const LOCALE_STORAGE_KEY = 'le-lu-kya:locale:v1';

function mergeLanguagePack(base: LanguagePack, extra: LanguagePackExpansion): LanguagePack {
  return {
    ...base,
    productIntro: [...base.productIntro, ...(extra.productIntro ?? [])],
    productReality: [...base.productReality, ...(extra.productReality ?? [])],
    productWorkDays: [...base.productWorkDays, ...(extra.productWorkDays ?? [])],
    productSurplusOk: [...base.productSurplusOk, ...(extra.productSurplusOk ?? [])],
    productSurplusBad: [...base.productSurplusBad, ...(extra.productSurplusBad ?? [])],
    productOpportunity: [...base.productOpportunity, ...(extra.productOpportunity ?? [])],
    verdicts: {
      easy: [...base.verdicts.easy, ...(extra.verdicts?.easy ?? [])],
      stretch: [...base.verdicts.stretch, ...(extra.verdicts?.stretch ?? [])],
      risky: [...base.verdicts.risky, ...(extra.verdicts?.risky ?? [])],
      disaster: [...base.verdicts.disaster, ...(extra.verdicts?.disaster ?? [])],
    },
    lifeHooks: {
      car: [...base.lifeHooks.car, ...(extra.lifeHooks?.car ?? [])],
      home: [...base.lifeHooks.home, ...(extra.lifeHooks?.home ?? [])],
      shaadi: [...base.lifeHooks.shaadi, ...(extra.lifeHooks?.shaadi ?? [])],
      'quit-job': [...base.lifeHooks['quit-job'], ...(extra.lifeHooks?.['quit-job'] ?? [])],
      startup: [...base.lifeHooks.startup, ...(extra.lifeHooks?.startup ?? [])],
    },
    lifeTruths: {
      car: [...base.lifeTruths.car, ...(extra.lifeTruths?.car ?? [])],
      home: [...base.lifeTruths.home, ...(extra.lifeTruths?.home ?? [])],
      shaadi: [...base.lifeTruths.shaadi, ...(extra.lifeTruths?.shaadi ?? [])],
      'quit-job': [...base.lifeTruths['quit-job'], ...(extra.lifeTruths?.['quit-job'] ?? [])],
      startup: [...base.lifeTruths.startup, ...(extra.lifeTruths?.startup ?? [])],
    },
    lifeImpacts: {
      car: [...base.lifeImpacts.car, ...(extra.lifeImpacts?.car ?? [])],
      home: [...base.lifeImpacts.home, ...(extra.lifeImpacts?.home ?? [])],
      shaadi: [...base.lifeImpacts.shaadi, ...(extra.lifeImpacts?.shaadi ?? [])],
      'quit-job': [...base.lifeImpacts['quit-job'], ...(extra.lifeImpacts?.['quit-job'] ?? [])],
      startup: [...base.lifeImpacts.startup, ...(extra.lifeImpacts?.startup ?? [])],
    },
  };
}

/**
 * Centralized registry of all language packs + curated dialogue expansions.
 * Synchronous lookup ensures instant, zero-flash live language switching across all views.
 */
const LANGUAGE_PACKS: Record<LocaleCode, LanguagePack> = {
  hi: mergeLanguagePack(hiPack, hiExtra),
  bn: mergeLanguagePack(bnPack, bnExtra),
  ta: mergeLanguagePack(taPack, taExtra),
  te: mergeLanguagePack(tePack, teExtra),
  mr: mergeLanguagePack(mrPack, mrExtra),
  en: mergeLanguagePack(enPack, enExtra),
};

const loadedFontLinks = new Set<string>();

export function isValidLocale(raw: unknown): raw is LocaleCode {
  return typeof raw === 'string' && raw in LANGUAGE_PACKS;
}

export function getSavedLocale(): LocaleCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isValidLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveLocale(code: LocaleCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, code);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Dynamically injects Google Noto Sans regional font only when needed,
 * and updates CSS custom properties so typography looks razor-sharp in every Indian script.
 */
export function applyLocaleTypography(meta: LanguageMeta): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = meta.code;
  document.documentElement.style.setProperty('--font-display-active', meta.displayFont);
  document.documentElement.style.setProperty('--font-sans-active', meta.bodyFont);

  if (meta.googleFontFamily && !loadedFontLinks.has(meta.googleFontFamily)) {
    loadedFontLinks.add(meta.googleFontFamily);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${meta.googleFontFamily}&display=swap`;
    document.head.appendChild(link);
  }
}

export function getLanguagePack(code: LocaleCode): LanguagePack {
  return LANGUAGE_PACKS[code] ?? LANGUAGE_PACKS.en;
}

export async function loadLanguagePack(code: LocaleCode): Promise<LanguagePack> {
  return getLanguagePack(code);
}
