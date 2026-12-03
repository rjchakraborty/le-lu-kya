import type { BeatSlotKey } from '../types';

export const DIALOGUE_HISTORY_STORAGE_KEY = 'le-lu-kya:dialogue-history:v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface DialogueCandidate {
  id: string;
  film: string;
}

export interface SlotPool {
  slot: BeatSlotKey;
  candidates: readonly DialogueCandidate[];
}

export interface DialogueHistoryStore {
  pickFromSlot(
    slot: BeatSlotKey,
    candidates: readonly DialogueCandidate[],
    usedFilmsThisRun?: Set<string>
  ): string;
  pickRunSelections(slotPools: readonly SlotPool[]): string[];
  reset(): void;
}

interface PersistedDialogueHistory {
  version: 1;
  seen: Record<string, string[]>;
  last: Record<string, string>;
}

const VALID_BEAT_SLOTS: ReadonlySet<string> = new Set<BeatSlotKey>([
  'intro',
  'city-inflation',
  'work-days',
  'surplus:affordable',
  'surplus:unaffordable',
  'opportunity',
  'verdict:easy',
  'verdict:stretch',
  'verdict:risky',
  'verdict:disaster',
]);

function createEmptyHistory(): PersistedDialogueHistory {
  return {
    version: 1,
    seen: Object.create(null) as Record<string, string[]>,
    last: Object.create(null) as Record<string, string>,
  };
}

function cloneHistory(state: PersistedDialogueHistory): PersistedDialogueHistory {
  const seen = Object.create(null) as Record<string, string[]>;
  for (const [k, list] of Object.entries(state.seen)) {
    if (VALID_BEAT_SLOTS.has(k)) {
      seen[k] = [...list];
    }
  }
  const last = Object.create(null) as Record<string, string>;
  for (const [k, value] of Object.entries(state.last)) {
    if (VALID_BEAT_SLOTS.has(k)) {
      last[k] = value;
    }
  }
  return {
    version: 1,
    seen,
    last,
  };
}

function parseHistory(raw: string | null): PersistedDialogueHistory | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1) return null;

    const seen = Object.create(null) as Record<string, string[]>;
    if (obj.seen && typeof obj.seen === 'object' && !Array.isArray(obj.seen)) {
      for (const [slot, value] of Object.entries(obj.seen as Record<string, unknown>)) {
        if (!VALID_BEAT_SLOTS.has(slot)) continue;
        if (Array.isArray(value)) {
          seen[slot] = value.filter((item): item is string => typeof item === 'string');
        }
      }
    }

    const last = Object.create(null) as Record<string, string>;
    if (obj.last && typeof obj.last === 'object' && !Array.isArray(obj.last)) {
      for (const [slot, value] of Object.entries(obj.last as Record<string, unknown>)) {
        if (!VALID_BEAT_SLOTS.has(slot)) continue;
        if (typeof value === 'string') {
          last[slot] = value;
        }
      }
    }

    return { version: 1, seen, last };
  } catch {
    return null;
  }
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

interface PreparedSlot {
  index: number;
  slot: BeatSlotKey;
  candidates: readonly DialogueCandidate[];
  seenIds: string[];
  unseenPool: DialogueCandidate[];
  fallbackOnlyPool: DialogueCandidate[];
  allAllowedPool: DialogueCandidate[];
}

export function createDialogueHistoryStore(options?: {
  storage?: StorageLike | null;
  rng?: () => number;
}): DialogueHistoryStore {
  const hasExplicitStorage = options !== undefined && 'storage' in options;
  const rng = options?.rng ?? Math.random;
  let memoryState = createEmptyHistory();
  let storageWriteFailed = false;

  const nextRandomUnit = (): number => {
    const r = rng();
    return Number.isFinite(r) ? Math.min(0.999999999, Math.max(0, r)) : 0;
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(nextRandomUnit() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  const resolveStorage = (): StorageLike | null => {
    if (hasExplicitStorage) {
      return options?.storage ?? null;
    }
    return getDefaultStorage();
  };

  const readState = (): PersistedDialogueHistory => {
    if (storageWriteFailed) {
      return cloneHistory(memoryState);
    }
    const storage = resolveStorage();
    if (!storage) {
      return cloneHistory(memoryState);
    }
    try {
      const raw = storage.getItem(DIALOGUE_HISTORY_STORAGE_KEY);
      const parsed = parseHistory(raw);
      if (parsed) {
        memoryState = cloneHistory(parsed);
        return parsed;
      }
    } catch {
      // Storage unavailable or blocked; fall back to in-memory state
    }
    return cloneHistory(memoryState);
  };

  const writeState = (next: PersistedDialogueHistory): void => {
    memoryState = cloneHistory(next);
    if (storageWriteFailed) return;
    const storage = resolveStorage();
    if (!storage) return;
    try {
      storage.setItem(DIALOGUE_HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // QuotaExceededError / SecurityError — stay on in-memory state so stale storage never clobbers it
      storageWriteFailed = true;
    }
  };

  const prepareSlot = (
    index: number,
    slot: BeatSlotKey,
    candidates: readonly DialogueCandidate[],
    state: PersistedDialogueHistory
  ): PreparedSlot => {
    if (candidates.length === 0) {
      throw new Error(`No dialogue candidates available for slot "${slot}"`);
    }

    const validIds = new Set(candidates.map((c) => c.id));
    const rawSeen = state.seen[slot] ?? [];
    let seenIds: string[] = [];
    for (const id of rawSeen) {
      if (validIds.has(id) && !seenIds.includes(id)) {
        seenIds.push(id);
      }
    }

    const rawLast = state.last[slot];
    const lastId = rawLast && validIds.has(rawLast) ? rawLast : undefined;

    const seenSet = new Set(seenIds);
    const allAllowed =
      candidates.length > 1 && lastId
        ? candidates.filter((c) => c.id !== lastId)
        : [...candidates];

    let unseen = candidates.filter((c) => !seenSet.has(c.id));
    if (unseen.length === 0) {
      seenIds = [];
      unseen = [...allAllowed];
    }

    const unseenIds = new Set(unseen.map((c) => c.id));
    const fallbackOnly = allAllowed.filter((c) => !unseenIds.has(c.id));

    return {
      index,
      slot,
      candidates,
      seenIds,
      unseenPool: shuffle(unseen),
      fallbackOnlyPool: shuffle(fallbackOnly),
      allAllowedPool: shuffle(allAllowed),
    };
  };

  return {
    pickFromSlot(
      slot: BeatSlotKey,
      candidates: readonly DialogueCandidate[],
      usedFilmsThisRun?: Set<string>
    ): string {
      const state = readState();
      const prepared = prepareSlot(0, slot, candidates, state);
      let pool = prepared.unseenPool;

      // Within-run film deduplication: prefer a film not yet quoted in this monologue
      if (usedFilmsThisRun && usedFilmsThisRun.size > 0) {
        const filmFresh = pool.filter((c) => !usedFilmsThisRun.has(c.film));
        if (filmFresh.length > 0) {
          pool = filmFresh;
        } else {
          const fallbackFresh = prepared.fallbackOnlyPool.filter(
            (c) => !usedFilmsThisRun.has(c.film)
          );
          if (fallbackFresh.length > 0) {
            pool = fallbackFresh;
          }
        }
      }

      const chosen = pool[Math.floor(nextRandomUnit() * pool.length)] ?? pool[0];

      if (!prepared.seenIds.includes(chosen.id)) {
        prepared.seenIds.push(chosen.id);
      }
      state.seen[slot] = prepared.seenIds;
      state.last[slot] = chosen.id;

      if (usedFilmsThisRun) {
        usedFilmsThisRun.add(chosen.film);
      }

      writeState(state);
      return chosen.id;
    },

    pickRunSelections(slotPools: readonly SlotPool[]): string[] {
      if (slotPools.length === 0) return [];

      const state = readState();
      const prepared = slotPools.map((sp, index) =>
        prepareSlot(index, sp.slot, sp.candidates, state)
      );

      // Order most-constrained slots first (fewest unseen candidates) for fast backtracking
      const order = [...prepared].sort((a, b) => a.unseenPool.length - b.unseenPool.length);
      const assignment: Array<DialogueCandidate | undefined> = new Array(prepared.length);
      const usedFilms = new Set<string>();

      const solve = (depth: number, remainingFallbacks: number): boolean => {
        if (depth === order.length) return true;
        const current = order[depth];

        // Try unseen candidates first (preserves strict shuffle-bag cycle exhaustion)
        for (const cand of current.unseenPool) {
          if (usedFilms.has(cand.film)) continue;
          usedFilms.add(cand.film);
          assignment[current.index] = cand;
          if (solve(depth + 1, remainingFallbacks)) return true;
          usedFilms.delete(cand.film);
        }

        // If allowed, try already-seen non-lastId candidates to guarantee 100% film uniqueness
        if (remainingFallbacks > 0) {
          for (const cand of current.fallbackOnlyPool) {
            if (usedFilms.has(cand.film)) continue;
            usedFilms.add(cand.film);
            assignment[current.index] = cand;
            if (solve(depth + 1, remainingFallbacks - 1)) return true;
            usedFilms.delete(cand.film);
          }
        }

        assignment[current.index] = undefined;
        return false;
      };

      let solved = false;
      for (let maxFallbacks = 0; maxFallbacks <= prepared.length; maxFallbacks++) {
        usedFilms.clear();
        assignment.fill(undefined);
        if (solve(0, maxFallbacks)) {
          solved = true;
          break;
        }
      }

      // Defensive fallback only if pools mathematically have fewer distinct films than slots
      if (!solved) {
        for (const p of prepared) {
          assignment[p.index] = p.unseenPool[0] ?? p.allAllowedPool[0] ?? p.candidates[0];
        }
      }

      const resultIds: string[] = [];
      for (let i = 0; i < prepared.length; i++) {
        const p = prepared[i];
        const chosen = assignment[i] ?? p.unseenPool[0] ?? p.candidates[0];
        if (!p.seenIds.includes(chosen.id)) {
          p.seenIds.push(chosen.id);
        }
        state.seen[p.slot] = p.seenIds;
        state.last[p.slot] = chosen.id;
        resultIds.push(chosen.id);
      }

      writeState(state);
      return resultIds;
    },

    reset(): void {
      memoryState = createEmptyHistory();
      const storage = resolveStorage();
      if (!storage) return;
      try {
        if (storage.removeItem) {
          storage.removeItem(DIALOGUE_HISTORY_STORAGE_KEY);
        } else {
          storage.setItem(DIALOGUE_HISTORY_STORAGE_KEY, JSON.stringify(memoryState));
        }
        storageWriteFailed = false;
      } catch {
        storageWriteFailed = true;
      }
    },
  };
}

export const dialogueHistory: DialogueHistoryStore = createDialogueHistoryStore();
