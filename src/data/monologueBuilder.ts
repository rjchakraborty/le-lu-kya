import type {
  AffordabilityResult,
  BeatSlotKey,
  DialogueSelection,
  KineticWord,
  LanguageMode,
  MonologueBeat,
} from '../types';
import {
  BOLLYWOOD_DIALOGUES,
  type BollywoodDialogueTemplate,
  type DialogueContext,
} from './bollywoodDialogues.ts';
import { dialogueHistory, type DialogueHistoryStore } from '../utils/dialogueHistory.ts';
import { formatCompactINR, formatINR, spokenINR } from '../utils/formatters.ts';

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
        if (
          clean === keyLower ||
          rawLower === keyLower ||
          (keyLower.length >= 4 && rawLower.includes(keyLower))
        ) {
          return { text: raw, highlight: hl };
        }
      }
      return { text: raw };
    });
}

function sanitizeProductForSpeech(raw: string, maxLen = 26): string {
  const cleaned = raw
    .replace(/[|—–/\\]+/g, ' ')
    .replace(/\.{2,}/g, ' ')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'this item';
  if (cleaned.length <= maxLen) return cleaned;

  const words = cleaned.split(' ');
  let out = '';
  for (const word of words) {
    const candidate = out ? `${out} ${word}` : word;
    if (candidate.length > maxLen) {
      if (!out) {
        return word.slice(0, maxLen);
      }
      break;
    }
    out = candidate;
  }
  return out || cleaned.slice(0, maxLen).trim();
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function getSurplusSlot(result: AffordabilityResult): BeatSlotKey {
  return result.canAfford ? 'surplus:affordable' : 'surplus:unaffordable';
}

function getVerdictSlot(result: AffordabilityResult): BeatSlotKey {
  return `verdict:${result.verdict}`;
}

function resolveTemplate(slot: BeatSlotKey, id?: string): BollywoodDialogueTemplate {
  const pool = BOLLYWOOD_DIALOGUES[slot];
  if (id) {
    const found = pool.find((item) => item.id === id);
    if (found) return found;
  }
  return pool[0];
}

function formatFilmCredit(template: BollywoodDialogueTemplate): string {
  return `${template.film} (${template.year})`;
}

/**
 * Imperatively picks 6 non-repeating Bollywood dialogue variant IDs for a monologue run,
 * enforcing cross-session shuffle-bag rotation and within-run film deduplication.
 * Call only from event handlers (never inside React render / useMemo).
 */
export function pickNextDialogueSelection(
  result: AffordabilityResult,
  store: DialogueHistoryStore = dialogueHistory
): DialogueSelection {
  const surplusSlot = getSurplusSlot(result);
  const verdictSlot = getVerdictSlot(result);

  const [introId, cityId, workDaysId, surplusId, opportunityId, verdictId] =
    store.pickRunSelections([
      { slot: 'intro', candidates: BOLLYWOOD_DIALOGUES.intro },
      { slot: 'city-inflation', candidates: BOLLYWOOD_DIALOGUES['city-inflation'] },
      { slot: 'work-days', candidates: BOLLYWOOD_DIALOGUES['work-days'] },
      { slot: surplusSlot, candidates: BOLLYWOOD_DIALOGUES[surplusSlot] },
      { slot: 'opportunity', candidates: BOLLYWOOD_DIALOGUES.opportunity },
      { slot: verdictSlot, candidates: BOLLYWOOD_DIALOGUES[verdictSlot] },
    ]);

  return {
    introId,
    cityId,
    workDaysId,
    surplusId,
    opportunityId,
    verdictId,
  };
}

/**
 * Pure, deterministic monologue builder.
 * If `selection` is omitted, deterministically renders index 0 of each beat slot.
 */
export function buildFilmyMonologue(
  result: AffordabilityResult,
  language: LanguageMode,
  selection?: DialogueSelection
): MonologueBeat[] {
  const priceDisplay = formatINR(result.productPrice);
  const priceSpoken = spokenINR(result.productPrice);
  const sipDisplay = formatCompactINR(result.sip5YearValue);
  const sipSpoken = spokenINR(result.sip5YearValue);
  const cityLabel = result.cityProfile.detected ? result.cityProfile.city : 'India';
  const days = result.workDaysRequired;
  const daysLabel = days === 1 ? '1 DAY' : `${days} DAYS`;
  const surplusPct = result.surplusPercent;
  const trimmedProduct = result.productName.trim();
  const spokenProduct = sanitizeProductForSpeech(trimmedProduct, 26);
  const shortProduct =
    trimmedProduct.length > 26 ? `${spokenProduct}...` : trimmedProduct || spokenProduct;
  const isAffordable = result.canAfford;

  const ctx: DialogueContext = {
    priceDisplay,
    priceSpoken,
    sipDisplay,
    sipSpoken,
    cityLabel,
    days,
    daysLabel,
    surplusPct,
    shortProduct,
    spokenProduct,
    isAffordable,
  };

  const surplusSlot = getSurplusSlot(result);
  const verdictSlot = getVerdictSlot(result);

  const introTpl = resolveTemplate('intro', selection?.introId);
  const cityTpl = resolveTemplate('city-inflation', selection?.cityId);
  const daysTpl = resolveTemplate('work-days', selection?.workDaysId);
  const surplusTpl = resolveTemplate(surplusSlot, selection?.surplusId);
  const opportunityTpl = resolveTemplate('opportunity', selection?.opportunityId);
  const verdictTpl = resolveTemplate(verdictSlot, selection?.verdictId);

  const introLoc = introTpl[language](ctx);
  const cityLoc = cityTpl[language](ctx);
  const daysLoc = daysTpl[language](ctx);
  const surplusLoc = surplusTpl[language](ctx);
  const opportunityLoc = opportunityTpl[language](ctx);
  const verdictLoc = verdictTpl[language](ctx);

  const verdictTone: 'emerald' | 'gold' | 'crimson' =
    result.verdict === 'easy'
      ? 'emerald'
      : result.verdict === 'stretch'
        ? 'gold'
        : 'crimson';

  const defaultVerdictDuration =
    result.verdict === 'easy'
      ? 2800
      : result.verdict === 'stretch'
        ? 2900
        : result.verdict === 'risky'
          ? 3000
          : 3100;

  const verdictStatText =
    verdictLoc.statText ??
    (verdictLoc.spokenPrefix ? verdictLoc.spokenPrefix.toUpperCase() : result.verdictStamp);

  return [
    {
      id: 'intro',
      kicker: introLoc.kicker,
      words: tokenize(introLoc.displayText, introLoc.highlights),
      spokenText: introLoc.spokenText,
      filmCredit: formatFilmCredit(introTpl),
      cameraEffect: 'slam',
      sfx: introTpl.sfx ?? 'boom',
      minDurationMs: introTpl.minDurationMs ?? 2400,
    },
    {
      id: 'city-inflation',
      kicker: cityLoc.kicker,
      words: tokenize(cityLoc.displayText, cityLoc.highlights),
      spokenText: cityLoc.spokenText,
      filmCredit: formatFilmCredit(cityTpl),
      cameraEffect: 'pan-up',
      sfx: cityTpl.sfx ?? 'whoosh',
      minDurationMs: cityTpl.minDurationMs ?? 2600,
    },
    {
      id: 'work-days',
      kicker: daysLoc.kicker,
      statCallout: {
        text: `${daysLabel} OF WORK`,
        tone: days > 12 ? 'crimson' : days > 4 ? 'gold' : 'emerald',
      },
      words: tokenize(daysLoc.displayText, daysLoc.highlights),
      spokenText: daysLoc.spokenText,
      filmCredit: formatFilmCredit(daysTpl),
      cameraEffect: days > 12 ? 'shake' : 'zoom-in',
      sfx: daysTpl.sfx ?? (days > 12 ? 'boom' : 'whoosh'),
      minDurationMs: daysTpl.minDurationMs ?? 2600,
    },
    {
      id: 'surplus',
      kicker: surplusLoc.kicker,
      statCallout: {
        text: `${surplusPct}% OF SURPLUS`,
        tone: isAffordable ? 'emerald' : 'crimson',
      },
      words: tokenize(surplusLoc.displayText, surplusLoc.highlights),
      spokenText: surplusLoc.spokenText,
      filmCredit: formatFilmCredit(surplusTpl),
      cameraEffect: isAffordable ? 'zoom-in' : 'shake',
      sfx: surplusTpl.sfx ?? (isAffordable ? 'cash' : 'boom'),
      minDurationMs: surplusTpl.minDurationMs ?? 2600,
    },
    {
      id: 'opportunity',
      kicker: opportunityLoc.kicker,
      statCallout: {
        text: `${sipDisplay} IN 5 YRS`,
        tone: 'gold',
      },
      words: tokenize(opportunityLoc.displayText, opportunityLoc.highlights),
      spokenText: opportunityLoc.spokenText,
      filmCredit: formatFilmCredit(opportunityTpl),
      cameraEffect: 'pan-up',
      sfx: opportunityTpl.sfx ?? 'whoosh',
      minDurationMs: opportunityTpl.minDurationMs ?? 2700,
    },
    {
      id: 'verdict',
      kicker: verdictLoc.kicker,
      statCallout: {
        text: verdictStatText,
        tone: verdictTone,
      },
      words: tokenize(verdictLoc.displayText, verdictLoc.highlights),
      spokenText: verdictLoc.spokenText,
      spokenPrefixWords: verdictLoc.spokenPrefix ? countWords(verdictLoc.spokenPrefix) : undefined,
      filmCredit: formatFilmCredit(verdictTpl),
      cameraEffect: 'verdict-stamp',
      sfx: verdictTpl.sfx ?? (result.verdict === 'easy' ? 'cash' : 'stamp'),
      minDurationMs: verdictTpl.minDurationMs ?? defaultVerdictDuration,
    },
  ];
}
