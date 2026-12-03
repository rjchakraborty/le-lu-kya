import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { AffordabilityResult, BeatSlotKey, DialogueSelection, VerdictTier } from '../src/types.ts';
import {
  ALL_BEAT_SLOTS,
  BOLLYWOOD_DIALOGUES,
  type BollywoodDialogueTemplate,
} from '../src/data/bollywoodDialogues.ts';
import {
  buildFilmyMonologue,
  pickNextDialogueSelection,
} from '../src/data/monologueBuilder.ts';
import {
  createDialogueHistoryStore,
  DIALOGUE_HISTORY_STORAGE_KEY,
  type StorageLike,
} from '../src/utils/dialogueHistory.ts';

function makeSampleResult(overrides: Partial<AffordabilityResult> = {}): AffordabilityResult {
  const verdict: VerdictTier = overrides.verdict ?? 'risky';
  const canAfford = overrides.canAfford ?? (verdict === 'easy' || verdict === 'stretch');
  return {
    currency: 'INR',
    incomeInput: 100000,
    incomePeriod: 'monthly',
    grossMonthly: 100000,
    grossYearly: 1200000,
    estimatedMonthlyTax: 5000,
    netMonthly: 95000,
    cityProfile: {
      city: 'Mumbai',
      region: 'Maharashtra',
      tier: 1,
      livingCostRatio: 0.48,
      monthlyFloorINR: 28000,
      detected: true,
    },
    inflationRate: 0.055,
    inflationAdjustedEssentials: 48000,
    monthlyDisposableSurplus: 47000,
    productName: 'Sony WH-1000XM5 Headphones',
    productPrice: 29990,
    surplusPercent: 64,
    workDaysRequired: 7,
    workHoursRequired: 56,
    sip5YearValue: 52852,
    inflation5YearRealValue: 39200,
    verdict,
    canAfford,
    verdictStamp: 'THINK TWICE',
    verdictSummary: 'Sample summary',
    ...overrides,
  };
}

function createMemoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, value);
    },
    removeItem(key: string): void {
      data.delete(key);
    },
  };
}

function makeSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function makeSelectionForSlot(slot: BeatSlotKey, id: string): DialogueSelection {
  return {
    introId: slot === 'intro' ? id : BOLLYWOOD_DIALOGUES.intro[0].id,
    cityId: slot === 'city-inflation' ? id : BOLLYWOOD_DIALOGUES['city-inflation'][0].id,
    workDaysId: slot === 'work-days' ? id : BOLLYWOOD_DIALOGUES['work-days'][0].id,
    surplusId:
      slot === 'surplus:affordable' || slot === 'surplus:unaffordable'
        ? id
        : BOLLYWOOD_DIALOGUES['surplus:unaffordable'][0].id,
    opportunityId: slot === 'opportunity' ? id : BOLLYWOOD_DIALOGUES.opportunity[0].id,
    verdictId: slot.startsWith('verdict:') ? id : BOLLYWOOD_DIALOGUES['verdict:risky'][0].id,
  };
}

function resultForSlot(slot: BeatSlotKey): AffordabilityResult {
  if (slot === 'surplus:affordable' || slot === 'verdict:easy') {
    return makeSampleResult({ verdict: 'easy', canAfford: true, surplusPercent: 18, workDaysRequired: 3 });
  }
  if (slot === 'verdict:stretch') {
    return makeSampleResult({ verdict: 'stretch', canAfford: true, surplusPercent: 52, workDaysRequired: 8 });
  }
  if (slot === 'verdict:disaster') {
    return makeSampleResult({ verdict: 'disaster', canAfford: false, surplusPercent: 210, workDaysRequired: 30 });
  }
  return makeSampleResult({ verdict: 'risky', canAfford: false, surplusPercent: 95, workDaysRequired: 14 });
}

function beatIndexForSlot(slot: BeatSlotKey): number {
  if (slot === 'intro') return 0;
  if (slot === 'city-inflation') return 1;
  if (slot === 'work-days') return 2;
  if (slot === 'surplus:affordable' || slot === 'surplus:unaffordable') return 3;
  if (slot === 'opportunity') return 4;
  return 5;
}

describe('BOLLYWOOD_DIALOGUES catalog integrity (all 60 templates x 2 languages)', () => {
  it('contains 6 distinct templates per slot across all 10 slots with unique IDs and 20+ classic films', () => {
    assert.equal(ALL_BEAT_SLOTS.length, 10);

    const allIds = new Set<string>();
    const allFilms = new Set<string>();
    let totalTemplates = 0;

    for (const slot of ALL_BEAT_SLOTS) {
      const pool = BOLLYWOOD_DIALOGUES[slot];
      assert.ok(pool.length >= 6, `Expected >= 6 variants for slot ${slot}, got ${pool.length}`);
      const slotFilms = new Set<string>();

      for (const tpl of pool) {
        totalTemplates++;
        assert.equal(tpl.slot, slot, `Template ${tpl.id} has mismatched slot ${tpl.slot}`);
        assert.ok(!allIds.has(tpl.id), `Duplicate template ID: ${tpl.id}`);
        allIds.add(tpl.id);

        assert.ok(!slotFilms.has(tpl.film), `Duplicate film "${tpl.film}" inside slot ${slot}`);
        slotFilms.add(tpl.film);
        allFilms.add(tpl.film);

        assert.ok(tpl.year >= 1950 && tpl.year <= 2026, `Unexpected year on ${tpl.id}: ${tpl.year}`);
      }
    }

    assert.equal(totalTemplates, 60);
    assert.ok(allFilms.size >= 20, `Expected >= 20 distinct films, got ${allFilms.size}`);
  });

  it('enforces all 7 TTS, phonetic, metric, and word-sync invariants across all 60 templates x 2 languages', () => {
    const validSfx = new Set(['boom', 'whoosh', 'riser', 'cash', 'siren', 'stamp']);

    for (const slot of ALL_BEAT_SLOTS) {
      const pool = BOLLYWOOD_DIALOGUES[slot];
      const sampleResult = resultForSlot(slot);
      const bIdx = beatIndexForSlot(slot);

      for (const tpl of pool) {
        for (const lang of ['hinglish', 'english'] as const) {
          const selection = makeSelectionForSlot(slot, tpl.id);
          const beats = buildFilmyMonologue(sampleResult, lang, selection);
          const beat = beats[bIdx];
          const label = `${slot}/${tpl.id}/${lang}`;

          // Metadata & pacing
          assert.ok(beat.kicker.trim().length > 0, `Empty kicker on ${label}`);
          assert.equal(beat.filmCredit, `${tpl.film} (${tpl.year})`, `Missing filmCredit on ${label}`);
          assert.ok(validSfx.has(beat.sfx), `Invalid sfx "${beat.sfx}" on ${label}`);
          assert.ok(
            beat.minDurationMs >= 2200 && beat.minDurationMs <= 3200,
            `minDurationMs out of range on ${label}: ${beat.minDurationMs}`
          );

          // Subtitle word budget (8-18 words)
          assert.ok(
            beat.words.length >= 8 && beat.words.length <= 18,
            `Expected 8-18 display words on ${label}, got ${beat.words.length}: "${beat.words.map((w) => w.text).join(' ')}"`
          );
          for (const w of beat.words) {
            assert.ok(w.text.trim().length > 0, `Empty word token on ${label}`);
          }

          // Zero forbidden symbols in spokenText
          for (const forbidden of ['₹', '%', '...', '|', '—', '/']) {
            assert.ok(
              !beat.spokenText.includes(forbidden),
              `Forbidden symbol "${forbidden}" in spokenText on ${label}: "${beat.spokenText}"`
            );
          }

          // Zero unpronounceable 'chus ' or unspaced SIP / EMI
          assert.ok(
            !beat.spokenText.toLowerCase().includes('chus '),
            `Found unphonetic "chus " on ${label}: "${beat.spokenText}"`
          );
          assert.ok(
            !/\bSIP\b/.test(beat.spokenText),
            `Unspaced "SIP" in spokenText on ${label}: "${beat.spokenText}"`
          );
          assert.ok(
            !/\bEMI\b/.test(beat.spokenText),
            `Unspaced "EMI" in spokenText on ${label}: "${beat.spokenText}"`
          );

          // Natural sentence case in spokenText (no multi-letter ALL-CAPS template words)
          const templateSpoken = beat.spokenText.replace(sampleResult.productName, '');
          const spokenWords = templateSpoken.trim().split(/\s+/).filter(Boolean);
          for (const sw of spokenWords) {
            const lettersOnly = sw.replace(/[^A-Za-z]/g, '');
            if (lettersOnly.length >= 2) {
              assert.notEqual(
                lettersOnly,
                lettersOnly.toUpperCase(),
                `ALL-CAPS word "${sw}" in spokenText on ${label}: "${beat.spokenText}"`
              );
            }
          }

          // spokenPrefixWords & body word-count alignment
          const totalSpokenWords = countWords(beat.spokenText);
          if (slot.startsWith('verdict:')) {
            assert.ok(
              typeof beat.spokenPrefixWords === 'number' && beat.spokenPrefixWords >= 2,
              `Expected spokenPrefixWords >= 2 on ${label}, got ${beat.spokenPrefixWords}`
            );
            assert.ok(
              totalSpokenWords > beat.spokenPrefixWords,
              `Expected spokenText words (${totalSpokenWords}) > spokenPrefixWords (${beat.spokenPrefixWords}) on ${label}`
            );

            const bodySpokenWords = totalSpokenWords - beat.spokenPrefixWords;
            const emiCount = beat.words.filter((w) => w.text.replace(/[^A-Z]/g, '') === 'EMI').length;
            const expectedBodyWords = beat.words.length + emiCount * 2;
            assert.equal(
              bodySpokenWords,
              expectedBodyWords,
              `Body word-count mismatch on ${label}: spokenBody=${bodySpokenWords}, expected=${expectedBodyWords} | display="${beat.words.map((w) => w.text).join(' ')}" | spoken="${beat.spokenText}"`
            );
          } else {
            assert.ok(
              beat.spokenPrefixWords === undefined || beat.spokenPrefixWords === 0,
              `Beats 1-5 must not set spokenPrefixWords on ${label}`
            );
            // Spoken expansions (INR -> 2-4 words, % -> +1 word, SIP -> +2 words)
            assert.ok(
              totalSpokenWords >= beat.words.length && totalSpokenWords <= beat.words.length + 6,
              `Spoken word count drifted from display on ${label}: spoken=${totalSpokenWords}, display=${beat.words.length}`
            );
          }

          // Dynamic metric interpolation checks per slot
          const displayJoined = beat.words.map((w) => w.text).join(' ');
          if (slot === 'intro') {
            assert.ok(displayJoined.includes('₹29,990'), `Missing priceDisplay on ${label}`);
            assert.ok(
              beat.spokenText.includes('29.9 thousand rupees') || beat.spokenText.includes('30 thousand rupees'),
              `Missing priceSpoken on ${label}: "${beat.spokenText}"`
            );
            assert.ok(
              beat.spokenText.includes('Sony WH-1000XM5 Headphones'),
              `Missing spokenProduct on ${label}: "${beat.spokenText}"`
            );
          } else if (slot === 'city-inflation') {
            assert.ok(displayJoined.includes('MUMBAI'), `Missing cityLabel in display on ${label}`);
            assert.ok(beat.spokenText.includes('Mumbai'), `Missing cityLabel in spoken on ${label}`);
            assert.ok(displayJoined.includes('5.5%'), `Missing 5.5% in display on ${label}`);
            assert.ok(beat.spokenText.includes('5.5 percent'), `Missing 5.5 percent in spoken on ${label}`);
          } else if (slot === 'work-days') {
            assert.ok(displayJoined.includes(String(sampleResult.workDaysRequired)), `Missing days in display on ${label}`);
            assert.ok(beat.spokenText.includes(String(sampleResult.workDaysRequired)), `Missing days in spoken on ${label}`);
          } else if (slot === 'surplus:affordable' || slot === 'surplus:unaffordable') {
            assert.ok(displayJoined.includes(`${sampleResult.surplusPercent}%`), `Missing surplusPct% in display on ${label}`);
            assert.ok(beat.spokenText.includes(`${sampleResult.surplusPercent} percent`), `Missing surplusPct percent in spoken on ${label}`);
          } else if (slot === 'opportunity') {
            assert.ok(displayJoined.includes('12%'), `Missing 12% in display on ${label}`);
            assert.ok(beat.spokenText.includes('12 percent'), `Missing 12 percent in spoken on ${label}`);
            assert.ok(displayJoined.includes('5'), `Missing 5 years in display on ${label}`);
            assert.ok(beat.spokenText.includes('5'), `Missing 5 years in spoken on ${label}`);
            assert.ok(beat.spokenText.includes('thousand rupees'), `Missing sipSpoken on ${label}: "${beat.spokenText}"`);
          }
        }
      }
    }
  });
});

describe('dialogueHistory shuffle-bag non-repetition & storage resilience', () => {
  it('exhausts all 6 unique variants with zero repeats, then wraps without back-to-back repeat', () => {
    const storage = createMemoryStorage();
    const store = createDialogueHistoryStore({ storage, rng: makeSeededRng(101) });
    const candidates = BOLLYWOOD_DIALOGUES.intro;

    const firstCycle: string[] = [];
    for (let i = 0; i < candidates.length; i++) {
      firstCycle.push(store.pickFromSlot('intro', candidates));
    }

    assert.equal(new Set(firstCycle).size, candidates.length, 'First 6 draws must all be unique');

    // 7th draw wraps cleanly and MUST NOT repeat the 6th draw
    const seventh = store.pickFromSlot('intro', candidates);
    assert.notEqual(seventh, firstCycle[firstCycle.length - 1], 'Cycle wrap must not repeat last drawn ID');
  });

  it('persists history across simulated browser sessions reading the same Storage', () => {
    const storage = createMemoryStorage();
    const session1 = createDialogueHistoryStore({ storage, rng: makeSeededRng(7) });
    const candidates = BOLLYWOOD_DIALOGUES['city-inflation'];

    const seenInSession1 = [
      session1.pickFromSlot('city-inflation', candidates),
      session1.pickFromSlot('city-inflation', candidates),
      session1.pickFromSlot('city-inflation', candidates),
    ];

    // New browser session with a fresh store instance backed by the same storage
    const session2 = createDialogueHistoryStore({ storage, rng: makeSeededRng(99) });
    const seenInSession2 = [
      session2.pickFromSlot('city-inflation', candidates),
      session2.pickFromSlot('city-inflation', candidates),
      session2.pickFromSlot('city-inflation', candidates),
    ];

    const combined = new Set([...seenInSession1, ...seenInSession2]);
    assert.equal(combined.size, 6, 'Session 2 must skip all variants seen in Session 1');
  });

  it('deduplicates films within a single 6-beat monologue run', () => {
    const storage = createMemoryStorage();
    const store = createDialogueHistoryStore({ storage, rng: makeSeededRng(2026) });
    const result = makeSampleResult({ verdict: 'risky', canAfford: false });

    const filmById = new Map<string, BollywoodDialogueTemplate>();
    for (const slot of ALL_BEAT_SLOTS) {
      for (const tpl of BOLLYWOOD_DIALOGUES[slot]) {
        filmById.set(tpl.id, tpl);
      }
    }

    // Run 6 consecutive full monologues and check within-run film uniqueness
    for (let run = 0; run < 6; run++) {
      const sel = pickNextDialogueSelection(result, store);
      const ids = [
        sel.introId,
        sel.cityId,
        sel.workDaysId,
        sel.surplusId,
        sel.opportunityId,
        sel.verdictId,
      ];
      const films = ids.map((id) => filmById.get(id)?.film);
      assert.equal(
        new Set(films).size,
        6,
        `Run ${run + 1} repeated a film within the same monologue: ${films.join(', ')}`
      );
    }
  });

  it('recovers gracefully from corrupted JSON, stale IDs, null storage, and throwing storage', () => {
    // 1. Corrupted JSON
    const corruptStorage = createMemoryStorage();
    corruptStorage.setItem(DIALOGUE_HISTORY_STORAGE_KEY, '{not-valid-json');
    const storeCorrupt = createDialogueHistoryStore({ storage: corruptStorage, rng: makeSeededRng(1) });
    const picked1 = storeCorrupt.pickFromSlot('intro', BOLLYWOOD_DIALOGUES.intro);
    assert.ok(BOLLYWOOD_DIALOGUES.intro.some((t) => t.id === picked1));

    // 2. Stale / unknown IDs
    const staleStorage = createMemoryStorage();
    staleStorage.setItem(
      DIALOGUE_HISTORY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        seen: { intro: ['removed-old-id', 123, BOLLYWOOD_DIALOGUES.intro[0].id] },
        last: { intro: 'removed-old-id' },
      })
    );
    const storeStale = createDialogueHistoryStore({ storage: staleStorage, rng: makeSeededRng(2) });
    const picked2 = storeStale.pickFromSlot('intro', BOLLYWOOD_DIALOGUES.intro);
    assert.notEqual(picked2, BOLLYWOOD_DIALOGUES.intro[0].id);

    // 3. null storage (SSR / Node / disabled localStorage) — in-memory fallback still avoids repeats
    const storeNull = createDialogueHistoryStore({ storage: null, rng: makeSeededRng(3) });
    const nullPicks = new Set<string>();
    for (let i = 0; i < 6; i++) {
      nullPicks.add(storeNull.pickFromSlot('opportunity', BOLLYWOOD_DIALOGUES.opportunity));
    }
    assert.equal(nullPicks.size, 6);

    // 4. Throwing storage (SecurityError / QuotaExceededError)
    const throwingStorage: StorageLike = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    const storeThrow = createDialogueHistoryStore({ storage: throwingStorage, rng: makeSeededRng(4) });
    const throwPicks = new Set<string>();
    for (let i = 0; i < 6; i++) {
      throwPicks.add(storeThrow.pickFromSlot('work-days', BOLLYWOOD_DIALOGUES['work-days']));
    }
    assert.equal(throwPicks.size, 6);
  });

  it('keeps in-memory fallback when setItem throws QuotaExceededError on pre-populated storage', () => {
    const stalePayload = JSON.stringify({
      version: 1,
      seen: { intro: ['intro-sholay-sambha'] },
      last: { intro: 'intro-sholay-sambha' },
    });

    const quotaStorage: StorageLike = {
      getItem(key: string): string | null {
        return key === DIALOGUE_HISTORY_STORAGE_KEY ? stalePayload : null;
      },
      setItem(): void {
        const err = new Error('Quota exceeded');
        err.name = 'QuotaExceededError';
        throw err;
      },
    };

    // Deterministic worst-case rng = () => 0 (previously repeated 5/5 times)
    const storeZero = createDialogueHistoryStore({ storage: quotaStorage, rng: () => 0 });
    const zeroPicks: string[] = [];
    for (let i = 0; i < 12; i++) {
      zeroPicks.push(storeZero.pickFromSlot('intro', BOLLYWOOD_DIALOGUES.intro));
    }
    for (let i = 1; i < zeroPicks.length; i++) {
      assert.notEqual(
        zeroPicks[i],
        zeroPicks[i - 1],
        `Back-to-back repeat at draw ${i}: ${zeroPicks[i]}`
      );
    }
    assert.equal(
      new Set(zeroPicks).size,
      BOLLYWOOD_DIALOGUES.intro.length,
      'All 6/6 intro variants must be visited without starvation'
    );
    assert.ok(
      zeroPicks.includes('intro-sholay-sambha'),
      'Pre-populated seen variant must be revisited after cycle wrap'
    );

    // Seeded random across 60 draws
    const storeRand = createDialogueHistoryStore({ storage: quotaStorage, rng: makeSeededRng(77) });
    const randPicks: string[] = [];
    for (let i = 0; i < 60; i++) {
      randPicks.push(storeRand.pickFromSlot('intro', BOLLYWOOD_DIALOGUES.intro));
    }
    for (let i = 1; i < randPicks.length; i++) {
      assert.notEqual(randPicks[i], randPicks[i - 1], `Back-to-back repeat at draw ${i}`);
    }
    assert.equal(new Set(randPicks).size, 6);
  });

  it('blocks prototype pollution and strips unknown keys from persisted storage', () => {
    const pollutedStorage = createMemoryStorage();
    pollutedStorage.setItem(
      DIALOGUE_HISTORY_STORAGE_KEY,
      '{"version":1,"seen":{"__proto__":["intro-sholay-sambha"],"constructor":["bad"],"prototype":["bad"],"toString":["bad"],"unknown-slot":["bad"]},"last":{"__proto__":"intro-sholay-sambha","constructor":"bad","prototype":"bad","toString":"bad","unknown-slot":"bad"}}'
    );

    const store = createDialogueHistoryStore({ storage: pollutedStorage, rng: makeSeededRng(13) });
    const picked = store.pickFromSlot('intro', BOLLYWOOD_DIALOGUES.intro);
    assert.ok(BOLLYWOOD_DIALOGUES.intro.some((t) => t.id === picked));

    // Global Object.prototype must remain clean
    assert.equal(({} as Record<string, unknown>)['unknown-slot'], undefined);

    const persistedRaw = pollutedStorage.getItem(DIALOGUE_HISTORY_STORAGE_KEY);
    assert.ok(persistedRaw, 'Expected sanitized history to be persisted');
    for (const forbiddenKey of ['__proto__', 'constructor', 'prototype', 'toString', 'unknown-slot']) {
      assert.ok(
        !persistedRaw.includes(`"${forbiddenKey}"`),
        `Persisted JSON must not contain forbidden key "${forbiddenKey}": ${persistedRaw}`
      );
    }

    const parsed = JSON.parse(persistedRaw) as {
      version: number;
      seen: Record<string, string[]>;
      last: Record<string, string>;
    };
    assert.deepEqual(Object.keys(parsed.seen), ['intro']);
    assert.deepEqual(Object.keys(parsed.last), ['intro']);
  });

  it('guarantees 100% within-run film uniqueness, 0 back-to-back repeats, and uniform coverage across 100 sessions in all 4 verdict tiers + mixed', () => {
    const filmById = new Map<string, string>();
    for (const slot of ALL_BEAT_SLOTS) {
      for (const tpl of BOLLYWOOD_DIALOGUES[slot]) {
        filmById.set(tpl.id, tpl.film);
      }
    }

    const tiers: VerdictTier[] = ['easy', 'stretch', 'risky', 'disaster'];
    for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
      const verdict = tiers[tIdx];
      const storage = createMemoryStorage();
      const rng = makeSeededRng(1000 + tIdx * 97);
      const result = makeSampleResult({
        verdict,
        canAfford: verdict === 'easy' || verdict === 'stretch',
      });

      const prevIds: Partial<Record<keyof DialogueSelection, string>> = {};
      const counts = new Map<string, number>();

      for (let session = 0; session < 100; session++) {
        // Fresh store per session reading the same shared storage
        const sessionStore = createDialogueHistoryStore({ storage, rng });
        const sel = pickNextDialogueSelection(result, sessionStore);
        const entries = Object.entries(sel) as Array<[keyof DialogueSelection, string]>;

        // 1. 0 back-to-back repeats per slot
        for (const [key, id] of entries) {
          assert.notEqual(
            id,
            prevIds[key],
            `Verdict ${verdict} session ${session + 1} repeated ${key}=${id} back-to-back`
          );
          prevIds[key] = id;
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }

        // 2. 100% within-run film uniqueness
        const films = entries.map(([, id]) => filmById.get(id));
        assert.equal(
          new Set(films).size,
          6,
          `Verdict ${verdict} session ${session + 1} duplicated a film: ${films.join(', ')}`
        );
      }

      // 3. Uniform coverage of all 36 active variants (6 slots x 6 variants)
      const activeSlots: BeatSlotKey[] = [
        'intro',
        'city-inflation',
        'work-days',
        result.canAfford ? 'surplus:affordable' : 'surplus:unaffordable',
        'opportunity',
        `verdict:${verdict}`,
      ];
      for (const slot of activeSlots) {
        for (const tpl of BOLLYWOOD_DIALOGUES[slot]) {
          const seenCount = counts.get(tpl.id) ?? 0;
          assert.ok(
            seenCount >= 12 && seenCount <= 22,
            `Expected uniform coverage [12..22] for ${tpl.id} in verdict=${verdict}, got ${seenCount}`
          );
        }
      }
    }

    // Mixed verdicts across 100 sessions
    const mixedStorage = createMemoryStorage();
    const mixedRng = makeSeededRng(9999);
    for (let session = 0; session < 100; session++) {
      const verdict = tiers[Math.floor(mixedRng() * tiers.length)];
      const result = makeSampleResult({
        verdict,
        canAfford: verdict === 'easy' || verdict === 'stretch',
      });
      const sessionStore = createDialogueHistoryStore({ storage: mixedStorage, rng: mixedRng });
      const sel = pickNextDialogueSelection(result, sessionStore);
      const films = Object.values(sel).map((id) => filmById.get(id));
      assert.equal(
        new Set(films).size,
        6,
        `Mixed session ${session + 1} (${verdict}) duplicated a film: ${films.join(', ')}`
      );
    }
  });
});

describe('language-switch stability, pure buildFilmyMonologue & input edge-case polish', () => {
  it('renders the exact same selected Bollywood variants in Hinglish and English without mutating storage', () => {
    const storage = createMemoryStorage();
    const store = createDialogueHistoryStore({ storage, rng: makeSeededRng(55) });
    const result = makeSampleResult({ verdict: 'easy', canAfford: true });

    const selection = pickNextDialogueSelection(result, store);
    const snapshotBefore = storage.getItem(DIALOGUE_HISTORY_STORAGE_KEY);

    const hinglishBeats = buildFilmyMonologue(result, 'hinglish', selection);
    const englishBeats = buildFilmyMonologue(result, 'english', selection);
    const snapshotAfter = storage.getItem(DIALOGUE_HISTORY_STORAGE_KEY);

    assert.equal(snapshotAfter, snapshotBefore, 'buildFilmyMonologue must not mutate storage');
    assert.equal(hinglishBeats.length, 6);
    assert.equal(englishBeats.length, 6);

    for (let i = 0; i < 6; i++) {
      assert.equal(hinglishBeats[i].id, englishBeats[i].id);
      assert.equal(
        hinglishBeats[i].filmCredit,
        englishBeats[i].filmCredit,
        `Beat ${i} filmCredit must stay identical across Hinglish and English`
      );
      assert.notEqual(
        hinglishBeats[i].spokenText,
        englishBeats[i].spokenText,
        `Beat ${i} should translate spokenText between Hinglish and English`
      );
    }
  });

  it('trims whitespace-only >26-char productName without appending ellipsis', () => {
    const result = makeSampleResult({ productName: ' '.repeat(40) });
    for (const lang of ['hinglish', 'english'] as const) {
      const beats = buildFilmyMonologue(result, lang);
      const displayJoined = beats[0].words.map((w) => w.text).join(' ');
      assert.ok(
        !displayJoined.includes('THIS ITEM...'),
        `Whitespace-only productName must not render "THIS ITEM..." in ${lang}: "${displayJoined}"`
      );
      assert.ok(
        displayJoined.includes('THIS ITEM'),
        `Whitespace-only productName should fall back to "THIS ITEM" in ${lang}: "${displayJoined}"`
      );
    }
  });

  it('uses grammatically singular "1 working day" in all Beat 3 English templates with 1:1 display/spoken parity', () => {
    const result = makeSampleResult({ workDaysRequired: 1, workHoursRequired: 8 });
    for (const tpl of BOLLYWOOD_DIALOGUES['work-days']) {
      const sel = makeSelectionForSlot('work-days', tpl.id);
      const beat = buildFilmyMonologue(result, 'english', sel)[2];
      const displayJoined = beat.words.map((w) => w.text).join(' ');

      assert.ok(
        !/working days\b/i.test(beat.spokenText),
        `Found plural "working days" in spokenText on ${tpl.id}: "${beat.spokenText}"`
      );
      assert.ok(
        !/working days\b/i.test(displayJoined),
        `Found plural "working days" in displayText on ${tpl.id}: "${displayJoined}"`
      );
      assert.ok(
        /\bworking day\b/i.test(beat.spokenText) && beat.spokenText.includes('1'),
        `Expected singular "working day" with 1 in spokenText on ${tpl.id}: "${beat.spokenText}"`
      );
      assert.equal(
        countWords(beat.spokenText),
        beat.words.length,
        `Word-count mismatch on ${tpl.id} (days=1): display="${displayJoined}" | spoken="${beat.spokenText}"`
      );
    }
  });

  it('uses accurate film credits for Dil Bole Hadippa! (2009) and KGF: Chapter 2 (2022)', () => {
    const hadippa = BOLLYWOOD_DIALOGUES['verdict:easy'].find(
      (t) => t.id === 'verdict-easy-jab-we-met-hadippa'
    );
    assert.ok(hadippa);
    assert.equal(hadippa.film, 'Dil Bole Hadippa!');
    assert.equal(hadippa.year, 2009);

    const kgfDays = BOLLYWOOD_DIALOGUES['work-days'].find((t) => t.id === 'days-kgf-violence');
    assert.ok(kgfDays);
    assert.equal(kgfDays.film, 'KGF: Chapter 2');
    assert.equal(kgfDays.year, 2022);

    const kgfRisky = BOLLYWOOD_DIALOGUES['verdict:risky'].find(
      (t) => t.id === 'verdict-risky-kgf-empty'
    );
    assert.ok(kgfRisky);
    assert.equal(kgfRisky.film, 'KGF: Chapter 2');
    assert.equal(kgfRisky.year, 2022);
  });
});
