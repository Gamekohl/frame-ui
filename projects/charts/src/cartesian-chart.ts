import { axisWidth, buildXAxis, buildYAxis } from './axis';
import { buildBars, stackTotals } from './bar-chart';
import { ChartModelOptions, EMPTY_MODEL } from './chart-model-options';
import { buildChartScale } from './chart-scale';
import { ChartArea, ChartModel, ChartPoint, ChartSeriesModel, ChartValues } from './chart.types';
import { clampNumber, extent, toNumber } from './chart-utils';
import { areaPath, linePath } from './line-path';

const TOP = 16;
const RIGHT = 16;

export function buildCartesianChart(options: ChartModelOptions): ChartModel {
  const { data, formats, height, type, width, xKey } = options;
  const sparkline = type.endsWith('-sparkline');
  const horizontal =
    type === 'bar-sparkline' || (type === 'bar' && options.barOrientation === 'horizontal');
  const stacked = options.barLayout === 'stacked' && !sparkline;
  const series = options.series.filter((item) => !item.hidden);
  const values = series.map((item): ChartValues => data.map((datum) => toNumber(datum[item.key])));
  const hasBars = series.some((item) => item.type === 'bar');
  const showXAxis = options.showXAxis && !sparkline;
  const showYAxis = options.showYAxis && !sparkline;
  const labels = data.map((datum, index) => formats.label(datum[xKey] ?? index + 1));

  const y = sparkline ? 6 : TOP;
  const plotHeight = Math.max(height - y - (sparkline ? 6 : showXAxis ? 36 : 8), 1);

  // Lines may start anywhere, bars and areas need the zero line to be honest.
  const fromZero = hasBars || type === 'area';
  const range = extent(stacked ? stackedValues() : values.flat());
  const legend = options.series.map((item) => ({ ...item, toggles: true }));

  if (!range) {
    return { ...EMPTY_MODEL, legend };
  }

  const [low, high] = range;
  const scale = buildChartScale(fromZero ? Math.min(low, 0) : low, fromZero ? Math.max(high, 0) : high, {
    intervals: clampNumber(Math.floor(horizontal ? width / 90 : plotHeight / 48), 2, 5),
    min: options.min,
    max: options.max,
    nice: !sparkline,
  });
  const valueLabels = scale.ticks.map(options.formatValue);

  const x = sparkline ? 6 : showYAxis ? axisWidth(horizontal ? labels : valueLabels, width) : 12;
  const plot: ChartArea = {
    x,
    y,
    width: Math.max(width - x - (sparkline ? 6 : RIGHT), 1),
    height: plotHeight,
  };

  const count = data.length;
  const share = (value: number) =>
    clampNumber((value - scale.min) / (scale.max - scale.min), 0, 1);
  const valueX = (value: number) => plot.x + share(value) * plot.width;
  const valueY = (value: number) => plot.y + (1 - share(value)) * plot.height;
  const bandX = (index: number) => plot.x + (plot.width / count) * (index + 0.5);
  const bandY = (index: number) => plot.y + (plot.height / count) * (index + 0.5);
  const indexX = (index: number) =>
    hasBars || count <= 1 ? bandX(index) : plot.x + (index / (count - 1)) * plot.width;
  const baseline = valueY(0);

  const models = series.map((item, seriesIndex): ChartSeriesModel => {
    const shift =
      type === 'line' ? (seriesIndex - (series.length - 1) / 2) * options.seriesSpacing : 0;
    const points =
      item.type === 'bar'
        ? []
        : values[seriesIndex].map((value, index): ChartPoint | null =>
            value === null ? null : { x: indexX(index), y: valueY(value) + shift },
          );

    return {
      ...item,
      values: values[seriesIndex],
      points,
      path: linePath(points, options.curve, plot.width),
      areaPath: item.type === 'area' ? areaPath(points, options.curve, plot.width, baseline) : '',
    };
  });

  return {
    ...EMPTY_MODEL,
    plot,
    count,
    horizontal,
    followsPointer: horizontal || sparkline,
    gridLines: options.showGrid && !sparkline ? scale.ticks.map(valueLine) : [],
    zeroLine: scale.min < 0 && scale.max > 0 && type !== 'bar-sparkline' ? valueLine(0) : null,
    xTicks: !showXAxis
      ? []
      : horizontal
        ? buildXAxis(valueLabels, (index) => valueX(scale.ticks[index]), plot, width)
        : buildXAxis(labels, indexX, plot, width),
    yTicks: !showYAxis
      ? []
      : horizontal
        ? buildYAxis(labels, bandY, plot)
        : buildYAxis(valueLabels, (index) => valueY(scale.ticks[index]), plot),
    series: models,
    bars: buildBars({
      bandSize: (horizontal ? plot.height : plot.width) / count,
      center: horizontal ? bandY : indexX,
      horizontal,
      position: horizontal ? valueX : valueY,
      series: models.filter((item) => item.type === 'bar'),
      stacked,
    }),
    legend,
    indexAt: (pointX, pointY) => {
      const position = horizontal
        ? (pointY - plot.y) / plot.height
        : (pointX - plot.x) / plot.width;
      const index = hasBars ? Math.floor(position * count) : Math.round(position * (count - 1));

      return clampNumber(index, 0, count - 1);
    },
    pointAt: (index) => {
      const datum = data[index];

      if (!datum) {
        return null;
      }

      const present = models.flatMap((item) => {
        const value = item.values[index];

        return value === null || value === undefined ? [] : { item, value };
      });
      const first = present[0]?.value ?? 0;

      return {
        datum,
        label: labels[index],
        values: present.map(({ item, value }) => ({
          color: item.color,
          key: item.key,
          label: item.label,
          value,
        })),
        x: horizontal ? valueX(first) : indexX(index),
        y: horizontal ? bandY(index) : valueY(first),
        dots: present.flatMap(({ item }) => {
          const point = item.points[index];

          return point ? { ...point, color: item.color } : [];
        }),
      };
    },
  };

  function valueLine(value: number) {
    return horizontal
      ? { x1: valueX(value), x2: valueX(value), y1: plot.y, y2: plot.y + plot.height }
      : { x1: plot.x, x2: plot.x + plot.width, y1: valueY(value), y2: valueY(value) };
  }

  /** Bars add up, lines and areas in the same chart do not. */
  function stackedValues(): number[] {
    const totals = stackTotals();

    return values.flatMap((column, seriesIndex) =>
      column.flatMap((value, index) =>
        value === null ? [] : series[seriesIndex].type === 'bar' ? totals.add(index, value)[1] : value,
      ),
    );
  }
}
