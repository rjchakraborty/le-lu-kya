import type { LanguageMeta, LanguagePack, LocaleCode } from './types';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from './languages.ts';
import hiPack from './locales/hi.ts';
import bnPack from './locales/bn.ts';
import taPack from './locales/ta.ts';
import tePack from './locales/te.ts';
import mrPack from './locales/mr.ts';
import enPack from './locales/en.ts';

export { getLanguageMeta, SUPPORTED_LANGUAGES };
export const LOCALE_STORAGE_KEY = 'le-lu-kya:locale:v1';

/**
 * Centralized registry of all language packs.
 * Synchronous lookup ensures instant, zero-flash live language switching across all views.
 */
const LANGUAGE_PACKS: Record<LocaleCode, LanguagePack> = {
  hi: hiPack,
  bn: bnPack,
  ta: taPack,
  te: tePack,
  mr: mrPack,
  en: enPack,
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
