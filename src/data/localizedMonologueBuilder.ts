import type { BeatSpeaker, DecisionMode, DecisionResult, KineticWord, MonologueBeat } from '../types';
import type { LanguagePack, LocaleCode, RegionalBeatVariant, RegionalDialogueCtx } from '../i18n/types';
import { formatCompactINR, formatINR } from '../utils/formatters.ts';
import { resolveCastForSpeaker } from './castRegistry.ts';
import { validateMonologueBeatsForLocale } from '../i18n/scriptGuard.ts';
import { getFormCopy, localizeMetricValue } from '../i18n/formCopy.ts';

const REGIONAL_HISTORY_KEY = 'le-lu-kya:regional-history:v1';

function tokenize(
  sentence: string,
  highlights: Record<string, KineticWord['highlight']> = {}
): KineticWord[] {
  return sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const rawLower = raw.toLowerCase();
      for (const [key, hl] of Object.entries(highlights)) {
        const keyLower = key.toLowerCase();
        if (rawLower === keyLower || (keyLower.length >= 2 && rawLower.includes(keyLower))) {
          return { text: raw, highlight: hl };
        }
      }
      return { text: raw };
    });
}

function pickRegionalVariant(
  slotKey: string,
  variants: readonly RegionalBeatVariant[]
): RegionalBeatVariant {
  if (variants.length <= 1) return variants[0];
  let history: Record<string, string[]> = {};
  try {
    const raw =
      typeof window !== 'undefined' ? window.localStorage.getItem(REGIONAL_HISTORY_KEY) : null;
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
      window.localStorage.setItem(REGIONAL_HISTORY_KEY, JSON.stringify(history));
    }
  } catch {
    // Ignore storage errors
  }
  return chosen;
}

function toCredit(v: RegionalBeatVariant): string {
  return `${v.film} (${v.year}) • ${v.icon}`;
}

export function toSpeaker(v: RegionalBeatVariant, locale: LocaleCode): BeatSpeaker {
  const resolved = resolveCastForSpeaker({
    icon: v.icon,
    film: v.film,
    year: v.year,
    locale,
  });
  const localizedTag =
    resolved.cast.id === 'munimji'
      ? getFormCopy(locale).castRealityTag
      : resolved.cast.reactionTag;
  return {
    castId: resolved.cast.id,
    imageUrl: resolved.imageUrl,
    displayName: resolved.displayName,
    filmLabel: resolved.filmLabel,
    accent: resolved.cast.accent,
    accentSecondary: resolved.cast.accentSecondary,
    reactionTag: localizedTag,
    mood: resolved.cast.mood,
  };
}

function finalizeBeats(beats: MonologueBeat[], locale: LocaleCode): MonologueBeat[] {
  const issues = validateMonologueBeatsForLocale(beats, locale);
  if (issues.length > 0 && typeof console !== 'undefined') {
    console.warn(`[i18n-script-guard] Script mismatch in "${locale}":`, issues);
  }
  return beats;
}

export function buildLocalizedMonologue(
  result: DecisionResult,
  pack: LanguagePack
): MonologueBeat[] {
  const code = pack.meta.code;
  const priceDisplay =
    result.mode === 'product'
      ? formatINR(result.primaryAmount)
      : formatCompactINR(result.primaryAmount);
  const cityLabel = result.cityProfile.detected ? result.cityProfile.city : 'India';
  const verdictStamp = pack.verdictStamps[result.verdict] || result.verdictStamp;
  const verdictTone: 'emerald' | 'gold' | 'crimson' =
    result.verdict === 'easy' ? 'emerald' : result.verdict === 'stretch' ? 'gold' : 'crimson';

  const localizedHeadline = localizeMetricValue(result.headlineMetricValue, code);
  const localizedSecondary = localizeMetricValue(result.secondaryMetricValue, code);
  const localizedFuture = localizeMetricValue(result.futureMetricValue, code);

  const ctx: RegionalDialogueCtx = {
    title: result.title,
    priceDisplay,
    cityLabel,
    netMonthlyDisplay: formatINR(result.netMonthly),
    headlineValue: localizedHeadline,
    secondaryValue: localizedSecondary,
    futureValue: localizedFuture,
    workDays: result.productAffordability?.workDaysRequired,
    surplusPct: result.productAffordability?.surplusPercent,
    safeTargetAdvice: result.safeTargetAdvice,
    verdictSummary: result.verdictSummary,
    verdictStamp,
  };

  if (result.mode === 'product' && result.productAffordability) {
    const prod = result.productAffordability;
    const intro = pickRegionalVariant(`${code}:intro`, pack.productIntro);
    const reality = pickRegionalVariant(`${code}:reality`, pack.productReality);
    const days = pickRegionalVariant(`${code}:days`, pack.productWorkDays);
    const surplusPool = result.canAfford ? pack.productSurplusOk : pack.productSurplusBad;
    const surplus = pickRegionalVariant(
      `${code}:surp:${result.canAfford ? 'ok' : 'bad'}`,
      surplusPool
    );
    const opp = pickRegionalVariant(`${code}:opp`, pack.productOpportunity);
    const verdict = pickRegionalVariant(`${code}:v:${result.verdict}`, pack.verdicts[result.verdict]);

    return finalizeBeats(
      [
        {
          id: 'intro',
          kicker: intro.kicker,
          words: tokenize(intro.text(ctx), intro.highlights?.(ctx)),
          filmCredit: toCredit(intro),
          speaker: toSpeaker(intro, code),
          cameraEffect: 'slam',
          minDurationMs: 2500,
        },
        {
          id: 'reality',
          kicker: reality.kicker,
          words: tokenize(reality.text(ctx), reality.highlights?.(ctx)),
          filmCredit: toCredit(reality),
          speaker: toSpeaker(reality, code),
          cameraEffect: 'pan-up',
          minDurationMs: 2600,
        },
        {
          id: 'work-days',
          kicker: days.kicker,
          statCallout: {
            text: `${prod.workDaysRequired} ${
              prod.workDaysRequired === 1 ? pack.ui.statDaySingular : pack.ui.statDayPlural
            }`,
            tone: prod.workDaysRequired > 12 ? 'crimson' : prod.workDaysRequired > 4 ? 'gold' : 'emerald',
          },
          words: tokenize(days.text(ctx), days.highlights?.(ctx)),
          filmCredit: toCredit(days),
          speaker: toSpeaker(days, code),
          cameraEffect: prod.workDaysRequired > 12 ? 'shake' : 'zoom-in',
          minDurationMs: 2600,
        },
        {
          id: 'surplus',
          kicker: surplus.kicker,
          statCallout: {
            text: `${prod.surplusPercent}% ${pack.ui.statSurplusLabel}`,
            tone: result.canAfford ? 'emerald' : 'crimson',
          },
          words: tokenize(surplus.text(ctx), surplus.highlights?.(ctx)),
          filmCredit: toCredit(surplus),
          speaker: toSpeaker(surplus, code),
          cameraEffect: result.canAfford ? 'zoom-in' : 'shake',
          minDurationMs: 2600,
        },
        {
          id: 'opportunity',
          kicker: opp.kicker,
          statCallout: {
            text: `${result.futureMetricValue} (${pack.ui.statFiveYrsLabel})`,
            tone: 'gold',
          },
          words: tokenize(opp.text(ctx), opp.highlights?.(ctx)),
          filmCredit: toCredit(opp),
          speaker: toSpeaker(opp, code),
          cameraEffect: 'pan-up',
          minDurationMs: 2700,
        },
        {
          id: 'verdict',
          kicker: verdict.kicker,
          statCallout: {
            text: verdictStamp,
            tone: verdictTone,
          },
          words: tokenize(verdict.text(ctx), verdict.highlights?.(ctx)),
          filmCredit: toCredit(verdict),
          speaker: toSpeaker(verdict, code),
          cameraEffect: 'verdict-stamp',
          minDurationMs: 3000,
        },
      ],
      code
    );
  }

  // 5 Life-Decision Modes (Car, Home, Shaadi, Quit Job, Startup)
  const mode = result.mode as Exclude<DecisionMode, 'product'>;
  const hook = pickRegionalVariant(`${code}:hook:${mode}`, pack.lifeHooks[mode]);
  const truth = pickRegionalVariant(`${code}:truth:${mode}`, pack.lifeTruths[mode]);
  const impact = pickRegionalVariant(`${code}:impact:${mode}`, pack.lifeImpacts[mode]);
  const verdict = pickRegionalVariant(`${code}:v:${result.verdict}`, pack.verdicts[result.verdict]);

  return finalizeBeats(
    [
      {
        id: `${mode}-hook`,
        kicker: hook.kicker,
        words: tokenize(hook.text(ctx), hook.highlights?.(ctx)),
        filmCredit: toCredit(hook),
        speaker: toSpeaker(hook, code),
        cameraEffect: 'slam',
        minDurationMs: 2500,
      },
      {
        id: `${mode}-truth`,
        kicker: truth.kicker,
        statCallout: {
          text: localizedHeadline,
          tone: result.headlineMetricTone,
        },
        words: tokenize(truth.text(ctx), truth.highlights?.(ctx)),
        filmCredit: toCredit(truth),
        speaker: toSpeaker(truth, code),
        cameraEffect: result.headlineMetricTone === 'crimson' ? 'shake' : 'zoom-in',
        minDurationMs: 2700,
      },
      {
        id: `${mode}-impact`,
        kicker: impact.kicker,
        statCallout: {
          text: localizedSecondary,
          tone: result.secondaryMetricTone,
        },
        words: tokenize(impact.text(ctx), impact.highlights?.(ctx)),
        filmCredit: toCredit(impact),
        speaker: toSpeaker(impact, code),
        cameraEffect: 'pan-up',
        minDurationMs: 2700,
      },
      {
        id: `${mode}-verdict`,
        kicker: verdict.kicker,
        statCallout: {
          text: verdictStamp,
          tone: verdictTone,
        },
        words: tokenize(verdict.text(ctx), verdict.highlights?.(ctx)),
        filmCredit: toCredit(verdict),
        speaker: toSpeaker(verdict, code),
        cameraEffect: 'verdict-stamp',
        minDurationMs: 3000,
      },
    ],
    code
  );
}
