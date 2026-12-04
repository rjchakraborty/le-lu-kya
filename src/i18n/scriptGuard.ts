import type { MonologueBeat } from '../types';
import type { LocaleCode } from './types';

/**
 * Unicode script ranges required for each non-English Indian locale.
 * Used as a hard guard in tests & runtime validation so English prose
 * can never silently leak into Hindi, Bengali, Tamil, Telugu, or Marathi sessions.
 */
export const LOCALE_SCRIPT_REGEX: Record<Exclude<LocaleCode, 'en'>, RegExp> = {
  hi: /[\u0900-\u097F]/, // Devanagari
  mr: /[\u0900-\u097F]/, // Devanagari
  bn: /[\u0980-\u09FF]/, // Bengali
  ta: /[\u0B80-\u0BFF]/, // Tamil
  te: /[\u0C00-\u0C7F]/, // Telugu
};

/**
 * Detects 4 or more consecutive English words (e.g. "YOU HAVE 433 MONTHS OF RUNWAY")
 * while ignoring numbers, currency symbols, and short 1–2 word brand/acronym tokens
 * like "EMI", "SIP", "iPhone 16 Pro", or "Tata Nexon".
 */
const CONSECUTIVE_ENGLISH_PROSE_RE =
  /(?:^|[\s—–\-.,:;!?()'"/])[A-Za-z]{2,}(?:\s+[A-Za-z]{2,}){3,}(?:$|[\s—–\-.,:;!?()'"/])/;

/**
 * Detects untranslated English measurement units (e.g. "/MO", "MONTHS", "DAYS", "SURPLUS", "YRS")
 * that must never leak into non-English Indian monologues or stat callouts.
 */
const ENGLISH_UNIT_LEAK_RE = /(?:\/mo\b|\bmonths?\b|\byrs?\b|\bdays?\b|\bsurplus\b)/i;

export function hasNativeScript(text: string, locale: LocaleCode): boolean {
  if (locale === 'en') return /[A-Za-z]/.test(text);
  return LOCALE_SCRIPT_REGEX[locale].test(text);
}

export function hasEnglishProseLeak(text: string, locale: LocaleCode): boolean {
  if (locale === 'en') return false;
  return CONSECUTIVE_ENGLISH_PROSE_RE.test(text);
}

export function hasEnglishUnitLeak(text: string, locale: LocaleCode): boolean {
  if (locale === 'en') return false;
  return ENGLISH_UNIT_LEAK_RE.test(text);
}

export interface ScriptValidationIssue {
  beatId: string;
  field: 'subtitle' | 'kicker' | 'speakerName' | 'statCallout';
  value: string;
  reason: string;
}

/**
 * Validates that every generated monologue beat respects the selected Indian locale's script
 * with zero English prose or English unit leaks.
 */
export function validateMonologueBeatsForLocale(
  beats: readonly MonologueBeat[],
  locale: LocaleCode
): ScriptValidationIssue[] {
  if (locale === 'en') return [];

  const issues: ScriptValidationIssue[] = [];
  for (const beat of beats) {
    const subtitle = beat.words.map((w) => w.text).join(' ');
    if (!hasNativeScript(subtitle, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'subtitle',
        value: subtitle,
        reason: `Subtitle missing native script for locale "${locale}"`,
      });
    }
    if (hasEnglishProseLeak(subtitle, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'subtitle',
        value: subtitle,
        reason: `English prose leak detected in "${locale}" subtitle`,
      });
    }
    if (hasEnglishUnitLeak(subtitle, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'subtitle',
        value: subtitle,
        reason: `English unit leak detected in "${locale}" subtitle`,
      });
    }
    if (beat.statCallout && hasEnglishUnitLeak(beat.statCallout.text, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'statCallout',
        value: beat.statCallout.text,
        reason: `English unit leak detected in "${locale}" statCallout`,
      });
    }
    if (!hasNativeScript(beat.kicker, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'kicker',
        value: beat.kicker,
        reason: `Kicker missing native script for locale "${locale}"`,
      });
    }
    if (beat.speaker && !hasNativeScript(beat.speaker.displayName, locale)) {
      issues.push({
        beatId: beat.id,
        field: 'speakerName',
        value: beat.speaker.displayName,
        reason: `Speaker displayName missing native script for locale "${locale}"`,
      });
    }
  }
  return issues;
}
