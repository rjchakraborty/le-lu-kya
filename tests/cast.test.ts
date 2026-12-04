import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_CAST_IDS,
  CAST_DATASET,
  resolveCastForSpeaker,
} from '../src/data/castRegistry.ts';
import { SUPPORTED_LANGUAGES } from '../src/i18n/languages.ts';
import { getLanguagePack } from '../src/i18n/registry.ts';
import { evaluateDecision } from '../src/utils/decisionEngine.ts';
import { buildLocalizedMonologue } from '../src/data/localizedMonologueBuilder.ts';
import { DEFAULT_CITY_PROFILE } from '../src/services/cityDetector.ts';

describe('Cast Pop-Art Dataset & Speaker Resolution', () => {
  it('bundles a real WebP portrait file on disk for every cast entry', () => {
    assert.ok(ALL_CAST_IDS.length >= 35, 'Expected at least 35 cast portraits');
    for (const id of ALL_CAST_IDS) {
      const entry = CAST_DATASET[id];
      const filePath = path.join(process.cwd(), 'public', 'cast', entry.fileName);
      assert.ok(fs.existsSync(filePath), `Missing portrait file: ${filePath}`);
      const stat = fs.statSync(filePath);
      assert.ok(stat.size > 4000, `Portrait file too small (${stat.size}B): ${entry.fileName}`);
      assert.ok(stat.size < 120000, `Portrait file too heavy for mobile (${stat.size}B): ${entry.fileName}`);
    }
  });

  it('maps iconic regional cinema stars and reality-check beats accurately', () => {
    assert.equal(resolveCastForSpeaker({ icon: 'परेश रावल (बाबूराव)', locale: 'hi' }).cast.id, 'baburao');
    assert.equal(resolveCastForSpeaker({ icon: 'राजपाल यादव (बंड्या)', locale: 'hi' }).cast.id, 'rajpal');
    assert.equal(resolveCastForSpeaker({ icon: 'पंकज त्रिपाठी', locale: 'hi' }).cast.id, 'pankaj');
    assert.equal(resolveCastForSpeaker({ icon: 'संजय दत्त (मुन्ना भाई)', locale: 'hi' }).cast.id, 'munnabhai');
    assert.equal(resolveCastForSpeaker({ icon: 'मनोज बाजपेयी (सरदार ख़ान)', locale: 'hi' }).cast.id, 'manoj');
    assert.equal(resolveCastForSpeaker({ icon: 'வடிவேலு (கைப்புள்ள)', locale: 'ta' }).cast.id, 'vadivelu');
    assert.equal(resolveCastForSpeaker({ icon: 'ரஜினிகாந்த்', locale: 'ta' }).cast.id, 'rajini');
    assert.equal(resolveCastForSpeaker({ icon: 'சந்தானம்', locale: 'ta' }).cast.id, 'santhanam');
    assert.equal(resolveCastForSpeaker({ icon: 'சூர்யா', locale: 'ta' }).cast.id, 'suriya');
    assert.equal(resolveCastForSpeaker({ icon: 'யோகி பாபு', locale: 'ta' }).cast.id, 'yogibabu');
    assert.equal(resolveCastForSpeaker({ icon: 'బ్రహ్మానందం (భట్టు)', locale: 'te' }).cast.id, 'brahmanandam');
    assert.equal(resolveCastForSpeaker({ icon: 'అల్లు అర్జున్', locale: 'te' }).cast.id, 'allu');
    assert.equal(resolveCastForSpeaker({ icon: 'పవన్ కళ్యాణ్', locale: 'te' }).cast.id, 'pawan');
    assert.equal(resolveCastForSpeaker({ icon: 'ఎన్టీఆర్ & రామ్ చరణ్', locale: 'te' }).cast.id, 'ntr');
    assert.equal(resolveCastForSpeaker({ icon: 'উত্তম কুমার', locale: 'bn' }).cast.id, 'uttam');
    assert.equal(resolveCastForSpeaker({ icon: 'সৌমিত্র চট্টোপাধ্যায় (ফেলুদা)', locale: 'bn' }).cast.id, 'feluda');
    assert.equal(resolveCastForSpeaker({ icon: 'সন্তোষ দত্ত (জটায়ু)', locale: 'bn' }).cast.id, 'jatayu');
    assert.equal(resolveCastForSpeaker({ icon: 'উৎপল দত্ত', locale: 'bn' }).cast.id, 'utpal');
    assert.equal(resolveCastForSpeaker({ icon: 'ভানু বন্দ্যোপাধ্যায়', locale: 'bn' }).cast.id, 'bhanu');
    assert.equal(resolveCastForSpeaker({ icon: 'अशोक सराफ (धनंजय माने)', locale: 'mr' }).cast.id, 'ashok');
    assert.equal(resolveCastForSpeaker({ icon: 'लक्ष्मीकांत बेर्डे (लक्ष्या)', locale: 'mr' }).cast.id, 'laxmikant');
    assert.equal(resolveCastForSpeaker({ icon: 'रिंकू राजगुरू (आर्ची)', locale: 'mr' }).cast.id, 'archi');
    assert.equal(resolveCastForSpeaker({ icon: '20/4/10 नियम', locale: 'hi' }).cast.id, 'munimji');
    assert.equal(resolveCastForSpeaker({ icon: 'পয়সা মুনিমজি', locale: 'bn' }).cast.id, 'munimji');
  });

  it('resolves every single beat variant across all 6 languages to a valid bundled portrait', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const pack = getLanguagePack(lang.code);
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
      ];

      for (const variant of allVariants) {
        const resolved = resolveCastForSpeaker({
          icon: variant.icon,
          film: variant.film,
          year: variant.year,
          locale: lang.code,
        });
        assert.ok(resolved.cast.id in CAST_DATASET);
        assert.ok(resolved.imageUrl.endsWith('.webp'));
        assert.ok(resolved.displayName.length > 0);
      }
    }
  });

  it('attaches speaker metadata to every beat of product and life-decision monologues', () => {
    const profile = {
      income: 95000,
      period: 'monthly' as const,
      savings: 300000,
      existingMonthlyEmi: 10000,
      supportingFamily: false,
    };

    const productRes = evaluateDecision({
      profile,
      cityProfile: DEFAULT_CITY_PROFILE,
      input: { mode: 'product', productName: 'iPhone 16 Pro', productPrice: 120000 },
    });

    const carRes = evaluateDecision({
      profile,
      cityProfile: DEFAULT_CITY_PROFILE,
      input: { mode: 'car', carName: 'Tata Nexon', onRoadPrice: 1400000, payCash: false },
    });

    for (const lang of SUPPORTED_LANGUAGES) {
      const pack = getLanguagePack(lang.code);
      for (const res of [productRes, carRes]) {
        const beats = buildLocalizedMonologue(res, pack);
        assert.ok(beats.length >= 4);
        for (const beat of beats) {
          assert.ok(beat.speaker, `Missing speaker on beat ${beat.id} (${lang.code})`);
          assert.ok(beat.speaker.imageUrl.includes('/cast/'));
          assert.ok(beat.speaker.displayName.length > 0);
        }
      }
    }
  });
});
