import { ChartBarModel, ChartSeriesModel } from './chart.types';

export interface BuildBarsOptions {
  /** Size of one category along the category axis. */
  readonly bandSize: number;
  /** Middle of a category along the category axis. */
  readonly center: (index: number) => number;
  readonly horizontal: boolean;
  /** Position of a value along the value axis. */
  readonly position: (value: number) => number;
  readonly series: readonly ChartSeriesModel[];
  readonly stacked: boolean;
}

export function buildBars({
  bandSize,
  center,
  horizontal,
  position,
  series,
  stacked,
}: BuildBarsOptions): readonly ChartBarModel[] {
  const thickness = stacked
    ? Math.min(horizontal ? 34 : 44, bandSize * 0.56)
    : Math.min(horizontal ? 28 : 36, (bandSize * 0.68) / Math.max(series.length, 1));
  const groupStart = (stacked ? thickness : thickness * series.length) / -2;
  const size = Math.max(thickness - 2, 1);
  const totals = stackTotals();

  return series.flatMap((item, seriesIndex) =>
    item.values.flatMap((value, index) => {
      if (value === null) {
        return [];
      }

      const [from, to] = stacked ? totals.add(index, value) : [0, value];
      const start = Math.min(position(from), position(to));
      const length = Math.abs(position(from) - position(to));
      const across = center(index) + groupStart + (stacked ? 0 : seriesIndex * thickness);

      return {
        key: `${item.key}-${index}`,
        color: item.color,
        order: index + (stacked ? seriesIndex : 0),
        x: horizontal ? start : across,
        y: horizontal ? across : start,
        width: horizontal ? length : size,
        height: horizontal ? size : length,
      };
    }),
  );
}

/** Stacks positive values upwards and negative values downwards. */
export function stackTotals() {
  const positive: number[] = [];
  const negative: number[] = [];

  return {
    add(index: number, value: number): readonly [number, number] {
      const side = value < 0 ? negative : positive;
      const from = side[index] ?? 0;

      side[index] = from + value;

      return [from, side[index]];
    },
  };
}
