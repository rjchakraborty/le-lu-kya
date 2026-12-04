import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getLanguagePack, loadLanguagePack, SUPPORTED_LANGUAGES } from '../src/i18n/registry.ts';
import {
  hasEnglishProseLeak,
  hasEnglishUnitLeak,
  hasNativeScript,
  validateMonologueBeatsForLocale,
} from '../src/i18n/scriptGuard.ts';
import { evaluateDecision } from '../src/utils/decisionEngine.ts';
import { buildLocalizedMonologue } from '../src/data/localizedMonologueBuilder.ts';
import type { CityProfile, UserFinancialProfile } from '../src/types.ts';
import type { RegionalDialogueCtx } from '../src/i18n/types.ts';

const CITY: CityProfile = {
  city: 'Bengaluru',
  region: 'Karnataka',
  tier: 1,
  livingCostRatio: 0.55,
  monthlyFloorINR: 18000,
  detected: true,
};

const PROFILE: UserFinancialProfile = {
  income: 100000,
  period: 'monthly',
  savings: 400000,
  existingMonthlyEmi: 10000,
  supportingFamily: false,
};

const SAMPLE_INPUTS = [
  { mode: 'product' as const, productName: 'iPhone 16', productPrice: 79999 },
  { mode: 'car' as const, carName: 'Creta', onRoadPrice: 1800000, payCash: false },
  { mode: 'home' as const, propertyLabel: '2BHK', propertyPrice: 9500000, downPaymentPercent: 20 },
  { mode: 'shaadi' as const, weddingStyle: 'Shaadi', totalBudget: 2000000, splitCost: true },
  { mode: 'quit-job' as const, breakMonths: 6, monthlySideIncome: 0 },
  { mode: 'startup' as const, ventureName: 'Cafe', seedCapital: 500000, monthlyBurn: 40000 },
];

describe('Centralized 6-language registry & regional cinema packs', () => {
  it('loads all 6 language packs (hi, bn, ta, te, mr, en) with complete UI strings and regional film dialogues', async () => {
    assert.equal(SUPPORTED_LANGUAGES.length, 6);

    for (const meta of SUPPORTED_LANGUAGES) {
      const pack = await loadLanguagePack(meta.code);
      assert.equal(pack.meta.code, meta.code);
      assert.ok(pack.ui.step1Cta.length > 0, `Missing step1Cta in ${meta.code}`);
      assert.ok(pack.ui.runCheckCta.length > 0, `Missing runCheckCta in ${meta.code}`);
      assert.ok(pack.productIntro.length >= 3, `Expected >= 3 productIntro in ${meta.code}`);

      for (const input of SAMPLE_INPUTS) {
        const res = evaluateDecision({ profile: PROFILE, cityProfile: CITY, input });
        const beats = buildLocalizedMonologue(res, pack);
        assert.ok(
          beats.length >= 4 && beats.length <= 6,
          `Unexpected beat count for ${meta.code}/${input.mode}`
        );
        for (const beat of beats) {
          assert.ok(beat.words.length >= 3, `Beat too short in ${meta.code}/${input.mode}/${beat.id}`);
        }
      }
    }
  });

  it('HARD CHECK: zero English prose leaks across ALL 5 Indian languages x ALL 6 decision modes x ALL beats', () => {
    const indianLocales = SUPPORTED_LANGUAGES.filter((l) => l.code !== 'en');
    for (const meta of indianLocales) {
      const pack = getLanguagePack(meta.code);
      for (const input of SAMPLE_INPUTS) {
        const res = evaluateDecision({ profile: PROFILE, cityProfile: CITY, input });
        const beats = buildLocalizedMonologue(res, pack);
        const issues = validateMonologueBeatsForLocale(beats, meta.code);
        assert.deepEqual(
          issues,
          [],
          `English leak or missing native script in ${meta.code}/${input.mode}: ${JSON.stringify(issues)}`
        );
      }
    }
  });

  it('HARD CHECK: every single RegionalBeatVariant across all 5 Indian packs uses native script with no English prose', () => {
    const sampleCtx: RegionalDialogueCtx = {
      title: 'Creta',
      priceDisplay: '₹18L',
      cityLabel: 'Kolkata',
      netMonthlyDisplay: '₹92,000',
      headlineValue: '₹28,500/mo',
      secondaryValue: '₹3,000/mo',
      futureValue: '₹31.7L',
      workDays: 22,
      surplusPct: 88,
      safeTargetAdvice: 'NEVER INTERPOLATE ENGLISH HERE',
      verdictSummary: 'NEVER INTERPOLATE ENGLISH HERE',
      verdictStamp: 'STAMP',
    };

    const indianLocales = SUPPORTED_LANGUAGES.filter((l) => l.code !== 'en');
    for (const meta of indianLocales) {
      const pack = getLanguagePack(meta.code);
      const allVariants = [
        ...pack.productIntro,
        ...pack.productReality,
        ...pack.productWorkDays,
        ...pack.productSurplusOk,
        ...pack.productSurplusBad,
        ...pack.productOpportunity,
        ...Object.values(pack.verdicts).flat(),
        ...Object.values(pack.lifeHooks).flat(),
        ...Object.values(pack.lifeTruths).flat(),
        ...Object.values(pack.lifeImpacts).flat(),
      ];

      for (const v of allVariants) {
        const line = v.text(sampleCtx);
        assert.ok(
          hasNativeScript(line, meta.code),
          `Variant ${v.id} (${meta.code}) missing native script: "${line}"`
        );
        assert.equal(
          hasEnglishProseLeak(line, meta.code),
          false,
          `Variant ${v.id} (${meta.code}) leaked English prose: "${line}"`
        );
        assert.ok(
          hasNativeScript(v.kicker, meta.code),
          `Variant ${v.id} (${meta.code}) kicker missing native script: "${v.kicker}"`
        );
        assert.ok(
          hasNativeScript(v.icon, meta.code),
          `Variant ${v.id} (${meta.code}) speaker icon missing native script: "${v.icon}"`
        );
      }
    }
  });

  it('scriptGuard detects English monologue and unit leaks injected into Bengali', () => {
    assert.equal(
      hasEnglishProseLeak(
        'YOU HAVE 433.3 MONTHS OF RUNWAY (TARGET: 24 MO). KEEP EMERGENCY CASH LIQUID.',
        'bn'
      ),
      true
    );
    assert.equal(hasNativeScript('YOU HAVE 433.3 MONTHS OF RUNWAY', 'bn'), false);
    assert.equal(hasEnglishUnitLeak('₹49,321/MO', 'bn'), true);
    assert.equal(hasEnglishUnitLeak('30.4 MONTHS', 'bn'), true);
  });

  it('HARD CHECK: Step 2 forms, aria-labels, and Step 4 receipts localize cleanly across all 5 Indian languages', async () => {
    const {
      getFormCopy,
      getLocalizedReceiptAdvice,
      getLocalizedReceiptSummary,
      localizeMetricValue,
      localizeReceiptLabel,
    } = await import('../src/i18n/formCopy.ts');

    const indianLocales = SUPPORTED_LANGUAGES.filter((l) => l.code !== 'en');
    for (const meta of indianLocales) {
      const copy = getFormCopy(meta.code);
      const mustBeNative = [
        copy.ariaHome,
        copy.ariaChangeLang,
        copy.ariaIncomeFreq,
        copy.ariaIncomeInput,
        copy.ariaDecisionCategory,
        copy.ariaReceiptCard,
        copy.profileLabel,
        copy.prodLinkLabel,
        copy.prodFetchBtn,
        copy.quitDurationLabel,
        copy.monthsUnit,
        copy.quitSideIncomeLabel,
        copy.quitSavingsHint('₹15 L'),
        copy.startupSeedLabel,
        copy.castRealityTag,
      ];

      for (const s of mustBeNative) {
        assert.ok(hasNativeScript(s, meta.code), `Form/A11y string missing ${meta.code} script: "${s}"`);
        assert.equal(hasEnglishProseLeak(s, meta.code), false, `Form/A11y English prose leak in ${meta.code}: "${s}"`);
      }

      for (const input of SAMPLE_INPUTS) {
        const res = evaluateDecision({ profile: PROFILE, cityProfile: CITY, input });
        const sum = getLocalizedReceiptSummary(res, meta.code);
        const adv = getLocalizedReceiptAdvice(res, meta.code);
        assert.ok(hasNativeScript(sum, meta.code), `Receipt summary missing ${meta.code} script`);
        assert.ok(hasNativeScript(adv, meta.code), `Receipt advice missing ${meta.code} script`);

        for (const row of res.receiptRows) {
          const locLabel = localizeReceiptLabel(row.label, meta.code);
          const locVal = localizeMetricValue(row.value, meta.code);
          assert.equal(
            hasEnglishUnitLeak(locVal, meta.code),
            false,
            `Receipt value English unit leak in ${meta.code}/${input.mode}: "${locVal}"`
          );
          assert.ok(locLabel.length > 0);
        }
      }
    }
  });
});

