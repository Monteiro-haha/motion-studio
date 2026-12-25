/**
 * Gerador pseudoaleatório determinístico (Mulberry32 + FNV-1a hash).
 * Garante que a mesma seed produza exatamente os mesmos valores em qualquer
 * frame, worker ou execução de CI do Remotion.
 */

export const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export interface SeededRng {
  readonly seed: number;
  /** Retorna número determinístico no intervalo [0, 1). */
  next: () => number;
  /** Retorna número determinístico no intervalo [min, max). */
  range: (min: number, max: number) => number;
  /** Retorna inteiro determinístico inclusivo no intervalo [min, max]. */
  int: (min: number, max: number) => number;
  /** Escolhe um item determinístico de uma lista não vazia. */
  pick: <T>(items: readonly T[]) => T;
}

export const createSeededRng = (seedInput: string | number): SeededRng => {
  const initialSeed =
    typeof seedInput === "number" ? seedInput >>> 0 : hashSeed(seedInput);
  let state = initialSeed === 0 ? 0x6d2b79f5 : initialSeed;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const range = (min: number, max: number): number => min + next() * (max - min);

  const int = (min: number, max: number): number => {
    const low = Math.ceil(Math.min(min, max));
    const high = Math.floor(Math.max(min, max));
    return low + Math.floor(next() * (high - low + 1));
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error("createSeededRng().pick() requer uma lista não vazia.");
    }
    return items[Math.floor(next() * items.length)];
  };

  return { seed: initialSeed, next, range, int, pick };
};

export const deriveSeed = (baseSeed: string | number, salt: string): string =>
  `${String(baseSeed)}::${salt}`;
