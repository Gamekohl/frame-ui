import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ChartModel } from '../chart.types';

@Component({
  selector: 'g[frHeatmapChartRenderer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:g class="frame-chart__heatmap">
      @for (cell of model().cells; track cell.key) {
        <svg:rect
          class="frame-chart__heatmap-cell"
          [style.--frame-chart-order]="$index"
          [attr.x]="cell.x"
          [attr.y]="cell.y"
          [attr.width]="cell.width"
          [attr.height]="cell.height"
          [attr.fill]="cell.color"
        />
      }
    </svg:g>
  `,
})
export class FrHeatmapChartRenderer {
  readonly model = input.required<ChartModel>();
}
