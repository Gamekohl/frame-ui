import { FrChartDataPoint } from './chart.types';

const PALETTE = [
  'var(--frame-primary)',
  'color-mix(in srgb, var(--frame-primary) 58%, var(--frame-foreground))',
  'color-mix(in srgb, var(--frame-success) 82%, var(--frame-foreground))',
  'color-mix(in srgb, var(--frame-warning) 82%, var(--frame-foreground))',
  'color-mix(in srgb, var(--frame-destructive) 82%, var(--frame-foreground))',
] as const;
const MIX_STEPS = [0, 18, 32, 46, 60, 72] as const;

export const HEATMAP_EMPTY_COLOR =
  'var(--frame-chart-heatmap-empty-bg, color-mix(in srgb, var(--frame-muted) 72%, transparent))';

export function chartColor(index: number): string {
  const baseColor = resolveColor(`var(--frame-chart-${(index % PALETTE.length) + 1})`);
  const cycle = Math.floor(index / PALETTE.length);

  if (cycle === 0) {
    return baseColor;
  }

  const mixStep = MIX_STEPS[cycle % MIX_STEPS.length];
  const mixColor = cycle % 2 === 0 ? 'var(--frame-background)' : 'var(--frame-foreground)';

  return `color-mix(in oklch, ${baseColor} ${100 - mixStep}%, ${mixColor} ${mixStep}%)`;
}

/** Adds the default to `var(--frame-chart-1)`, so the palette needs no definition and follows the theme around it. */
export function resolveColor(color: string): string {
  return color.replace(
    /var\(--frame-chart-([1-5])\)/g,
    (_, number: string) => `var(--frame-chart-${number}, ${PALETTE[Number(number) - 1]})`,
  );
}

export function chartDatumColor(datum: FrChartDataPoint): string | null {
  const color = datum['color'];

  return typeof color === 'string' && color.trim().length ? resolveColor(color) : null;
}

/** Color of a heatmap cell. `strength` goes from 0 (empty) to 1. */
export function heatmapColor(color: string, strength: number): string {
  return strength > 0
    ? `color-mix(in srgb, ${color} ${Math.round(18 + Math.min(strength, 1) * 82)}%, ${HEATMAP_EMPTY_COLOR})`
    : HEATMAP_EMPTY_COLOR;
}
