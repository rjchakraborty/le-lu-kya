import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { spokenINR } from '../src/utils/formatters.ts';
import { buildFilmyMonologue } from '../src/data/monologueBuilder.ts';
import { FluentNarratorEngine } from '../src/services/filmyAudio.ts';
import type { AffordabilityResult, AudioStatus, SfxType, VerdictTier } from '../src/types.ts';

// --- Mock Browser Audio / Speech Environment ---

interface MockOscillatorRecord {
  type: string;
  frequencies: Array<{ value: number; time: number; kind: 'set' | 'exp' }>;
  startedAt: number | null;
  stoppedAt: number | null;
}

class MockAudioParam {
  public values: Array<{ value: number; time: number; kind: 'set' | 'exp' | 'lin' }> = [];
  setValueAtTime(value: number, time: number) {
    this.values.push({ value, time, kind: 'set' });
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    this.values.push({ value, time, kind: 'exp' });
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.values.push({ value, time, kind: 'lin' });
  }
}

class MockAudioContext {
  public static instances: MockAudioContext[] = [];
  public state: 'suspended' | 'running' = 'suspended';
  public currentTime = 1.0;
  public destination = {};
  public resumeCalls = 0;
  public bufferStarts = 0;
  public oscillators: MockOscillatorRecord[] = [];
  public autoResumeOnCall = true;
  private resumeResolvers: Array<() => void> = [];

  constructor() {
    MockAudioContext.instances.push(this);
  }

  resume(): Promise<void> {
    this.resumeCalls++;
    if (this.autoResumeOnCall) {
      this.state = 'running';
      this.currentTime += 0.25;
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.resumeResolvers.push(() => {
        this.state = 'running';
        this.currentTime += 0.5;
        resolve();
      });
    });
  }

  flushResume() {
    const resolvers = this.resumeResolvers.splice(0);
    for (const r of resolvers) r();
  }

  createBuffer(channels: number, length: number, sampleRate: number) {
    return { channels, length, sampleRate };
  }

  createBufferSource() {
    return {
      buffer: null as unknown,
      connect: () => {},
      start: () => {
        this.bufferStarts++;
      },
    };
  }

  createOscillator() {
    const freqParam = new MockAudioParam();
    const record: MockOscillatorRecord = {
      type: 'sine',
      frequencies: [],
      startedAt: null,
      stoppedAt: null,
    };
    this.oscillators.push(record);

    const osc = {
      get type() {
        return record.type;
      },
      set type(v: string) {
        record.type = v;
      },
      frequency: freqParam,
      connect: () => {},
      start: (t = 0) => {
        record.startedAt = t;
        record.frequencies = freqParam.values.map((v) => ({
          value: v.value,
          time: v.time,
          kind: v.kind === 'exp' ? 'exp' : 'set',
        }));
      },
      stop: (t = 0) => {
        record.stoppedAt = t;
      },
    };
    return osc;
  }

  createGain() {
    return {
      gain: new MockAudioParam(),
      connect: () => {},
    };
  }
}

class MockSpeechSynthesisUtterance {
  public text: string;
  public voice: SpeechSynthesisVoice | null = null;
  public lang = '';
  public pitch = 1;
  public rate = 1;
  public volume = 1;
  public onstart: (() => void) | null = null;
  public onend: (() => void) | null = null;
  public onerror: ((ev: { error: string }) => void) | null = null;
  public onboundary: ((ev: { name: string; charIndex: number }) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

class MockSpeechSynthesis {
  public speaking = false;
  public pending = false;
  public paused = false;
  public voices: SpeechSynthesisVoice[] = [];
  public spoken: MockSpeechSynthesisUtterance[] = [];
  public cancelCalls = 0;
  public resumeCalls = 0;
  public listeners = new Map<string, Set<() => void>>();
  public onSpeak?: (u: MockSpeechSynthesisUtterance) => void;

  getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  addEventListener(event: string, fn: () => void) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(fn);
  }

  removeEventListener(event: string, fn: () => void) {
    this.listeners.get(event)?.delete(fn);
  }

  emitVoicesChanged() {
    const set = this.listeners.get('voiceschanged');
    if (set) {
      for (const fn of [...set]) fn();
    }
  }

  speak(u: MockSpeechSynthesisUtterance) {
    this.spoken.push(u);
    this.speaking = true;
    this.onSpeak?.(u);
  }

  cancel() {
    this.cancelCalls++;
    this.speaking = false;
    this.pending = false;
  }

  resume() {
    this.resumeCalls++;
    this.paused = false;
  }
}

function makeVoice(
  name: string,
  lang: string,
  localService: boolean,
  isDefault = false
): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: isDefault,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

function makeSampleResult(overrides: Partial<AffordabilityResult> = {}): AffordabilityResult {
  return {
    currency: 'INR',
    incomeInput: 100000,
    incomePeriod: 'monthly',
    grossMonthly: 100000,
    grossYearly: 1200000,
    estimatedMonthlyTax: 5000,
    netMonthly: 95000,
    cityProfile: {
      city: 'Bengaluru',
      region: 'Karnataka',
      tier: 1,
      livingCostRatio: 0.45,
      monthlyFloorINR: 28000,
      detected: true,
    },
    inflationRate: 0.055,
    inflationAdjustedEssentials: 45000,
    monthlyDisposableSurplus: 50000,
    productName: 'Sony WH-1000XM5 Wireless Headphones',
    productPrice: 29990,
    surplusPercent: 60,
    workDaysRequired: 7,
    workHoursRequired: 56,
    sip5YearValue: 52850,
    inflation5YearRealValue: 22900,
    verdict: 'stretch',
    canAfford: true,
    verdictStamp: 'THINK TWICE',
    verdictSummary: 'Stretch purchase',
    ...overrides,
  };
}

// --- Tests ---

describe('spokenINR formatter', () => {
  it('rounds 99950-99999 cleanly to 1 lakh rupees instead of 100 thousand rupees', () => {
    assert.equal(spokenINR(99999), '1 lakh rupees');
    assert.equal(spokenINR(99950), '1 lakh rupees');
    assert.equal(spokenINR(99949), '99.9 thousand rupees');
  });

  it('rounds 9995000-9999999 cleanly to 1 crore rupees', () => {
    assert.equal(spokenINR(9999999), '1 crore rupees');
    assert.equal(spokenINR(9995000), '1 crore rupees');
  });

  it('formats standard INR amounts naturally', () => {
    assert.equal(spokenINR(500), '500 rupees');
    assert.equal(spokenINR(25000), '25 thousand rupees');
    assert.equal(spokenINR(150000), '1.5 lakh rupees');
    assert.equal(spokenINR(15000000), '1.5 crore rupees');
  });
});

describe('buildFilmyMonologue text & word-sync polish', () => {
  it('sanitizes long product names on word boundaries without ellipsis in spokenText', () => {
    const result = makeSampleResult({
      productName: 'Apple MacBook Pro 16-inch M4 Max | Space Black...',
    });
    const beats = buildFilmyMonologue(result, 'english');
    const intro = beats[0];
    assert.ok(!intro.spokenText.includes('...'), `Unexpected ellipsis in: ${intro.spokenText}`);
    assert.ok(!intro.spokenText.includes('|'), `Unexpected pipe in: ${intro.spokenText}`);
    assert.ok(
      intro.spokenText.includes('Apple MacBook Pro 16-inch'),
      `Expected word-boundary product in: ${intro.spokenText}`
    );
  });

  it('uses clean phonetic Hinglish without raw symbols or "chus " in Beat 2', () => {
    const beats = buildFilmyMonologue(makeSampleResult(), 'hinglish');
    assert.ok(!beats[1].spokenText.toLowerCase().includes('chus '));
    assert.ok(beats[1].spokenText.includes('5.5 percent'));
    assert.ok(!beats[1].spokenText.includes('%'));
  });

  it('sets accurate spokenPrefixWords on Beat 6 for all 4 verdicts in both languages', () => {
    const verdicts: VerdictTier[] = ['easy', 'stretch', 'risky', 'disaster'];
    for (const verdict of verdicts) {
      for (const lang of ['hinglish', 'english'] as const) {
        const beats = buildFilmyMonologue(makeSampleResult({ verdict }), lang);
        const finalBeat = beats[beats.length - 1];
        assert.equal(finalBeat.id, 'verdict');
        assert.ok(
          typeof finalBeat.spokenPrefixWords === 'number' && finalBeat.spokenPrefixWords >= 2,
          `Missing spokenPrefixWords for ${verdict}/${lang}`
        );
        const totalSpoken = finalBeat.spokenText.trim().split(/\s+/).length;
        assert.ok(
          totalSpoken > finalBeat.spokenPrefixWords,
          `Spoken text should contain body words after prefix for ${verdict}/${lang}`
        );
      }
    }
  });
});

describe('FluentNarratorEngine', () => {
  let mockSynth: MockSpeechSynthesis;
  const origWindow = (globalThis as Record<string, unknown>).window;
  const origUtterance = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;
  const origNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  beforeEach(() => {
    MockAudioContext.instances = [];
    mockSynth = new MockSpeechSynthesis();

    (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;
    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      speechSynthesis: mockSynth,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
    };
  });

  afterEach(() => {
    (globalThis as Record<string, unknown>).window = origWindow;
    (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = origUtterance;
    if (origNavigator) {
      Object.defineProperty(globalThis, 'navigator', origNavigator);
    }
  });

  it('unlocks AudioContext with silent buffer and primes speechSynthesis once per session', () => {
    const engine = new FluentNarratorEngine();
    engine.unlock();
    engine.unlock(); // second call should not re-prime speechSynthesis

    assert.equal(MockAudioContext.instances.length, 1);
    const ctx = MockAudioContext.instances[0];
    assert.equal(ctx.resumeCalls, 1);
    assert.equal(ctx.bufferStarts, 2); // silent buffer on each gesture unlock

    assert.equal(mockSynth.spoken.length, 1);
    assert.equal(mockSynth.spoken[0].volume, 0);
    assert.equal(mockSynth.spoken[0].rate, 10);
    assert.equal(mockSynth.spoken[0].text, ' ');
  });

  it('implements all 6 SfxType values with audible mid-range oscillators and awaits suspended resume', async () => {
    const engine = new FluentNarratorEngine();
    const sfxTypes: SfxType[] = ['boom', 'stamp', 'whoosh', 'cash', 'riser', 'siren'];

    // Initialize AudioContext cleanly, then put it into a deferred suspended state
    engine.unlock();
    const ctx = MockAudioContext.instances[0];
    ctx.autoResumeOnCall = false;
    ctx.state = 'suspended';
    const beforeCount = ctx.oscillators.length;

    engine.playSfx('whoosh');
    // Should NOT schedule while still suspended
    assert.equal(ctx.oscillators.length, beforeCount);
    ctx.flushResume();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(ctx.oscillators.length, beforeCount + 1);
    // Scheduled at post-resume currentTime
    assert.equal(ctx.oscillators[ctx.oscillators.length - 1].startedAt, ctx.currentTime);

    // Test every SfxType creates at least one oscillator with audible frequency >= 150Hz
    ctx.autoResumeOnCall = true;
    ctx.state = 'running';
    for (const type of sfxTypes) {
      const prev = ctx.oscillators.length;
      engine.playSfx(type);
      assert.ok(ctx.oscillators.length > prev, `Expected oscillator for SfxType "${type}"`);
      const firstFreq = ctx.oscillators[prev].frequencies[0]?.value ?? 0;
      assert.ok(firstFreq >= 150, `Expected audible mid-range frequency for "${type}", got ${firstFreq}`);
    }
  });

  it('never picks non-English voices over null and ranks en-IN + local fallback properly', () => {
    const engine = new FluentNarratorEngine();

    // Non-English only -> must return null (fixes -100 > -Infinity bug)
    const nonEnglish = [makeVoice('Kyoko', 'ja-JP', true), makeVoice('Ting-Ting', 'zh-CN', true)];
    assert.equal(engine.pickBestVoice(nonEnglish), null);
    assert.deepEqual(engine.getVoiceCandidates(nonEnglish), [null]);

    // Cloud en-IN + local en-US -> [cloud, local, null]
    const cloudIn = makeVoice('Microsoft Neerja Online (Natural)', 'en-IN', false);
    const localUs = makeVoice('Samantha', 'en-US', true);
    const candidates = engine.getVoiceCandidates([localUs, cloudIn]);
    assert.equal(candidates[0], cloudIn);
    assert.equal(candidates[1], localUs);
    assert.equal(candidates[2], null);
  });

  it('does not force lang="en-IN" when voices are empty and cleans up abort listener on normal completion', async () => {
    const engine = new FluentNarratorEngine({ voicesWaitMs: 20, cancelSettleMs: 10 });
    mockSynth.voices = [];
    mockSynth.onSpeak = (u) => {
      setTimeout(() => {
        u.onstart?.();
        u.onend?.();
        mockSynth.speaking = false;
      }, 5);
    };

    const controller = new AbortController();
    await engine.speakBeat('Hold everything!', [{ text: 'HOLD' }, { text: 'EVERYTHING!' }], 30, controller.signal);

    assert.equal(mockSynth.spoken.length, 1);
    assert.notEqual(mockSynth.spoken[0].lang, 'en-IN');

    // Aborting controller AFTER beat finished must NOT call synth.cancel()
    mockSynth.speaking = true;
    controller.abort();
    assert.equal(mockSynth.cancelCalls, 0);
  });

  it('resumes paused speechSynthesis and retries with local voice when remote voice fails to start', async () => {
    const cloudVoice = makeVoice('Google Indian English', 'en-IN', false);
    const localVoice = makeVoice('Rishi', 'en-IN', true);
    mockSynth.voices = [cloudVoice, localVoice];
    mockSynth.paused = true;

    const engine = new FluentNarratorEngine({ startWatchdogMs: 40, cancelSettleMs: 5 });
    let attempt = 0;
    mockSynth.onSpeak = (u) => {
      attempt++;
      if (attempt === 1) {
        // Remote voice hangs (never fires onstart) -> triggers watchdog retry
        return;
      }
      setTimeout(() => {
        u.onstart?.();
        u.onend?.();
        mockSynth.speaking = false;
      }, 5);
    };

    const controller = new AbortController();
    await engine.speakBeat('Test line', [{ text: 'Test' }, { text: 'line' }], 20, controller.signal);

    assert.ok(mockSynth.resumeCalls >= 1, 'Expected synth.resume() when paused');
    assert.equal(mockSynth.spoken.length, 2);
    assert.equal(mockSynth.spoken[0].voice, cloudVoice);
    assert.equal(mockSynth.spoken[1].voice, localVoice);
    assert.equal(engine.getAudioStatus(), 'speaking');
  });

  it('emits blocked status on not-allowed error and unavailable status when all attempts fail', async () => {
    const statuses: AudioStatus[] = [];
    const engine = new FluentNarratorEngine({ startWatchdogMs: 30, voicesWaitMs: 10, cancelSettleMs: 5 });
    engine.onStatusChange((s) => statuses.push(s));

    // 1. Blocked (not-allowed)
    mockSynth.onSpeak = (u) => {
      setTimeout(() => u.onerror?.({ error: 'not-allowed' }), 5);
    };
    const c1 = new AbortController();
    await engine.speakBeat('Hello', [{ text: 'Hello' }], 20, c1.signal);
    assert.equal(engine.getAudioStatus(), 'blocked');
    assert.ok(statuses.includes('blocked'));

    // Unlock resets blocked -> idle
    engine.unlock();
    assert.equal(engine.getAudioStatus(), 'idle');

    // 2. Unavailable (speechSynthesis missing)
    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
    };
    const c2 = new AbortController();
    await engine.speakBeat('Hello', [{ text: 'Hello' }], 20, c2.signal);
    assert.equal(engine.getAudioStatus(), 'unavailable');
  });

  it('applies spokenPrefixWords offset during onboundary so Beat 6 highlights stay synced', async () => {
    mockSynth.voices = [makeVoice('Rishi', 'en-IN', true)];
    const engine = new FluentNarratorEngine({ cancelSettleMs: 5 });
    const indices: number[] = [];

    const text = 'Go for it! You earned this now!';
    mockSynth.onSpeak = (u) => {
      setTimeout(() => {
        u.onstart?.();
        // Boundary inside prefix ("for" -> word index 1, prefix is 3) -> should map to 0
        u.onboundary?.({ name: 'word', charIndex: 3 });
        // Boundary at body word 2 ("earned" -> spoken word 4, body word 1 of 4)
        u.onboundary?.({ name: 'word', charIndex: text.indexOf('earned') });
        // Boundary at final word ("now!" -> spoken word 6, body word 3 of 4)
        u.onboundary?.({ name: 'word', charIndex: text.indexOf('now!') });
        u.onend?.();
        mockSynth.speaking = false;
      }, 5);
    };

    const controller = new AbortController();
    await engine.speakBeat(
      text,
      [{ text: 'YOU' }, { text: 'EARNED' }, { text: 'THIS' }, { text: 'NOW!' }],
      20,
      controller.signal,
      (idx) => indices.push(idx),
      3
    );

    // Prefix word stayed at 0, then progressed cleanly through body words
    assert.equal(indices[0], 0);
    assert.ok(indices.includes(1), `Expected body index 1 in ${JSON.stringify(indices)}`);
    assert.equal(indices[indices.length - 1], 3);
  });

  it('only calls synth.cancel() in stopSpeech() when speaking or pending', () => {
    const engine = new FluentNarratorEngine();
    mockSynth.speaking = false;
    mockSynth.pending = false;
    engine.stopSpeech();
    assert.equal(mockSynth.cancelCalls, 0);

    mockSynth.speaking = true;
    engine.stopSpeech();
    assert.equal(mockSynth.cancelCalls, 1);
  });

  it('re-primes speechSynthesis synchronously on unlock() after not-allowed even when unlocked earlier in the session', async () => {
    mockSynth.voices = [makeVoice('Rishi', 'en-IN', true)];
    const engine = new FluentNarratorEngine({ startWatchdogMs: 30, voicesWaitMs: 10, cancelSettleMs: 5 });

    // 1. Initial session unlock (e.g., Landing/Purchase click) dispatches first warm-up
    mockSynth.onSpeak = (u) => {
      if (u.text === ' ') {
        mockSynth.speaking = false;
        u.onend?.();
      }
    };
    engine.unlock();
    assert.equal(mockSynth.spoken.length, 1);
    assert.equal(mockSynth.spoken[0].text, ' ');

    // 2. Subsequent speakBeat fails with 'not-allowed' -> status becomes 'blocked'
    mockSynth.onSpeak = (u) => {
      setTimeout(() => {
        mockSynth.speaking = false;
        u.onerror?.({ error: 'not-allowed' });
      }, 5);
    };
    const c1 = new AbortController();
    await engine.speakBeat('Blocked line', [{ text: 'Blocked' }, { text: 'line' }], 20, c1.signal);
    assert.equal(engine.getAudioStatus(), 'blocked');
    assert.equal(mockSynth.spoken.length, 2);

    // 3. Recovery click calls unlock() -> MUST synchronously dispatch a second warm-up utterance and reset blocked -> idle
    mockSynth.onSpeak = (u) => {
      if (u.text === ' ') {
        mockSynth.speaking = false;
        u.onend?.();
        return;
      }
      setTimeout(() => {
        u.onstart?.();
        u.onend?.();
        mockSynth.speaking = false;
      }, 5);
    };
    engine.unlock();
    assert.equal(engine.getAudioStatus(), 'idle');
    assert.equal(mockSynth.spoken.length, 3, 'Expected second synchronous warm-up utterance on recovery unlock()');
    assert.equal(mockSynth.spoken[2].text, ' ');

    // 4. Subsequent speakBeat succeeds -> status becomes 'speaking'
    const c2 = new AbortController();
    await engine.speakBeat('Recovered line', [{ text: 'Recovered' }, { text: 'line' }], 20, c2.signal);
    assert.equal(engine.getAudioStatus(), 'speaking');
    assert.equal(mockSynth.spoken.length, 4);
    assert.equal(mockSynth.spoken[3].text, 'Recovered line');
  });
});
