import type { SfxType } from '../types';

/**
 * Fluent Real-Time Speech & Subtle Cinema SFX Engine.
 * - Zero radio static, zero harsh EQ, zero pitch distortion.
 * - Automatically ranks and selects the smoothest Natural/Neural/Google/Enhanced Indian voice
 *   available in the user's browser so every subtitle line is spoken cleanly in real time.
 * - Fires onWordProgress callbacks so the on-screen kinetic words stay in sync with the voice.
 */
class FluentNarratorEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesReadyPromise: Promise<SpeechSynthesisVoice[]> | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.onvoiceschanged = () => this.refreshVoices();
    }
  }

  private refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      this.voices = list;
    }
    return this.voices;
  }

  private waitForVoices(): Promise<SpeechSynthesisVoice[]> {
    const existing = this.refreshVoices();
    if (existing.length > 0) return Promise.resolve(existing);
    if (this.voicesReadyPromise) return this.voicesReadyPromise;

    this.voicesReadyPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve([]);
        return;
      }
      const timeout = window.setTimeout(() => resolve(this.refreshVoices()), 450);
      const handler = () => {
        window.clearTimeout(timeout);
        resolve(this.refreshVoices());
      };
      window.speechSynthesis.addEventListener('voiceschanged', handler, { once: true });
    });
    return this.voicesReadyPromise;
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSpeech();
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Scores available browser voices to prefer natural/neural cloud voices
   * (Microsoft Online Natural, Google Voices, Apple Enhanced/Rishi/Veena)
   * over robotic legacy OS voices.
   */
  private pickBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    if (!voices.length) return null;

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const name = v.name.toLowerCase();
      const lang = v.lang.toLowerCase();
      let score = 0;

      // Strongly prefer Indian English for fluent Hinglish & English pronunciation
      if (lang === 'en-in' || lang === 'en_in') score += 60;
      else if (lang.startsWith('en-gb') || lang.startsWith('en-us')) score += 35;
      else if (lang.startsWith('en')) score += 20;
      else return -100;

      // Prefer neural / natural / cloud voices
      if (name.includes('natural') || name.includes('online')) score += 50;
      if (name.includes('neural') || name.includes('wavenet')) score += 45;
      if (name.includes('google')) score += 38;
      if (name.includes('enhanced') || name.includes('premium')) score += 35;
      if (name.includes('neerja') || name.includes('prabhat') || name.includes('rishi') || name.includes('veena')) {
        score += 30;
      }

      // Penalize known robotic legacy voices
      if (name.includes('espeak') || name.includes('festival') || name.includes('compact')) {
        score -= 50;
      }

      return score;
    };

    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -Infinity;
    for (const v of voices) {
      const s = scoreVoice(v);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    }
    return best;
  }

  /**
   * Soft, clean cinema transition accent (no static, no sawtooth drone).
   */
  public playSfx(type: SfxType) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const ctx = this.ctx;

    try {
      if (type === 'boom' || type === 'stamp') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(type === 'stamp' ? 120 : 92, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
        gain.gain.setValueAtTime(type === 'stamp' ? 0.16 : 0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.42);
      } else if (type === 'cash') {
        [880, 1320].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.08;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.08, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      }
    } catch {
      // Ignore audio errors
    }
  }

  /**
   * Speaks the exact beat text in real time with natural pitch (1.0) and smooth pacing,
   * avoiding Chrome's cancel-then-speak jitter bug and syncing word progress.
   */
  public async speakBeat(params: {
    text: string;
    wordCount: number;
    minDurationMs: number;
    signal: AbortSignal;
    onWordIndex?: (wordIndex: number) => void;
  }): Promise<void> {
    const { text, wordCount, minDurationMs, signal, onWordIndex } = params;
    if (signal.aborted) return;

    const canSpeak =
      !this.muted &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      text.trim().length > 0;

    if (!canSpeak) {
      // Smooth reading timer when muted
      const stepMs = Math.max(140, Math.floor((minDurationMs - 400) / Math.max(1, wordCount)));
      for (let i = 0; i < wordCount; i++) {
        if (signal.aborted) return;
        onWordIndex?.(i);
        await this.delay(stepMs, signal);
      }
      await this.delay(450, signal);
      return;
    }

    const voices = await this.waitForVoices();
    if (signal.aborted) return;

    // Brief 70ms settle prevents Chrome/Safari from clipping the first syllable
    await this.delay(70, signal);
    if (signal.aborted) return;

    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve();
        return;
      }

      let finished = false;
      let fallbackTimer: number | null = null;
      let wordFallbackInterval: number | null = null;
      let boundaryFired = false;

      const cleanup = () => {
        if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
        if (wordFallbackInterval !== null) window.clearInterval(wordFallbackInterval);
      };

      const done = () => {
        if (finished) return;
        finished = true;
        cleanup();
        onWordIndex?.(wordCount - 1);
        resolve();
      };

      const onAbort = () => {
        this.stopSpeech();
        done();
      };
      signal.addEventListener('abort', onAbort, { once: true });

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = this.pickBestVoice(voices);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-IN';
      }

      // Keep natural 1.0 pitch & smooth 1.0 rate — altering pitch causes metallic robotic artifacts
      utterance.pitch = 1.0;
      utterance.rate = 1.0;
      utterance.volume = 1.0;

      // Track spoken word progress cleanly
      let simulatedIdx = 0;
      onWordIndex?.(0);
      const approxWordMs = Math.max(210, Math.floor(minDurationMs / Math.max(1, wordCount)));
      wordFallbackInterval = window.setInterval(() => {
        if (boundaryFired || finished) return;
        simulatedIdx = Math.min(wordCount - 1, simulatedIdx + 1);
        onWordIndex?.(simulatedIdx);
      }, approxWordMs);

      utterance.onboundary = (event) => {
        if (event.name === 'word' || typeof event.charIndex === 'number') {
          boundaryFired = true;
          const prefix = text.slice(0, event.charIndex).trim();
          const spokenIdx = prefix ? prefix.split(/\s+/).length : 0;
          const mappedIdx = Math.min(
            wordCount - 1,
            Math.round((spokenIdx / Math.max(1, text.split(/\s+/).length)) * wordCount)
          );
          onWordIndex?.(mappedIdx);
        }
      };

      const startedAt = Date.now();
      const maxCeilingMs = Math.max(minDurationMs + 5000, 7500);
      fallbackTimer = window.setTimeout(done, maxCeilingMs);

      const finishSmoothly = () => {
        cleanup();
        const elapsed = Date.now() - startedAt;
        const pad = Math.max(280, minDurationMs - elapsed);
        fallbackTimer = window.setTimeout(done, pad);
      };

      utterance.onend = finishSmoothly;
      utterance.onerror = finishSmoothly;

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        finishSmoothly();
      }
    });
  }

  private delay(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve();
        return;
      }
      const t = window.setTimeout(resolve, ms);
      signal.addEventListener(
        'abort',
        () => {
          window.clearTimeout(t);
          resolve();
        },
        { once: true }
      );
    });
  }
}

export const filmyAudio = new FluentNarratorEngine();
