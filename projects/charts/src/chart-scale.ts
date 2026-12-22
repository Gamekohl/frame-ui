export interface ChartScale {
  readonly min: number;
  readonly max: number;
  readonly ticks: readonly number[];
}

export interface ChartScaleOptions {
  readonly intervals: number;
  readonly min?: number | null;
  readonly max?: number | null;
  /** Rounds the ends to a full step, so the first and last tick sit on the edge. */
  readonly nice?: boolean;
}

export function buildChartScale(low: number, high: number, options: ChartScaleOptions): ChartScale {
  let min = options.min ?? low;
  let max = options.max ?? high;

  if (max <= min) {
    const flat = min;
    const padding = Math.abs(flat) * 0.1 || 1;

    // A flat line belongs in the middle, a chart that starts at zero stays there.
    min = options.min ?? (flat === 0 ? 0 : flat - padding);
    max = flat + padding;
  }

  const step = niceStep((max - min) / options.intervals);

  if (options.nice !== false) {
    min = min === options.min ? min : Math.floor(min / step + 1e-9) * step;
    max = max === options.max ? max : Math.ceil(max / step - 1e-9) * step;
  }

  const digits = Math.min(Math.max(0, -Math.floor(Math.log10(step))), 20);
  const ticks: number[] = [];

  for (let index = Math.ceil(min / step - 1e-9); index * step <= max + step * 1e-9; index++) {
    ticks.push(Number((index * step).toFixed(digits)));
  }

  return { min, max, ticks };
}

/** Next step of 1, 2 or 5 times a power of ten. */
function niceStep(value: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const fraction = value / magnitude;

  return (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * magnitude;
}
