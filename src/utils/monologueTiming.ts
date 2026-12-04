export const MONOLOGUE_SPEED_STORAGE_KEY = 'le-lu-kya:monologue-speed:v1';
export const MIN_MONOLOGUE_SPEED = 0.5;
export const MAX_MONOLOGUE_SPEED = 2.0;
export const DEFAULT_MONOLOGUE_SPEED = 1.0;

export interface BeatTimingMetrics {
  /** Total time (ms) from beat start to auto-advancing to the next beat */
  totalBeatMs: number;
  /** Time (ms) allocated to sweeping the subtitle reader across all words */
  wordSweepMs: number;
  /** Time (ms) per word during the subtitle reader sweep */
  msPerWord: number;
  /** Hold time (ms) after the final word is highlighted before advancing */
  holdAfterLastWordMs: number;
}

export function clampMonologueSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return DEFAULT_MONOLOGUE_SPEED;
  const clamped = Math.min(MAX_MONOLOGUE_SPEED, Math.max(MIN_MONOLOGUE_SPEED, speed));
  return Math.round(clamped * 10) / 10;
}

export function formatSpeedLabel(speed: number): string {
  const safe = clampMonologueSpeed(speed);
  return `${safe.toFixed(1)}x`;
}

export function loadSavedSpeed(): number {
  if (typeof window === 'undefined') return DEFAULT_MONOLOGUE_SPEED;
  try {
    const raw = window.localStorage.getItem(MONOLOGUE_SPEED_STORAGE_KEY);
    if (!raw) return DEFAULT_MONOLOGUE_SPEED;
    const parsed = Number(raw);
    return clampMonologueSpeed(parsed);
  } catch {
    return DEFAULT_MONOLOGUE_SPEED;
  }
}

export function saveSpeed(speed: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MONOLOGUE_SPEED_STORAGE_KEY, String(clampMonologueSpeed(speed)));
  } catch {
    // Ignore private browsing / quota errors
  }
}

/**
 * Computes responsive subtitle-reader timing for a beat at a given playback speed.
 * Slower speeds (e.g. 0.5x) double the reading window; faster speeds (e.g. 2.0x) halve it.
 */
export function computeBeatTiming(
  wordCount: number,
  minDurationMs: number,
  speed: number
): BeatTimingMetrics {
  const safeWords = Math.max(1, wordCount);
  const safeSpeed = clampMonologueSpeed(speed);
  const baseTotalMs = Math.max(minDurationMs, safeWords * 210 + 950);
  const totalBeatMs = Math.max(950, Math.round(baseTotalMs / safeSpeed));
  const holdAfterLastWordMs = Math.max(320, Math.round(900 / safeSpeed));
  const wordSweepMs = Math.max(500, totalBeatMs - holdAfterLastWordMs);
  const msPerWord = Math.max(60, Math.round(wordSweepMs / safeWords));

  return {
    totalBeatMs,
    wordSweepMs,
    msPerWord,
    holdAfterLastWordMs,
  };
}

/**
 * Maps elapsed reading progress [0..1] across a beat into the active word index [0..wordCount-1].
 */
export function getActiveWordIndex(
  elapsedMs: number,
  wordCount: number,
  timing: BeatTimingMetrics
): number {
  const safeWords = Math.max(1, wordCount);
  if (elapsedMs <= 0) return 0;
  if (elapsedMs >= timing.wordSweepMs) return safeWords - 1;
  const fraction = elapsedMs / timing.wordSweepMs;
  return Math.min(safeWords - 1, Math.floor(fraction * safeWords));
}
