import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { buildCartesianChart } from './cartesian-chart';
import { chartColor, resolveColor } from './chart-colors';
import { FrChartLabel, createChartFormats, inferChartSeries, toChartLabel } from './chart-format';
import { svgPointFromPointer } from './chart-geometry';
import {
  ChartModel,
  ChartPoint,
  FrChartBarLayout,
  FrChartBarOrientation,
  FrChartClickEvent,
  FrChartCurve,
  FrChartDataPoint,
  FrChartSeries,
  FrChartSeriesType,
  FrChartType,
  ResolvedChartSeries,
} from './chart.types';
import { clampNumber, toNumber } from './chart-utils';
import { buildPieChart, buildRadialChart } from './circular-chart';
import { buildCalendarHeatmap, buildHeatmap } from './heatmap-chart';
import { FrCartesianChartRenderer } from './renderer/cartesian-chart-renderer';
import { FrCircularChartRenderer } from './renderer/circular-chart-renderer';
import { FrHeatmapChartRenderer } from './renderer/heatmap-chart-renderer';
import { FrRadialChartRenderer } from './renderer/radial-chart-renderer';

export type { FrChartLabel } from './chart-format';
export type {
  FrChartBarLayout,
  FrChartBarOrientation,
  FrChartClickEvent,
  FrChartCurve,
  FrChartDataPoint,
  FrChartSeries,
  FrChartSeriesType,
  FrChartType,
  FrChartValue,
} from './chart.types';

let nextChartId = 0;

@Component({
  selector: 'frame-chart, [frChart]',
  exportAs: 'frChart',
  imports: [
    FrCartesianChartRenderer,
    FrCircularChartRenderer,
    FrHeatmapChartRenderer,
    FrRadialChartRenderer,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'frame-chart',
    '[attr.data-type]': 'type()',
    '[attr.data-sparkline]': 'isSparkline() ? "" : null',
    '[style.--frame-chart-height.px]': 'height()',
    '(pointerleave)': 'clearActive()',
  },
  template: `
    <div class="frame-chart__plot" #plot>
      <svg
        class="frame-chart__surface"
        [attr.role]="isSparkline() ? 'img' : 'application'"
        [attr.aria-roledescription]="isSparkline() ? null : 'chart'"
        [attr.aria-label]="ariaLabel()"
        [attr.tabindex]="isSparkline() || !model().count ? null : 0"
        [attr.viewBox]="'0 0 ' + size().width + ' ' + size().height"
        [attr.preserveAspectRatio]="isCircular() ? 'xMidYMid meet' : 'none'"
        (pointermove)="handlePointerMove($event)"
        (click)="handleClick($event)"
        (keydown)="handleKeydown($event)"
        (focusout)="clearActive()"
      >
        <defs>
          <clipPath [attr.id]="clipId">
            <rect
              class="frame-chart__reveal-mask"
              [attr.x]="model().plot.x - 2"
              [attr.y]="model().plot.y - 2"
              [attr.width]="model().plot.width + 4"
              [attr.height]="model().plot.height + 4"
            />
          </clipPath>
        </defs>

        <g aria-hidden="true">
          @switch (type()) {
            @case ('pie') {
              <g frCircularChartRenderer [model]="model()"></g>
            }
            @case ('donut') {
              <g frCircularChartRenderer [model]="model()"></g>
            }
            @case ('radial') {
              <g frRadialChartRenderer [model]="model()"></g>
              @if (model().pointAt(activeIndex() ?? 0) ?? model().pointAt(0); as point) {
                <text class="frame-chart__radial-value" x="50%" y="50%" dy="-4" text-anchor="middle">
                  {{ formatValue()(point.values[0].value) }}
                </text>
                <text class="frame-chart__radial-label" x="50%" y="50%" dy="20" text-anchor="middle">
                  {{ point.label }}
                </text>
              }
            }
            @case ('heatmap') {
              <g frHeatmapChartRenderer [model]="model()"></g>
            }
            @case ('calendar-heatmap') {
              <g frHeatmapChartRenderer [model]="model()"></g>
            }
            @default {
              <g frCartesianChartRenderer [clipId]="clipId" [model]="model()"></g>
            }
          }

          <g class="frame-chart__axis frame-chart__axis--y">
            @for (tick of model().yTicks; track $index) {
              <text [attr.x]="tick.x" [attr.y]="tick.y" text-anchor="end" dominant-baseline="middle">
                {{ tick.label }}
                @if (tick.title) {
                  <svg:title>{{ tick.title }}</svg:title>
                }
              </text>
            }
          </g>
          <g class="frame-chart__axis frame-chart__axis--x">
            @for (tick of model().xTicks; track $index) {
              <text [attr.x]="tick.x" [attr.y]="tick.y" text-anchor="middle">
                {{ tick.label }}
                @if (tick.title) {
                  <svg:title>{{ tick.title }}</svg:title>
                }
              </text>
            }
          </g>

          @if (active(); as point) {
            @if (model().series.length && !model().horizontal && !isSparkline()) {
              <line
                class="frame-chart__cursor"
                [attr.x1]="point.x"
                [attr.x2]="point.x"
                [attr.y1]="model().plot.y"
                [attr.y2]="model().plot.y + model().plot.height"
              />
            }
            @for (dot of point.dots; track $index) {
              <circle class="frame-chart__dot" r="4" [attr.cx]="dot.x" [attr.cy]="dot.y" [attr.fill]="dot.color" />
            }
            @if (point.cell; as cell) {
              <rect
                class="frame-chart__heatmap-active"
                [attr.x]="cell.x"
                [attr.y]="cell.y"
                [attr.width]="cell.width"
                [attr.height]="cell.height"
              />
            }
          }
        </g>
      </svg>

      <div class="frame-chart__status" role="status">
        @if (!model().count) {
          <div class="frame-chart__empty">{{ emptyText() }}</div>
        } @else if (showTooltip() && active(); as point) {
          <div
            class="frame-chart__tooltip"
            [attr.data-side]="tooltipPosition(point).left > 70 ? 'left' : 'right'"
            [style.left.%]="tooltipPosition(point).left"
            [style.top.%]="tooltipPosition(point).top"
          >
            <div class="frame-chart__tooltip-label">{{ point.label }}</div>
            @for (item of point.values; track $index) {
              <div class="frame-chart__tooltip-row">
                <span class="frame-chart__tooltip-marker" [style.background]="item.color"></span>
                <span>{{ item.label }}</span>
                <strong>{{ formatValue()(item.value) }}</strong>
              </div>
            }
          </div>
        }
      </div>
    </div>

    @if (showLegend() && model().legendSteps.length) {
      <div class="frame-chart__heatmap-legend" aria-hidden="true">
        <span>{{ heatmapLegendLabels()[0] }}</span>
        @for (step of model().legendSteps; track $index) {
          <span class="frame-chart__heatmap-legend-step" [style.background]="step"></span>
        }
        <span>{{ heatmapLegendLabels()[1] }}</span>
      </div>
    } @else if (showLegend() && !isSparkline() && model().legend.length) {
      <div class="frame-chart__legend">
        @for (item of model().legend; track item.key) {
          @if (legendToggle() && item.toggles) {
            <button
              class="frame-chart__legend-item frame-chart__legend-button"
              type="button"
              [attr.aria-pressed]="!item.hidden"
              [attr.data-hidden]="item.hidden ? '' : null"
              (click)="toggleSeries(item.key)"
            >
              <span class="frame-chart__legend-marker" [style.background]="item.color"></span>
              {{ item.label }}
            </button>
          } @else {
            <span class="frame-chart__legend-item">
              <span class="frame-chart__legend-marker" [style.background]="item.color"></span>
              {{ item.label }}
            </span>
          }
        }
      </div>
    }
  `,
})
export class FrChart {
  protected readonly clipId = `frame-chart-reveal-${nextChartId++}`;
  private readonly formats = createChartFormats(inject(LOCALE_ID));
  private readonly plot = viewChild.required<ElementRef<HTMLElement>>('plot');

  readonly data = input<readonly FrChartDataPoint[]>([]);
  readonly series = input<readonly FrChartSeries[]>([]);
  readonly xKey = input('name');
  readonly yKey = input<string | null>(null);
  readonly type = input<FrChartType>('area');
  readonly curve = input<FrChartCurve>('smooth');
  readonly barLayout = input<FrChartBarLayout>('grouped');
  readonly barOrientation = input<FrChartBarOrientation>('vertical');
  /** Height in pixels. Without it, the chart uses `--frame-chart-height`. */
  readonly height = input(null, { transform: toNumber });
  /** Start and end of the value axis. Without them, both follow the data. */
  readonly min = input(null, { transform: toNumber });
  readonly max = input(null, { transform: toNumber });
  readonly ariaLabel = input('Chart', { alias: 'aria-label' });
  readonly emptyText = input('No chart data');
  readonly heatmapLegendLabels = input<readonly [low: string, high: string]>(['Less', 'More']);
  readonly showGrid = input(true, { transform: booleanAttribute });
  readonly showLegend = input(true, { transform: booleanAttribute });
  readonly showTooltip = input(true, { transform: booleanAttribute });
  readonly showXAxis = input(true, { transform: booleanAttribute });
  readonly showYAxis = input(true, { transform: booleanAttribute });
  readonly legendToggle = input(false, { transform: booleanAttribute });
  readonly seriesSpacing = input(0, { transform: numberAttribute });
  readonly valueFormatter = input<((value: number) => string) | null>(null);
  readonly labelFormatter = input<((value: FrChartLabel) => string) | null>(null);
  readonly activeIndex = model<number | null>(null);
  readonly hiddenSeriesKeys = model<readonly string[]>([]);
  readonly chartClick = output<FrChartClickEvent>();

  private readonly measured = signal<{ width: number; height: number } | null>(null);
  private readonly pointer = signal<ChartPoint | null>(null);

  protected readonly isSparkline = computed(() => this.type().endsWith('-sparkline'));
  protected readonly isCircular = computed(() => ['pie', 'donut', 'radial'].includes(this.type()));
  /** The server cannot measure, so it renders with the default size. */
  protected readonly size = computed(
    () =>
      this.measured() ?? { width: 640, height: this.height() ?? (this.isSparkline() ? 80 : 320) },
  );
  protected readonly formatValue = computed(() => this.valueFormatter() ?? this.formats.value);
  protected readonly model = computed(() => this.buildModel());
  protected readonly active = computed(() => {
    const index = this.activeIndex();

    return index === null ? null : this.model().pointAt(index);
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const element = this.plot().nativeElement;
      const measure = () => {
        const { width, height } = element.getBoundingClientRect();

        if (width && height) {
          this.measured.update((size) =>
            size?.width === width && size.height === height ? size : { width, height },
          );
        }
      };

      measure();

      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(measure);

        observer.observe(element);
        destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  protected handlePointerMove(event: PointerEvent): void {
    const point = this.pointFromEvent(event);

    if (point) {
      this.activeIndex.set(this.model().indexAt(point.x, point.y));
      this.pointer.set(this.model().followsPointer ? point : null);
    }
  }

  protected handleClick(event: MouseEvent): void {
    const point = this.pointFromEvent(event);
    const index = point && this.model().indexAt(point.x, point.y);

    if (index !== null) {
      this.activeIndex.set(index);
      this.emitClick(index);
    }
  }

  protected handleKeydown(event: KeyboardEvent): void {
    const { count, stepX, stepY } = this.model();
    const index = this.activeIndex();
    const steps: Record<string, number> = {
      ArrowLeft: -stepX,
      ArrowRight: stepX,
      ArrowUp: -stepY,
      ArrowDown: stepY,
      Home: -count,
      End: count,
    };

    if (event.key in steps) {
      const jumps = event.key === 'Home' || event.key === 'End' || index === null;
      const next = (index ?? 0) + (index === null && event.key !== 'End' ? 0 : steps[event.key]);

      this.pointer.set(null);
      this.activeIndex.set(jumps || (next >= 0 && next < count) ? clampNumber(next, 0, count - 1) : index);
    } else if (event.key === 'Escape' && index !== null) {
      this.clearActive();
    } else if ((event.key === 'Enter' || event.key === ' ') && index !== null) {
      this.emitClick(index);
    } else {
      return;
    }

    event.preventDefault();
  }

  protected clearActive(): void {
    this.activeIndex.set(null);
    this.pointer.set(null);
  }

  protected toggleSeries(key: string): void {
    this.hiddenSeriesKeys.update((keys) =>
      keys.includes(key) ? keys.filter((hidden) => hidden !== key) : [...keys, key],
    );
  }

  protected tooltipPosition(point: ChartPoint): { left: number; top: number } {
    const { x, y } = this.pointer() ?? point;
    const { width, height } = this.size();

    return { left: (x / width) * 100, top: (y / height) * 100 };
  }

  private emitClick(index: number): void {
    const point = this.model().pointAt(index);

    if (point) {
      const { datum, label, values } = point;

      this.chartClick.emit({ datum, index, label, type: this.type(), values });
    }
  }

  private pointFromEvent(event: MouseEvent): ChartPoint | null {
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const { width, height } = this.size();

    return rect.width ? svgPointFromPointer(event, rect, width, height) : null;
  }

  private buildModel(): ChartModel {
    const { width, height } = this.size();
    const type = this.type();
    const options = {
      barLayout: this.barLayout(),
      barOrientation: this.barOrientation(),
      curve: this.curve(),
      data: this.data(),
      formats: { ...this.formats, label: this.labelFormatter() ?? this.formats.label },
      formatValue: this.formatValue(),
      height,
      max: this.max(),
      min: this.min(),
      series: this.resolvedSeries(),
      seriesSpacing: this.seriesSpacing(),
      showGrid: this.showGrid(),
      showXAxis: this.showXAxis(),
      showYAxis: this.showYAxis(),
      type,
      width,
      xKey: this.xKey(),
      yKey: this.yKey(),
    };

    switch (type) {
      case 'pie':
      case 'donut':
        return buildPieChart(options);
      case 'radial':
        return buildRadialChart(options);
      case 'heatmap':
        return buildHeatmap(options);
      case 'calendar-heatmap':
        return buildCalendarHeatmap(options);
      default:
        return buildCartesianChart(options);
    }
  }

  private resolvedSeries(): readonly ResolvedChartSeries[] {
    const series = this.series().length
      ? this.series()
      : inferChartSeries(this.data(), [this.xKey(), this.yKey()]);
    const defaultType: FrChartSeriesType = this.type().startsWith('area')
      ? 'area'
      : /^(bar|column)/.test(this.type())
        ? 'bar'
        : 'line';

    return series.map((item, index) => ({
      key: item.key,
      color: item.color ? resolveColor(item.color) : chartColor(index),
      hidden: item.hidden || this.hiddenSeriesKeys().includes(item.key),
      label: item.label ?? toChartLabel(item.key),
      type: item.type ?? defaultType,
    }));
  }
}
