import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ChartModel } from '../chart.types';

@Component({
  selector: 'g[frCartesianChartRenderer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:g class="frame-chart__grid">
      @for (line of model().gridLines; track $index) {
        <svg:line [attr.x1]="line.x1" [attr.x2]="line.x2" [attr.y1]="line.y1" [attr.y2]="line.y2" />
      }
    </svg:g>

    @if (model().zeroLine; as line) {
      <svg:line
        class="frame-chart__zero-line"
        [attr.x1]="line.x1"
        [attr.x2]="line.x2"
        [attr.y1]="line.y1"
        [attr.y2]="line.y2"
      />
    }

    <svg:g class="frame-chart__bars" [attr.data-horizontal]="model().horizontal ? '' : null">
      @for (bar of model().bars; track bar.key) {
        <svg:rect
          class="frame-chart__bar"
          [style.--frame-chart-order]="bar.order"
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          [attr.width]="bar.width"
          [attr.height]="bar.height"
          [attr.fill]="bar.color"
        />
      }
    </svg:g>

    <svg:g class="frame-chart__series" [attr.clip-path]="'url(#' + clipId() + ')'">
      @for (series of model().series; track series.key) {
        @if (series.areaPath) {
          <svg:path class="frame-chart__area" [attr.d]="series.areaPath" [attr.fill]="series.color" />
        }
        @if (series.path) {
          <svg:path class="frame-chart__line" [attr.d]="series.path" [attr.stroke]="series.color" />
        }
      }
    </svg:g>
  `,
})
export class FrCartesianChartRenderer {
  readonly model = input.required<ChartModel>();
  readonly clipId = input.required<string>();
}
