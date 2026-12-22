import { axisWidth, buildYAxis, labelWidth } from './axis';
import { heatmapColor } from './chart-colors';
import { ChartModelOptions, EMPTY_MODEL } from './chart-model-options';
import {
  ChartArea,
  ChartCellModel,
  ChartModel,
  ChartTick,
  FrChartDataPoint,
} from './chart.types';
import { clampNumber, extent, toNumber } from './chart-utils';

const DAY_MS = 24 * 60 * 60 * 1000;
const TOP = 28;
const GAP = 4;

interface HeatmapGrid {
  readonly columns: number;
  readonly rowLabels: readonly string[];
  /** Label above a column, empty when the column has none. */
  readonly columnLabels: readonly string[];
  /** Cells next to each other in the list run down a column instead of along a row. */
  readonly byColumn: boolean;
  readonly cells: readonly { readonly label: string; readonly datum?: FrChartDataPoint }[];
}

/** One cell per combination of `xKey` and `yKey`. */
export function buildHeatmap(options: ChartModelOptions): ChartModel {
  const { data, formats, xKey, yKey } = options;
  const byPosition = new Map<string, FrChartDataPoint>();
  const columns = new Set<string>();
  const rows = new Set<string>();

  for (const datum of data) {
    const column = datum[xKey];
    const row = yKey && datum[yKey];

    if (column !== null && column !== undefined && row !== null && row !== undefined && row !== '') {
      columns.add(formats.label(column));
      rows.add(formats.label(row));
      byPosition.set(JSON.stringify([formats.label(row), formats.label(column)]), datum);
    }
  }

  const columnLabels = [...columns];
  const rowLabels = [...rows];

  return buildGrid(options, {
    columns: columnLabels.length,
    rowLabels,
    columnLabels,
    byColumn: false,
    cells: rowLabels.flatMap((row) =>
      columnLabels.map((column) => ({
        label: `${row} / ${column}`,
        datum: byPosition.get(JSON.stringify([row, column])),
      })),
    ),
  });
}

/** One column per week, one row per weekday. */
export function buildCalendarHeatmap(options: ChartModelOptions): ChartModel {
  const { data, formats, xKey } = options;
  const byDay = new Map<number, FrChartDataPoint>();

  for (const datum of data) {
    const day = utcDay(datum[xKey]);

    if (day !== null) {
      byDay.set(day, datum);
    }
  }

  const range = extent(byDay.keys());

  if (!range) {
    return EMPTY_MODEL;
  }

  const start = range[0] - new Date(range[0]).getUTCDay() * DAY_MS;
  const columns = Math.floor((range[1] - start) / DAY_MS / 7) + 1;
  const dates = Array.from({ length: columns * 7 }, (_, index) => new Date(start + index * DAY_MS));
  const firstWeeks = dates.filter((date, index) => index % 7 === 0);

  return buildGrid(options, {
    columns,
    rowLabels: dates.slice(0, 7).map(formats.weekday),
    // The column that holds the first of a month carries its name.
    columnLabels: firstWeeks.map((week) => {
      const first = Array.from({ length: 7 }, (_, day) => new Date(week.getTime() + day * DAY_MS)).find(
        (date) => date.getUTCDate() === 1,
      );

      return first ? formats.month(first) : '';
    }),
    byColumn: true,
    cells: dates.map((date) => ({ label: formats.day(date), datum: byDay.get(date.getTime()) })),
  });
}

function buildGrid(options: ChartModelOptions, grid: HeatmapGrid): ChartModel {
  const series = options.series.find((item) => !item.hidden);
  const { columns, byColumn } = grid;
  const rows = grid.rowLabels.length;

  if (!series || !grid.cells.length) {
    return EMPTY_MODEL;
  }

  const x = options.showYAxis ? axisWidth(grid.rowLabels, options.width) : 8;
  const y = options.showXAxis ? TOP : 8;
  const plot: ChartArea = {
    x,
    y,
    width: Math.max(options.width - x - 8, 1),
    height: Math.max(options.height - y - 8, 1),
  };
  const stepX = (plot.width + GAP) / columns;
  const stepY = (plot.height + GAP) / rows;
  // Long calendars get narrow cells, so the gap shrinks with them.
  const width = Math.max(stepX - Math.min(GAP, stepX / 4), 1);
  const height = Math.max(stepY - Math.min(GAP, stepY / 4), 1);
  const values = grid.cells.map(({ datum }) => toNumber(datum?.[series.key]));
  const max = options.max ?? extent(values)?.[1] ?? 0;

  const cells = grid.cells.map((cell, index): ChartCellModel => {
    const column = byColumn ? Math.floor(index / rows) : index % columns;
    const row = byColumn ? index % rows : Math.floor(index / columns);

    return {
      key: cell.label,
      color: heatmapColor(series.color, max > 0 ? (values[index] ?? 0) / max : 0),
      x: plot.x + column * stepX,
      y: plot.y + row * stepY,
      width,
      height,
    };
  });

  return {
    ...EMPTY_MODEL,
    plot,
    count: cells.length,
    stepX: byColumn ? rows : 1,
    stepY: byColumn ? 1 : columns,
    cells,
    xTicks: options.showXAxis ? columnTicks() : [],
    yTicks: options.showYAxis
      ? buildYAxis(grid.rowLabels, (index) => plot.y + index * stepY + height / 2, plot)
      : [],
    legendSteps: [0, 0.25, 0.5, 0.75, 1].map((strength) => heatmapColor(series.color, strength)),
    indexAt: (pointX, pointY) => {
      const column = Math.floor((pointX - plot.x) / stepX);
      const row = Math.floor((pointY - plot.y) / stepY);

      return column < 0 || column >= columns || row < 0 || row >= rows
        ? null
        : byColumn
          ? column * rows + row
          : row * columns + column;
    },
    pointAt: (index) => {
      const cell = cells[index];
      const value = values[index];

      return cell
        ? {
            datum: grid.cells[index].datum,
            label: grid.cells[index].label,
            values: [{ color: cell.color, key: series.key, label: series.label, value: value ?? 0 }],
            x: cell.x + cell.width / 2,
            y: cell.y + cell.height / 2,
            cell,
          }
        : null;
    },
  };

  /** Leaves out labels that would run into the one before. */
  function columnTicks(): readonly ChartTick[] {
    let end = -Infinity;

    return grid.columnLabels.flatMap((label, index) => {
      const half = labelWidth([label]) / 2;
      const center = clampNumber(plot.x + index * stepX + width / 2, half, options.width - half);

      if (!label || center - half < end) {
        return [];
      }

      end = center + half + 6;

      return { label, x: center, y: plot.y - 10 };
    });
  }
}

/** The calendar day as UTC time, so summer time and the time zone of the reader cannot move it. */
function utcDay(value: FrChartDataPoint[string]): number | null {
  const plainDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''));

  if (plainDay) {
    return Date.UTC(Number(plainDay[1]), Number(plainDay[2]) - 1, Number(plainDay[3]));
  }

  if (value === null || value === undefined || value === '') {
    return null;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    : null;
}
