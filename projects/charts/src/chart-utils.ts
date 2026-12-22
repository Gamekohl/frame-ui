/** `null`, `undefined`, empty text and anything that is not a finite number count as missing. */
export function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const numeric = Number(value);

  return Number.isFinite(numeric) ? numeric : null;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/** Smallest and largest value. A loop, because `Math.max(...values)` overflows the stack for long lists. */
export function extent(values: Iterable<number | null>): readonly [number, number] | null {
  let min = Infinity;
  let max = -Infinity;

  for (const value of values) {
    if (value !== null) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }

  return min <= max ? [min, max] : null;
}
