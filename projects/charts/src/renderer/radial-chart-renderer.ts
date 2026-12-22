import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ChartModel } from '../chart.types';

@Component({
  selector: 'g[frRadialChartRenderer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:g class="frame-chart__radial">
      @for (segment of model().radials; track segment.key) {
        <svg:path
          class="frame-chart__radial-track"
          [attr.d]="segment.trackPath"
          [attr.stroke-width]="segment.strokeWidth"
        />
        <svg:path
          class="frame-chart__radial-segment"
          pathLength="1"
          [style.--frame-chart-order]="$index"
          [attr.d]="segment.path"
          [attr.stroke]="segment.color"
          [attr.stroke-width]="segment.strokeWidth"
        />
      }
    </svg:g>
  `,
})
export class FrRadialChartRenderer {
  readonly model = input.required<ChartModel>();
}
