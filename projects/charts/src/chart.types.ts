export type FrChartType =
  | 'area'
  | 'area-sparkline'
  | 'bar'
  | 'bar-sparkline'
  | 'column-sparkline'
  | 'composed'
  | 'donut'
  | 'calendar-heatmap'
  | 'heatmap'
  | 'line'
  | 'line-sparkline'
  | 'pie'
  | 'radial';
export type FrChartCurve = 'linear' | 'sharp' | 'smooth' | 'step';
export type FrChartBarLayout = 'grouped' | 'stacked';
export type FrChartBarOrientation = 'horizontal' | 'vertical';
export type FrChartSeriesType = 'area' | 'bar' | 'line';
export type FrChartDataPoint = Record<string, Date | number | string | null | undefined>;

export interface FrChartSeries {
  readonly key: string;
  readonly label?: string;
  readonly color?: string;
  readonly hidden?: boolean;
  readonly type?: FrChartSeriesType;
}

export interface FrChartValue {
  readonly color: string;
  readonly key: string;
  readonly label: string;
  readonly value: number;
}

export interface FrChartClickEvent {
  /** The row of `data` behind the mark. Missing for heatmap cells without data. */
  readonly datum?: FrChartDataPoint;
  readonly index: number;
  readonly label: string;
  readonly type: FrChartType;
  /** Series without a value at this position are left out. */
  readonly values: readonly FrChartValue[];
}

/** Series with every default filled in. */
export interface ResolvedChartSeries {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly hidden: boolean;
  readonly type: FrChartSeriesType;
}

export interface ChartArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ChartPoint {
  readonly x: number;
  readonly y: number;
}

/** `null` marks a missing value. */
export type ChartValues = readonly (number | null)[];

export interface ChartSeriesModel extends ResolvedChartSeries {
  readonly values: ChartValues;
  readonly points: readonly (ChartPoint | null)[];
  readonly path: string;
  readonly areaPath: string;
}

export interface ChartBarModel extends ChartArea {
  readonly key: string;
  readonly color: string;
  readonly order: number;
}

export interface ChartSliceModel {
  readonly key: string;
  readonly color: string;
  readonly path: string;
  readonly startAngle: number;
  readonly endAngle: number;
}

export interface ChartRadialModel extends ChartSliceModel {
  readonly trackPath: string;
  readonly radius: number;
  readonly strokeWidth: number;
}

export interface ChartCellModel extends ChartArea {
  readonly key: string;
  readonly color: string;
}

export interface ChartTick {
  readonly label: string;
  /** Full label when `label` had to be shortened. */
  readonly title?: string;
  readonly x: number;
  readonly y: number;
}

export interface ChartLine {
  readonly x1: number;
  readonly x2: number;
  readonly y1: number;
  readonly y2: number;
}

export interface ChartLegendItem {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly hidden: boolean;
  readonly toggles: boolean;
}

/** What the chart highlights, shows in the tooltip and reports on click for one index. */
export interface ChartActivePoint {
  readonly datum?: FrChartDataPoint;
  readonly label: string;
  readonly values: readonly FrChartValue[];
  readonly x: number;
  readonly y: number;
  readonly dots?: readonly (ChartPoint & { readonly color: string })[];
  readonly cell?: ChartCellModel;
}

export interface ChartModel {
  readonly plot: ChartArea;
  /** Number of indexes that can be active. */
  readonly count: number;
  /** How far the arrow keys move the active index. */
  readonly stepX: number;
  readonly stepY: number;
  readonly horizontal: boolean;
  /** The tooltip follows the pointer instead of staying at the mark. */
  readonly followsPointer: boolean;
  readonly gridLines: readonly ChartLine[];
  readonly zeroLine: ChartLine | null;
  readonly xTicks: readonly ChartTick[];
  readonly yTicks: readonly ChartTick[];
  readonly series: readonly ChartSeriesModel[];
  readonly bars: readonly ChartBarModel[];
  readonly slices: readonly ChartSliceModel[];
  readonly radials: readonly ChartRadialModel[];
  readonly cells: readonly ChartCellModel[];
  readonly legend: readonly ChartLegendItem[];
  readonly legendSteps: readonly string[];
  readonly indexAt: (x: number, y: number) => number | null;
  readonly pointAt: (index: number) => ChartActivePoint | null;
}
