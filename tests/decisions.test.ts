import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { CityProfile, UserFinancialProfile } from '../src/types.ts';
import { calculateMonthlyEmi, evaluateDecision } from '../src/utils/decisionEngine.ts';
import { buildDecisionMonologue } from '../src/data/lifeMonologueBuilder.ts';

const MUMBAI: CityProfile = {
  city: 'Mumbai',
  region: 'Maharashtra',
  tier: 1,
  livingCostRatio: 0.55,
  monthlyFloorINR: 18000,
  detected: true,
};

const BASE_PROFILE: UserFinancialProfile = {
  income: 120000,
  period: 'monthly',
  savings: 600000,
  existingMonthlyEmi: 10000,
  supportingFamily: false,
};

describe('Phase 2 India 6-mode decisionEngine', () => {
  it('computes accurate reducing-balance monthly EMI', () => {
    const emi = calculateMonthlyEmi(1000000, 0.09, 60);
    assert.ok(emi > 20500 && emi < 21000, `Expected ~₹20,758 EMI, got ${emi}`);
  });

  it('evaluates all 6 modes with safeTargetAdvice, shareText, receiptRows, and readable monologues', () => {
    const inputs = [
      { mode: 'product' as const, productName: 'Sony WH-1000XM5', productPrice: 29990 },
      { mode: 'car' as const, carName: 'Hyundai Creta', onRoadPrice: 1800000, payCash: false },
      { mode: 'home' as const, propertyLabel: '2BHK Flat', propertyPrice: 9500000, downPaymentPercent: 20 },
      { mode: 'shaadi' as const, weddingStyle: 'Big Fat Shaadi', totalBudget: 2500000, splitCost: true },
      { mode: 'quit-job' as const, breakMonths: 6, monthlySideIncome: 15000 },
      { mode: 'startup' as const, ventureName: 'D2C Coffee', seedCapital: 400000, monthlyBurn: 30000 },
    ];

    for (const input of inputs) {
      const res = evaluateDecision({ profile: BASE_PROFILE, cityProfile: MUMBAI, input });
      assert.equal(res.mode, input.mode);
      assert.ok(res.verdictStamp.length > 0);
      assert.ok(res.safeTargetAdvice.length > 10, `Missing safeTargetAdvice for ${input.mode}`);
      assert.ok(res.shareText.includes('LE LU KYA?'), `Missing shareText for ${input.mode}`);
      assert.ok(res.receiptRows.length >= 6, `Expected >= 6 receipt rows for ${input.mode}`);

      for (const lang of ['hinglish', 'english'] as const) {
        const beats = buildDecisionMonologue(res, lang);
        assert.ok(beats.length >= 5 && beats.length <= 6, `Unexpected beat count for ${input.mode}/${lang}`);
        for (const beat of beats) {
          assert.ok(beat.words.length >= 4, `Beat too short on ${input.mode}/${lang}`);
        }
      }
    }
  });

  it('distinguishes affordable vs unaffordable car and quit-job runway accurately', () => {
    const cheapBike = evaluateDecision({
      profile: { ...BASE_PROFILE, income: 200000, existingMonthlyEmi: 0 },
      cityProfile: MUMBAI,
      input: { mode: 'car', carName: 'Royal Enfield', onRoadPrice: 250000, payCash: false },
    });
    assert.equal(cheapBike.verdict, 'easy');
    assert.equal(cheapBike.canAfford, true);

    const priceySuv = evaluateDecision({
      profile: { ...BASE_PROFILE, income: 60000, existingMonthlyEmi: 12000 },
      cityProfile: MUMBAI,
      input: { mode: 'car', carName: 'Fortuner', onRoadPrice: 4500000, payCash: false },
    });
    assert.equal(priceySuv.verdict, 'disaster');
    assert.equal(priceySuv.canAfford, false);

    const safeQuit = evaluateDecision({
      profile: { ...BASE_PROFILE, savings: 1500000, existingMonthlyEmi: 0, supportingFamily: false },
      cityProfile: MUMBAI,
      input: { mode: 'quit-job', breakMonths: 6, monthlySideIncome: 0 },
    });
    assert.equal(safeQuit.verdict, 'easy');

    const riskyQuit = evaluateDecision({
      profile: { ...BASE_PROFILE, savings: 50000, supportingFamily: true },
      cityProfile: MUMBAI,
      input: { mode: 'quit-job', breakMonths: 6, monthlySideIncome: 0 },
    });
    assert.equal(riskyQuit.verdict, 'disaster');
  });
});
