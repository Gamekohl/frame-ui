import {
  ChartModel,
  FrChartBarLayout,
  FrChartBarOrientation,
  FrChartCurve,
  FrChartDataPoint,
  FrChartType,
  ResolvedChartSeries,
} from './chart.types';
import { ChartFormats } from './chart-format';

export interface ChartModelOptions {
  readonly barLayout: FrChartBarLayout;
  readonly barOrientation: FrChartBarOrientation;
  readonly curve: FrChartCurve;
  readonly data: readonly FrChartDataPoint[];
  readonly formats: ChartFormats;
  readonly formatValue: (value: number) => string;
  readonly height: number;
  readonly max: number | null;
  readonly min: number | null;
  readonly series: readonly ResolvedChartSeries[];
  readonly seriesSpacing: number;
  readonly showGrid: boolean;
  readonly showXAxis: boolean;
  readonly showYAxis: boolean;
  readonly type: FrChartType;
  readonly width: number;
  readonly xKey: string;
  readonly yKey: string | null;
}

/** Each chart type fills in only what it draws. */
export const EMPTY_MODEL: ChartModel = {
  plot: { x: 0, y: 0, width: 1, height: 1 },
  count: 0,
  stepX: 1,
  stepY: 1,
  horizontal: false,
  followsPointer: false,
  gridLines: [],
  zeroLine: null,
  xTicks: [],
  yTicks: [],
  series: [],
  bars: [],
  slices: [],
  radials: [],
  cells: [],
  legend: [],
  legendSteps: [],
  indexAt: () => null,
  pointAt: () => null,
};
