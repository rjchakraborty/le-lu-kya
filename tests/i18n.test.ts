import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { loadLanguagePack, SUPPORTED_LANGUAGES } from '../src/i18n/registry.ts';
import { evaluateDecision } from '../src/utils/decisionEngine.ts';
import { buildLocalizedMonologue } from '../src/data/localizedMonologueBuilder.ts';
import type { CityProfile, UserFinancialProfile } from '../src/types.ts';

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

describe('Centralized 6-language registry & regional cinema packs', () => {
  it('loads all 6 language packs (hi, bn, ta, te, mr, en) with complete UI strings and regional film dialogues', async () => {
    assert.equal(SUPPORTED_LANGUAGES.length, 6);

    const sampleInputs = [
      { mode: 'product' as const, productName: 'iPhone 16', productPrice: 79999 },
      { mode: 'car' as const, carName: 'Creta', onRoadPrice: 1800000, payCash: false },
      { mode: 'home' as const, propertyLabel: '2BHK', propertyPrice: 9500000, downPaymentPercent: 20 },
      { mode: 'shaadi' as const, weddingStyle: 'Shaadi', totalBudget: 2000000, splitCost: true },
      { mode: 'quit-job' as const, breakMonths: 6, monthlySideIncome: 0 },
      { mode: 'startup' as const, ventureName: 'Cafe', seedCapital: 500000, monthlyBurn: 40000 },
    ];

    for (const meta of SUPPORTED_LANGUAGES) {
      const pack = await loadLanguagePack(meta.code);
      assert.equal(pack.meta.code, meta.code);
      assert.ok(pack.ui.step1Cta.length > 0, `Missing step1Cta in ${meta.code}`);
      assert.ok(pack.ui.runCheckCta.length > 0, `Missing runCheckCta in ${meta.code}`);
      assert.ok(pack.productIntro.length >= 3, `Expected >= 3 productIntro in ${meta.code}`);

      for (const input of sampleInputs) {
        const res = evaluateDecision({ profile: PROFILE, cityProfile: CITY, input });
        const beats = buildLocalizedMonologue(res, pack);
        assert.ok(beats.length >= 4 && beats.length <= 6, `Unexpected beat count for ${meta.code}/${input.mode}`);
        for (const beat of beats) {
          assert.ok(beat.words.length >= 3, `Beat too short in ${meta.code}/${input.mode}/${beat.id}`);
        }
      }
    }
  });
});
