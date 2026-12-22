import { FrChartDataPoint, FrChartSeries } from './chart.types';
import { toNumber } from './chart-utils';

export type FrChartLabel = Date | number | string;

/** Creating an `Intl` formatter is slow, so a chart creates each one once. */
export interface ChartFormats {
  readonly label: (value: FrChartLabel) => string;
  readonly value: (value: number) => string;
  /** The next three expect dates in UTC. */
  readonly day: (date: Date) => string;
  readonly month: (date: Date) => string;
  readonly weekday: (date: Date) => string;
}

export function createChartFormats(locale: string): ChartFormats {
  const large = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const small = new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 });
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' });
  const utc = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  const day = utc({ day: 'numeric', month: 'short', year: 'numeric' });
  const month = utc({ month: 'short' });
  const weekday = utc({ weekday: 'short' });

  return {
    label: (value) => (value instanceof Date ? date.format(value) : String(value)),
    value: (value) => (Math.abs(value) < 1 ? small : large).format(value),
    day: (value) => day.format(value),
    month: (value) => month.format(value),
    weekday: (value) => weekday.format(value),
  };
}

export function toChartLabel(value: string): string {
  return value
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

/** Every column with numbers becomes a series. A missing value in the first row does not hide the column. */
export function inferChartSeries(
  data: readonly FrChartDataPoint[],
  excludedKeys: readonly (string | null)[],
): readonly FrChartSeries[] {
  return Object.keys(data[0] ?? {})
    .filter((key) => {
      if (excludedKeys.includes(key)) {
        return false;
      }

      const value = data.find((datum) => toNumber(datum[key]) !== null)?.[key];

      return value !== undefined && !(value instanceof Date);
    })
    .map((key) => ({ key }));
}
