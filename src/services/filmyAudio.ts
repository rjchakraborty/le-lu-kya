import type { PersonaId, RadioClipSpec, SfxType } from '../types';

interface ManifestClip {
  id: string;
  src: string;
}

/**
 * Bumblebee-Style Radio-Stitching Web Audio Engine.
 * Preloads studio neural .mp3 clips (or user drop-in Bollywood/meme .mp3s via /audio/clips.json),
 * applies authentic per-persona radio/cinema EQ filters, stitches clips with FM radio-tuning
 * static bursts, and exposes live analyser levels for the on-screen waveform.
 */
class BumblebeeAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private muted = false;
  private manifestMap = new Map<string, string>();
  private manifestPromise: Promise<void> | null = null;
  private bufferCache = new Map<string, AudioBuffer>();

  public unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.72;
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSpeech();
      this.stopDrone();
    }
  }

  public getWaveformBars(count = 14): number[] {
    if (!this.analyser || this.muted) {
      return Array.from({ length: count }, () => 0.14);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.min(data.length - 1, Math.floor((i / count) * (data.length * 0.75)));
      const normalized = Math.max(0.14, Math.min(1, data[idx] / 210));
      out.push(normalized);
    }
    return out;
  }

  private resolveAssetUrl(path: string): string {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const cleanPath = path.replace(/^\/+/, '');
    return `${normalizedBase}${cleanPath}`;
  }

  private async ensureManifest(): Promise<void> {
    if (this.manifestPromise) return this.manifestPromise;
    this.manifestPromise = fetch(this.resolveAssetUrl('audio/clips.json'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list: ManifestClip[] = Array.isArray(data?.clips) ? data.clips : [];
        for (const item of list) {
          if (item.id && item.src) {
            this.manifestMap.set(item.id, item.src);
          }
        }
      })
      .catch(() => {});
    return this.manifestPromise;
  }

  private async loadBuffer(clipId: string): Promise<AudioBuffer | null> {
    if (this.bufferCache.has(clipId)) {
      return this.bufferCache.get(clipId) ?? null;
    }
    this.unlock();
    if (!this.ctx) return null;
    await this.ensureManifest();

    const rawSrc = this.manifestMap.get(clipId) || `audio/clips/${clipId}.mp3`;
    const src = this.resolveAssetUrl(rawSrc);
    try {
      const res = await fetch(src);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const decoded = await this.ctx.decodeAudioData(arr);
      this.bufferCache.set(clipId, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  public preloadClips(clipIds: string[]) {
    this.unlock();
    clipIds.forEach((id) => {
      void this.loadBuffer(id);
    });
  }

  public startDrone(intense: boolean) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    this.stopDrone();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(intense ? 55 : 65.4, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(intense ? 175 : 130, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(intense ? 0.042 : 0.028, now + 1.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      this.droneOsc = osc;
      this.droneGain = gain;
    } catch {
      // Ignore
    }
  }

  public stopDrone() {
    if (!this.ctx || !this.droneOsc || !this.droneGain) return;
    try {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
      this.droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      const oscToStop = this.droneOsc;
      window.setTimeout(() => {
        try {
          oscToStop.stop();
          oscToStop.disconnect();
        } catch {
          // already stopped
        }
      }, 340);
    } catch {
      // Ignore
    }
    this.droneOsc = null;
    this.droneGain = null;
  }

  /**
   * Plays an authentic Bumblebee FM radio-tuning static flick + dial click!
   */
  public playRadioStatic(durationSec = 0.14): Promise<void> {
    return new Promise((resolve) => {
      if (this.muted) {
        window.setTimeout(resolve, 60);
        return;
      }
      this.unlock();
      if (!this.ctx || !this.analyser) {
        resolve();
        return;
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;
      try {
        const len = Math.floor(ctx.sampleRate * durationSec);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.7;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buf;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1100, now);
        bp.frequency.exponentialRampToValueAtTime(3400, now + durationSec * 0.6);
        bp.frequency.exponentialRampToValueAtTime(1500, now + durationSec);
        bp.Q.value = 1.8;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

        // Subtle FM tuner chirp
        const chirp = ctx.createOscillator();
        const chirpGain = ctx.createGain();
        chirp.type = 'sine';
        chirp.frequency.setValueAtTime(1850, now);
        chirp.frequency.exponentialRampToValueAtTime(640, now + durationSec * 0.8);
        chirpGain.gain.setValueAtTime(0.035, now);
        chirpGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

        noise.connect(bp);
        bp.connect(gain);
        gain.connect(this.analyser);

        chirp.connect(chirpGain);
        chirpGain.connect(this.analyser);

        noise.start(now);
        chirp.start(now);
        chirp.stop(now + durationSec);
      } catch {
        // Ignore
      }

      window.setTimeout(resolve, Math.round(durationSec * 1000));
    });
  }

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
        osc.frequency.setValueAtTime(type === 'stamp' ? 145 : 112, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
        gain.gain.setValueAtTime(type === 'stamp' ? 0.3 : 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);
      } else if (type === 'cash') {
        [880, 1320].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.085;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.13, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.34);
        });
      } else if (type === 'siren') {
        [220, 207.65].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          osc.type = 'sawtooth';
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(720, now);
          const t = now + idx * 0.2;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.1, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      } else if (type === 'riser' || type === 'whoosh') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.45);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.38);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);
      }
    } catch {
      // Ignore
    }
  }

  private createPersonaChain(persona: PersonaId): { input: AudioNode; output: AudioNode } {
    const ctx = this.ctx!;
    const outGain = ctx.createGain();
    outGain.gain.value = 1.05;

    if (persona === 'papa-mode') {
      // Authentic phone-call / intercom EQ
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 340;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3100;
      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 1500;
      mid.gain.value = 4.5;
      hp.connect(lp);
      lp.connect(mid);
      mid.connect(outGain);
      outGain.gain.value = 1.25;
      return { input: hp, output: outGain };
    }

    if (persona === 'breaking-news') {
      // Crisp TV/FM broadcast presence
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 160;
      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = 2800;
      presence.gain.value = 3.5;
      hp.connect(presence);
      presence.connect(outGain);
      return { input: hp, output: outGain };
    }

    if (persona === 'bollywood-drama') {
      // Warm cinema bass boost
      const warm = ctx.createBiquadFilter();
      warm.type = 'lowshelf';
      warm.frequency.value = 220;
      warm.gain.value = 4.0;
      warm.connect(outGain);
      return { input: warm, output: outGain };
    }

    if (persona === 'cricket-box') {
      // Bright stadium broadcast air
      const air = ctx.createBiquadFilter();
      air.type = 'highshelf';
      air.frequency.value = 3200;
      air.gain.value = 3.5;
      air.connect(outGain);
      return { input: air, output: outGain };
    }

    // radio-rj & finance-shark: clean warm studio mic
    const studio = ctx.createBiquadFilter();
    studio.type = 'lowshelf';
    studio.frequency.value = 180;
    studio.gain.value = 2.0;
    studio.connect(outGain);
    return { input: studio, output: outGain };
  }

  public stopSpeech() {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Ignore
      }
      this.activeSource = null;
    }
  }

  private playSingleBuffer(
    buffer: AudioBuffer,
    persona: PersonaId,
    signal: AbortSignal
  ): Promise<void> {
    return new Promise((resolve) => {
      if (signal.aborted || this.muted || !this.ctx || !this.analyser) {
        resolve();
        return;
      }

      this.stopSpeech();
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const chain = this.createPersonaChain(persona);
      source.connect(chain.input);
      chain.output.connect(this.analyser);

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (this.activeSource === source) {
          this.activeSource = null;
        }
        resolve();
      };

      const onAbort = () => {
        try {
          source.stop();
        } catch {
          // Ignore
        }
        finish();
      };

      signal.addEventListener('abort', onAbort, { once: true });
      source.onended = finish;

      this.activeSource = source;
      try {
        source.start(0);
      } catch {
        finish();
      }
    });
  }

  /**
   * Plays a Bumblebee-stitched sequence of radio/movie persona clips for a beat,
   * inserting crisp FM static flicks between stations and notifying the UI on every switch.
   */
  public async playClipSequence(params: {
    clips: RadioClipSpec[];
    minDurationMs: number;
    signal: AbortSignal;
    onStationChange?: (clip: RadioClipSpec, isSwitch: boolean) => void;
  }): Promise<void> {
    const { clips, minDurationMs, signal, onStationChange } = params;
    const startedAt = Date.now();

    for (let i = 0; i < clips.length; i++) {
      if (signal.aborted) return;
      const clip = clips[i];
      onStationChange?.(clip, i > 0);

      // Play crisp Bumblebee FM radio static flick on every tune-in
      await this.playRadioStatic(i === 0 ? 0.11 : 0.14);
      if (signal.aborted) return;

      if (!this.muted) {
        const buffer = await this.loadBuffer(clip.id);
        if (signal.aborted) return;
        if (buffer) {
          await this.playSingleBuffer(buffer, clip.persona, signal);
        }
      }
    }

    if (signal.aborted) return;
    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(220, minDurationMs - elapsed);
    await new Promise<void>((resolve) => {
      const t = window.setTimeout(resolve, remaining);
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

export const filmyAudio = new BumblebeeAudioEngine();
