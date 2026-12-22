import { ChartArea, ChartTick } from './chart.types';
import { clampNumber } from './chart-utils';

// shortcut: average width of a 12px glyph instead of measuring text, measure if labels in wide scripts get cut.
const CHARACTER_WIDTH = 6.8;
const LABEL_GAP = 12;
const LONG_LABEL = 16;

export function labelWidth(labels: readonly string[]): number {
  return labels.reduce((longest, label) => Math.max(longest, label.length), 0) * CHARACTER_WIDTH;
}

/** Room for the labels left of the plot. */
export function axisWidth(labels: readonly string[], chartWidth: number): number {
  return Math.min(labelWidth(labels) + LABEL_GAP + 6, chartWidth * 0.4);
}

/** Labels below the plot. Shows every nth label when they do not all fit. */
export function buildXAxis(
  labels: readonly string[],
  xForIndex: (index: number) => number,
  plot: ChartArea,
  chartWidth: number,
): readonly ChartTick[] {
  const wanted = Math.min(labelWidth(labels), LONG_LABEL * CHARACTER_WIDTH) + LABEL_GAP;
  const step = Math.max(Math.ceil(labels.length / Math.max(Math.floor(plot.width / wanted), 1)), 1);
  const room = plot.width / Math.ceil(labels.length / step) - LABEL_GAP;

  return labels.flatMap((label, index) => {
    if (index % step) {
      return [];
    }

    const text = shorten(label, room);
    const half = labelWidth([text.label]) / 2;

    return {
      ...text,
      x: clampNumber(xForIndex(index), half, chartWidth - half),
      y: plot.y + plot.height + 22,
    };
  });
}

/** Labels left of the plot. */
export function buildYAxis(
  labels: readonly string[],
  yForIndex: (index: number) => number,
  plot: ChartArea,
): readonly ChartTick[] {
  return labels.map((label, index) => ({
    ...shorten(label, plot.x - LABEL_GAP),
    x: plot.x - LABEL_GAP,
    y: yForIndex(index),
  }));
}

function shorten(label: string, room: number): Pick<ChartTick, 'label' | 'title'> {
  const length = Math.max(Math.floor(room / CHARACTER_WIDTH), 4);

  return label.length > length ? { label: `${label.slice(0, length - 1)}…`, title: label } : { label };
}
