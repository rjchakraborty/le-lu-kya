import type { LanguageMeta, LocaleCode } from './types';

/**
 * Centralized metadata for all supported languages (zero circular imports).
 * Adding a new Indian language (e.g. Kannada, Malayalam, Gujarati, Punjabi, Odia)
 * requires adding one entry here + one locale file in `src/i18n/locales/`.
 */
export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    cinemaTag: 'Bollywood',
    shortCode: 'हिन्दी',
    displayFont: "'Noto Sans Devanagari', 'Oswald', sans-serif",
    bodyFont: "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif",
    googleFontFamily: 'Noto+Sans+Devanagari:wght@400;600;700;800',
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    cinemaTag: 'Tollygunge',
    shortCode: 'বাংলা',
    displayFont: "'Noto Sans Bengali', 'Oswald', sans-serif",
    bodyFont: "'Noto Sans Bengali', 'Plus Jakarta Sans', sans-serif",
    googleFontFamily: 'Noto+Sans+Bengali:wght@400;600;700;800',
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    cinemaTag: 'Kollywood',
    shortCode: 'தமிழ்',
    displayFont: "'Noto Sans Tamil', 'Oswald', sans-serif",
    bodyFont: "'Noto Sans Tamil', 'Plus Jakarta Sans', sans-serif",
    googleFontFamily: 'Noto+Sans+Tamil:wght@400;600;700;800',
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    cinemaTag: 'Tollywood',
    shortCode: 'తెలుగు',
    displayFont: "'Noto Sans Telugu', 'Oswald', sans-serif",
    bodyFont: "'Noto Sans Telugu', 'Plus Jakarta Sans', sans-serif",
    googleFontFamily: 'Noto+Sans+Telugu:wght@400;600;700;800',
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    cinemaTag: 'Marathi Cinema',
    shortCode: 'मराठी',
    displayFont: "'Noto Sans Devanagari', 'Oswald', sans-serif",
    bodyFont: "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif",
    googleFontFamily: 'Noto+Sans+Devanagari:wght@400;600;700;800',
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    cinemaTag: 'Pan-India',
    shortCode: 'EN',
    displayFont: "'Oswald', Impact, sans-serif",
    bodyFont: "'Plus Jakarta Sans', -apple-system, sans-serif",
  },
] as const;

export function getLanguageMeta(code: LocaleCode): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}
