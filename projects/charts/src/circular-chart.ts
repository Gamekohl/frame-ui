import { chartColor, chartDatumColor } from './chart-colors';
import {
  circularArcPath,
  normalizedAngleFromPoint,
  polarToCartesian,
  ringSectorPath,
  sectorPath,
} from './chart-geometry';
import { ChartModelOptions, EMPTY_MODEL } from './chart-model-options';
import { ChartModel, ChartRadialModel, ChartSliceModel } from './chart.types';
import { clampNumber, toNumber } from './chart-utils';

const INSET = 12;
const RADIAL_START = 120;
const RADIAL_SWEEP = 300;

export function buildPieChart(options: ChartModelOptions): ChartModel {
  const items = circularItems(options);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return EMPTY_MODEL;
  }

  const { centerX, centerY, radius, plot } = circle(options);
  const innerRadius = options.type === 'donut' ? radius * 0.58 : 0;
  let startAngle = -90;

  const slices = items.map(({ key, color, value }): ChartSliceModel => {
    const start = startAngle;

    startAngle += (value / total) * 360;

    return {
      key,
      color,
      path: innerRadius
        ? ringSectorPath(centerX, centerY, radius, innerRadius, start, startAngle)
        : sectorPath(centerX, centerY, radius, start, startAngle),
      startAngle: start,
      endAngle: startAngle,
    };
  });

  return {
    ...EMPTY_MODEL,
    plot,
    count: slices.length,
    followsPointer: true,
    slices,
    legend: items.map((item) => ({ ...item, hidden: false, toggles: false })),
    indexAt: (x, y) => {
      const distance = Math.hypot(x - centerX, y - centerY);
      const angle = normalizedAngleFromPoint(x, y, centerX, centerY) - 90;

      return distance > radius || distance < innerRadius
        ? null
        : found(slices.findIndex((slice) => angle >= slice.startAngle && angle < slice.endAngle));
    },
    pointAt: (index) => {
      const slice = slices[index];

      return slice
        ? {
            datum: options.data[index],
            label: items[index].label,
            values: [items[index]],
            ...polarToCartesian(
              centerX,
              centerY,
              radius * (innerRadius ? 0.79 : 0.65),
              (slice.startAngle + slice.endAngle) / 2,
            ),
          }
        : null;
    },
  };
}

export function buildRadialChart(options: ChartModelOptions): ChartModel {
  const items = circularItems(options);

  if (!items.some((item) => item.value > 0)) {
    return EMPTY_MODEL;
  }

  const { centerX, centerY, radius: outerRadius, plot } = circle(options);
  const gap = items.length > 5 ? 4 : 6;
  const strokeWidth = clampNumber((outerRadius / items.length) * 0.58, 5, 18);

  const radials = items
    .map(({ key, color, value }, index): ChartRadialModel => {
      const max = Math.max(toNumber(options.data[index]['max']) ?? options.max ?? 100, 0) || 1;
      const radius = outerRadius - strokeWidth / 2 - index * (strokeWidth + gap);
      const endAngle = RADIAL_START + RADIAL_SWEEP * clampNumber(value / max, 0, 1);

      return {
        key,
        color,
        path: circularArcPath(centerX, centerY, radius, RADIAL_START, endAngle),
        trackPath: circularArcPath(centerX, centerY, radius, RADIAL_START, RADIAL_START + RADIAL_SWEEP),
        radius,
        strokeWidth,
        startAngle: RADIAL_START,
        endAngle,
      };
    })
    // Rings that no longer fit into the circle.
    .filter((radial) => radial.radius > strokeWidth / 2);

  return {
    ...EMPTY_MODEL,
    plot,
    count: radials.length,
    followsPointer: true,
    radials,
    legend: items
      .slice(0, radials.length)
      .map((item) => ({ ...item, hidden: false, toggles: false })),
    indexAt: (x, y) => {
      const distance = Math.hypot(x - centerX, y - centerY);

      return found(
        radials.findIndex((radial) => Math.abs(distance - radial.radius) <= (strokeWidth + gap) / 2),
      );
    },
    pointAt: (index) => {
      const radial = radials[index];

      return radial
        ? {
            datum: options.data[index],
            label: items[index].label,
            values: [items[index]],
            ...polarToCartesian(centerX, centerY, radial.radius, radial.endAngle),
          }
        : null;
    },
  };
}

function circularItems({ data, formats, series, xKey }: ChartModelOptions) {
  const valueKey = series.find((item) => !item.hidden)?.key;

  return valueKey
    ? data.map((datum, index) => ({
        key: `${datum[xKey] ?? ''}-${index}`,
        label: formats.label(datum[xKey] ?? index + 1),
        color: chartDatumColor(datum) ?? series[index]?.color ?? chartColor(index),
        value: Math.max(toNumber(datum[valueKey]) ?? 0, 0),
      }))
    : [];
}

function circle({ height, width }: ChartModelOptions) {
  const radius = Math.max(Math.min(width, height) / 2 - INSET, 1);

  return {
    centerX: width / 2,
    centerY: height / 2,
    radius,
    plot: { x: width / 2 - radius, y: height / 2 - radius, width: radius * 2, height: radius * 2 },
  };
}

function found(index: number): number | null {
  return index < 0 ? null : index;
}
