import type { AudioStatus, KineticWord, SfxType } from '../types';

export type { AudioStatus };

export interface NarratorEngineOptions {
  startWatchdogMs?: number;
  voicesWaitMs?: number;
  cancelSettleMs?: number;
}

const RECOVERABLE_SPEECH_ERRORS = new Set([
  'network',
  'synthesis-failed',
  'voice-unavailable',
  'language-unavailable',
  'audio-busy',
]);

/**
 * Fluent Real-Time Speech & Subtle Cinema SFX Engine.
 * - Zero radio static, zero harsh EQ, zero pitch distortion, zero preloaded clips.
 * - Gesture-synchronous unlock for both Web Audio API and window.speechSynthesis.
 * - Cross-browser reliability: strong utterance ref (Chrome GC fix), paused resume + 10s keep-alive,
 *   cancel-then-speak settle window, safe voice ranking, onstart watchdog + local/default retry,
 *   and explicit AudioStatus reporting for blocked/unavailable recovery UX.
 */
export class FluentNarratorEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private audioStatus: AudioStatus = 'idle';
  private statusListeners = new Set<(status: AudioStatus) => void>();
  private voices: SpeechSynthesisVoice[] = [];
  private voicesReadyPromise: Promise<SpeechSynthesisVoice[]> | null = null;
  private speechUnlocked = false;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private warmupUtterance: SpeechSynthesisUtterance | null = null;
  private lastCancelAt = 0;

  private readonly startWatchdogMs: number;
  private readonly voicesWaitMs: number;
  private readonly cancelSettleMs: number;

  private readonly handleVoicesChanged = () => {
    this.refreshVoices();
  };

  constructor(options: NarratorEngineOptions = {}) {
    this.startWatchdogMs = options.startWatchdogMs ?? 1200;
    this.voicesWaitMs = options.voicesWaitMs ?? 900;
    this.cancelSettleMs = options.cancelSettleMs ?? 120;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      this.refreshVoices();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', this.handleVoicesChanged);
      }
    }
  }

  private setAudioStatus(next: AudioStatus) {
    if (this.audioStatus === next) return;
    this.audioStatus = next;
    for (const listener of this.statusListeners) {
      try {
        listener(next);
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  public getAudioStatus(): AudioStatus {
    return this.audioStatus;
  }

  public onStatusChange(listener: (status: AudioStatus) => void): () => void {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSpeech();
      this.setAudioStatus('muted');
    } else if (this.audioStatus === 'muted') {
      this.setAudioStatus('idle');
    }
  }

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    const w = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    return w.AudioContext || w.webkitAudioContext || null;
  }

  private ensureAudioContext(): AudioContext | null {
    const AudioCtx = this.getAudioContextConstructor();
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
      return [];
    }
    try {
      const list = window.speechSynthesis.getVoices();
      if (Array.isArray(list) && list.length > 0) {
        this.voices = list;
      }
    } catch {
      // Ignore browser errors
    }
    return this.voices;
  }

  private waitForVoices(): Promise<SpeechSynthesisVoice[]> {
    const existing = this.refreshVoices();
    if (existing.length > 0) return Promise.resolve(existing);
    if (this.voicesReadyPromise) return this.voicesReadyPromise;

    const promise = new Promise<SpeechSynthesisVoice[]>((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
        resolve([]);
        return;
      }
      const synth = window.speechSynthesis;
      let settled = false;

      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', handler);
        }
        const list = this.refreshVoices();
        if (list.length === 0) {
          this.voicesReadyPromise = null;
        }
        resolve(list);
      };

      const handler = () => finish();
      const timeout = window.setTimeout(finish, this.voicesWaitMs);

      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', handler, { once: true });
      }
    });

    this.voicesReadyPromise = promise;
    return promise;
  }

  /**
   * Synchronously unlocks Web Audio API (including iOS/Safari 1-sample silent buffer)
   * and primes window.speechSynthesis once per session inside a user click gesture.
   */
  public unlock() {
    if (typeof window === 'undefined') return;

    const ctx = this.ensureAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      // Silent 1-sample buffer unlocks iOS/Safari Web Audio synchronously within user gesture
      try {
        if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
          const buffer = ctx.createBuffer(1, 1, 22050);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start(0);
        }
      } catch {
        // Ignore unlock buffer errors
      }
    }

    if ('speechSynthesis' in window && window.speechSynthesis) {
      this.refreshVoices();
      const wasBlocked = this.audioStatus === 'blocked';
      if (wasBlocked) {
        this.speechUnlocked = false;
        this.setAudioStatus('idle');
      }
      if (!this.speechUnlocked || wasBlocked) {
        const synth = window.speechSynthesis;
        try {
          if (synth.paused && typeof synth.resume === 'function') {
            synth.resume();
          }
          if (!synth.speaking && !synth.pending && typeof SpeechSynthesisUtterance !== 'undefined') {
            const warmup = new SpeechSynthesisUtterance(' ');
            warmup.volume = 0;
            warmup.rate = 10;
            this.warmupUtterance = warmup;
            const clearWarmup = () => {
              if (this.warmupUtterance === warmup) {
                this.warmupUtterance = null;
              }
            };
            warmup.onend = clearWarmup;
            warmup.onerror = (event) => {
              clearWarmup();
              const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error ?? '';
              if (errCode === 'not-allowed') {
                this.speechUnlocked = false;
              }
            };
            synth.speak(warmup);
            this.speechUnlocked = true;
          }
        } catch {
          // Ignore warm-up errors
        }
      }
    }
  }

  public stopSpeech() {
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        try {
          synth.cancel();
          this.lastCancelAt = Date.now();
        } catch {
          // Ignore
        }
      }
    }
  }

  /**
   * Scores English browser voices to prefer natural Indian/English voices.
   * Non-English voices return -Infinity so they are never mistakenly selected.
   */
  private scoreEnglishVoice(v: SpeechSynthesisVoice): number {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    let score = 0;

    if (lang === 'en-in') score += 60;
    else if (lang.startsWith('en-gb') || lang.startsWith('en-us')) score += 35;
    else if (lang.startsWith('en')) score += 20;
    else return -Infinity;

    if (name.includes('natural') || name.includes('online')) score += 50;
    if (name.includes('neural') || name.includes('wavenet')) score += 45;
    if (name.includes('google')) score += 38;
    if (name.includes('enhanced') || name.includes('premium')) score += 35;
    if (
      name.includes('neerja') ||
      name.includes('prabhat') ||
      name.includes('rishi') ||
      name.includes('veena')
    ) {
      score += 30;
    }

    if (name.includes('espeak') || name.includes('festival') || name.includes('compact')) {
      score -= 50;
    }

    return score;
  }

  /**
   * Builds a ranked, deduplicated candidate list:
   * 1. Best English voice (preferring en-IN / Natural / Enhanced)
   * 2. Best local (localService === true) English voice (for remote-voice fallback)
   * 3. null (browser default voice, without forcing lang='en-IN')
   */
  public getVoiceCandidates(voices: SpeechSynthesisVoice[]): Array<SpeechSynthesisVoice | null> {
    if (!voices.length) return [null];

    let bestOverall: SpeechSynthesisVoice | null = null;
    let bestOverallScore = -Infinity;
    let bestLocal: SpeechSynthesisVoice | null = null;
    let bestLocalScore = -Infinity;

    for (const v of voices) {
      const s = this.scoreEnglishVoice(v);
      if (s === -Infinity) continue;

      if (s > bestOverallScore) {
        bestOverallScore = s;
        bestOverall = v;
      }
      if (v.localService && s > bestLocalScore) {
        bestLocalScore = s;
        bestLocal = v;
      }
    }

    const candidates: Array<SpeechSynthesisVoice | null> = [];
    if (bestOverall) candidates.push(bestOverall);
    if (bestLocal && bestLocal !== bestOverall) candidates.push(bestLocal);
    candidates.push(null);
    return candidates;
  }

  public pickBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    return this.getVoiceCandidates(voices)[0] ?? null;
  }

  private scheduleWithContext(fn: (ctx: AudioContext, now: number) => void) {
    if (this.muted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const run = () => {
      if (this.muted || !this.ctx) return;
      try {
        fn(this.ctx, this.ctx.currentTime);
      } catch {
        // Ignore audio scheduling errors
      }
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(run).catch(() => {});
    } else {
      run();
    }
  }

  /**
   * Clean, audible cinema transition SFX for all 6 SfxType values.
   * Uses warm mid-range harmonics audible on laptop/phone speakers with zero radio static/noise.
   */
  public playSfx(type: SfxType) {
    if (this.muted) return;

    this.scheduleWithContext((ctx, now) => {
      if (type === 'boom') {
        // Layered warm low-mid impact + harmonic thud
        const bodyOsc = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        bodyOsc.type = 'sine';
        bodyOsc.frequency.setValueAtTime(150, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(48, now + 0.36);
        bodyGain.gain.setValueAtTime(0.26, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.42);

        const punchOsc = ctx.createOscillator();
        const punchGain = ctx.createGain();
        punchOsc.type = 'triangle';
        punchOsc.frequency.setValueAtTime(240, now);
        punchOsc.frequency.exponentialRampToValueAtTime(85, now + 0.18);
        punchGain.gain.setValueAtTime(0.14, now);
        punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        punchOsc.connect(punchGain);
        punchGain.connect(ctx.destination);
        punchOsc.start(now);
        punchOsc.stop(now + 0.22);
      } else if (type === 'stamp') {
        // Crisp gavel/stamp thud + mid-range transient
        const thudOsc = ctx.createOscillator();
        const thudGain = ctx.createGain();
        thudOsc.type = 'sine';
        thudOsc.frequency.setValueAtTime(210, now);
        thudOsc.frequency.exponentialRampToValueAtTime(65, now + 0.3);
        thudGain.gain.setValueAtTime(0.26, now);
        thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        thudOsc.connect(thudGain);
        thudGain.connect(ctx.destination);
        thudOsc.start(now);
        thudOsc.stop(now + 0.36);

        const snapOsc = ctx.createOscillator();
        const snapGain = ctx.createGain();
        snapOsc.type = 'triangle';
        snapOsc.frequency.setValueAtTime(520, now);
        snapOsc.frequency.exponentialRampToValueAtTime(180, now + 0.12);
        snapGain.gain.setValueAtTime(0.14, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        snapOsc.connect(snapGain);
        snapGain.connect(ctx.destination);
        snapOsc.start(now);
        snapOsc.stop(now + 0.16);
      } else if (type === 'whoosh') {
        // Smooth, musical tonal glide (zero static/white noise)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.28);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
      } else if (type === 'cash') {
        // Bright two-note harmonic chime
        [880, 1318.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.075;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      } else if (type === 'riser') {
        // Clean upward harmonic swell
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.34);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.22);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (type === 'siren') {
        // Clean two-tone cinematic alert interval
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(587.3, now + 0.16);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.34);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    });
  }

  private playSubtleCue() {
    if (this.muted) return;
    this.scheduleWithContext((ctx, now) => {
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.07;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    });
  }

  private async runVisualPacing(
    wordCount: number,
    minDurationMs: number,
    signal: AbortSignal,
    onWordIndex?: (index: number) => void
  ): Promise<void> {
    const safeWords = Math.max(1, wordCount);
    const stepMs = Math.max(120, Math.floor((minDurationMs - 350) / safeWords));
    for (let i = 0; i < safeWords; i++) {
      if (signal.aborted) return;
      onWordIndex?.(i);
      await this.delay(stepMs, signal);
    }
    if (!signal.aborted) {
      onWordIndex?.(safeWords - 1);
      await this.delay(350, signal);
    }
  }

  private async waitForCancelSettle(signal: AbortSignal): Promise<void> {
    const sinceCancel = Date.now() - this.lastCancelAt;
    if (sinceCancel < this.cancelSettleMs) {
      await this.delay(this.cancelSettleMs - sinceCancel, signal);
    }
  }

  private trySpeakUtterance(params: {
    text: string;
    wordCount: number;
    minDurationMs: number;
    signal: AbortSignal;
    voice: SpeechSynthesisVoice | null;
    spokenPrefixWords: number;
    onWordIndex?: (index: number) => void;
  }): Promise<'completed' | 'aborted' | 'blocked' | 'retry' | 'failed'> {
    const { text, wordCount, minDurationMs, signal, voice, spokenPrefixWords, onWordIndex } = params;

    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve('aborted');
        return;
      }

      const synth = window.speechSynthesis;
      let settled = false;
      let started = false;
      let boundaryFired = false;
      let startWatchdogTimer: number | null = null;
      let fallbackTimer: number | null = null;
      let wordFallbackInterval: number | null = null;
      let keepAliveInterval: number | null = null;

      const utterance = new SpeechSynthesisUtterance(text);
      this.activeUtterance = utterance;

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else if (
        typeof navigator !== 'undefined' &&
        typeof navigator.language === 'string' &&
        navigator.language.toLowerCase().startsWith('en')
      ) {
        utterance.lang = navigator.language;
      }
      // Note: When voice is null, never force lang='en-IN' to avoid language-unavailable failures.

      utterance.pitch = 1.0;
      utterance.rate = 1.0;
      utterance.volume = 1.0;

      const cleanup = () => {
        if (startWatchdogTimer !== null) {
          window.clearTimeout(startWatchdogTimer);
          startWatchdogTimer = null;
        }
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        if (wordFallbackInterval !== null) {
          window.clearInterval(wordFallbackInterval);
          wordFallbackInterval = null;
        }
        if (keepAliveInterval !== null) {
          window.clearInterval(keepAliveInterval);
          keepAliveInterval = null;
        }
        signal.removeEventListener('abort', onAbort);
        if (this.activeUtterance === utterance) {
          this.activeUtterance = null;
        }
      };

      const finish = (outcome: 'completed' | 'aborted' | 'blocked' | 'retry' | 'failed') => {
        if (settled) return;
        settled = true;
        cleanup();
        if (outcome === 'completed') {
          onWordIndex?.(wordCount - 1);
        }
        resolve(outcome);
      };

      const onAbort = () => {
        this.stopSpeech();
        finish('aborted');
      };
      signal.addEventListener('abort', onAbort, { once: true });

      const totalSpokenWords = Math.max(1, text.trim().split(/\s+/).length);
      const effectiveBodyWords = Math.max(1, totalSpokenWords - spokenPrefixWords);
      let simulatedIdx = 0;

      const startWordFallback = () => {
        if (wordFallbackInterval !== null || settled) return;
        onWordIndex?.(0);
        const approxWordMs = Math.max(190, Math.floor(minDurationMs / Math.max(1, wordCount)));
        wordFallbackInterval = window.setInterval(() => {
          if (boundaryFired || settled) return;
          simulatedIdx = Math.min(wordCount - 1, simulatedIdx + 1);
          onWordIndex?.(simulatedIdx);
        }, approxWordMs);
      };

      utterance.onstart = () => {
        if (settled) return;
        started = true;
        if (startWatchdogTimer !== null) {
          window.clearTimeout(startWatchdogTimer);
          startWatchdogTimer = null;
        }
        this.setAudioStatus('speaking');
        startWordFallback();

        // Chrome 10s keep-alive prevents silent mid-utterance pauses
        if (keepAliveInterval === null) {
          keepAliveInterval = window.setInterval(() => {
            if (settled) return;
            try {
              if (synth.speaking && !synth.paused && typeof synth.resume === 'function') {
                synth.resume();
              }
            } catch {
              // Ignore
            }
          }, 10000);
        }
      };

      utterance.onboundary = (event) => {
        if (settled) return;
        if (event.name === 'word' || typeof event.charIndex === 'number') {
          boundaryFired = true;
          const prefix = text.slice(0, event.charIndex).trim();
          const spokenIdx = prefix ? prefix.split(/\s+/).length : 0;
          const bodySpokenIdx = Math.max(0, spokenIdx - spokenPrefixWords);
          const mappedIdx = Math.min(
            wordCount - 1,
            Math.floor((bodySpokenIdx / effectiveBodyWords) * wordCount)
          );
          onWordIndex?.(mappedIdx);
        }
      };

      const startedAt = Date.now();
      const maxCeilingMs = Math.max(minDurationMs + 8000, wordCount * 750 + 4000);
      fallbackTimer = window.setTimeout(() => finish('completed'), maxCeilingMs);

      startWatchdogTimer = window.setTimeout(() => {
        if (!started && !settled) {
          this.stopSpeech();
          finish('retry');
        }
      }, this.startWatchdogMs);

      utterance.onend = () => {
        if (settled) return;
        if (startWatchdogTimer !== null) {
          window.clearTimeout(startWatchdogTimer);
          startWatchdogTimer = null;
        }
        if (wordFallbackInterval !== null) {
          window.clearInterval(wordFallbackInterval);
          wordFallbackInterval = null;
        }
        if (keepAliveInterval !== null) {
          window.clearInterval(keepAliveInterval);
          keepAliveInterval = null;
        }
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        onWordIndex?.(wordCount - 1);
        const elapsed = Date.now() - startedAt;
        const pad = Math.max(240, minDurationMs - elapsed);
        fallbackTimer = window.setTimeout(() => finish('completed'), pad);
      };

      utterance.onerror = (event) => {
        if (settled) return;
        const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error ?? '';

        if (errCode === 'not-allowed') {
          this.speechUnlocked = false;
          this.setAudioStatus('blocked');
          finish('blocked');
          return;
        }

        if (errCode === 'canceled' || errCode === 'interrupted') {
          if (signal.aborted) {
            finish('aborted');
          } else if (!started) {
            finish('retry');
          } else {
            finish('completed');
          }
          return;
        }

        if (RECOVERABLE_SPEECH_ERRORS.has(errCode)) {
          finish('retry');
          return;
        }

        finish('failed');
      };

      try {
        if (synth.paused && typeof synth.resume === 'function') {
          synth.resume();
        }
        synth.speak(utterance);
      } catch {
        finish('failed');
      }
    });
  }

  /**
   * Speaks the exact beat text in real time with natural pitch (1.0), smooth pacing,
   * automatic local/default voice fallback, and accurate word-sync callbacks.
   */
  public async speakBeat(
    text: string,
    words: KineticWord[],
    minDurationMs: number,
    signal: AbortSignal,
    onWordIndex?: (index: number) => void,
    spokenPrefixWords = 0
  ): Promise<void> {
    const wordCount = Math.max(1, words.length);
    if (signal.aborted) return;

    if (this.muted) {
      this.setAudioStatus('muted');
      await this.runVisualPacing(wordCount, minDurationMs, signal, onWordIndex);
      return;
    }

    const hasSpeechApi =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      Boolean(window.speechSynthesis) &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (!hasSpeechApi) {
      this.setAudioStatus('unavailable');
      this.playSubtleCue();
      await this.runVisualPacing(wordCount, minDurationMs, signal, onWordIndex);
      return;
    }

    if (text.trim().length === 0) {
      await this.runVisualPacing(wordCount, minDurationMs, signal, onWordIndex);
      return;
    }

    const voices = await this.waitForVoices();
    if (signal.aborted) return;

    const candidates = this.getVoiceCandidates(voices);
    // Attempt primary candidate, and at most one fallback (local voice or browser default null)
    const attempts: Array<SpeechSynthesisVoice | null> = [candidates[0] ?? null];
    if (candidates.length > 1) {
      attempts.push(candidates[1]);
    }

    for (let i = 0; i < attempts.length; i++) {
      if (signal.aborted) return;
      await this.waitForCancelSettle(signal);
      if (signal.aborted) return;

      const outcome = await this.trySpeakUtterance({
        text,
        wordCount,
        minDurationMs,
        signal,
        voice: attempts[i],
        spokenPrefixWords,
        onWordIndex,
      });

      if (outcome === 'completed' || outcome === 'aborted') {
        return;
      }

      if (outcome === 'blocked') {
        // Keep subtitle readable while showing "Tap to Enable Voice" recovery UI
        await this.runVisualPacing(wordCount, minDurationMs, signal, onWordIndex);
        return;
      }

      if (outcome === 'retry' && i < attempts.length - 1) {
        this.stopSpeech();
        continue;
      }

      break;
    }

    // All speech attempts failed or timed out without starting
    if (!signal.aborted) {
      this.setAudioStatus('unavailable');
      this.playSubtleCue();
      await this.runVisualPacing(wordCount, minDurationMs, signal, onWordIndex);
    }
  }

  private delay(ms: number, signal: AbortSignal): Promise<void> {
    if (ms <= 0 || signal.aborted) return Promise.resolve();
    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve();
        return;
      }
      const onAbort = () => {
        window.clearTimeout(t);
        resolve();
      };
      const t = window.setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }
}

export const filmyAudio = new FluentNarratorEngine();
