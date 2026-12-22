import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { ChartModel } from '../chart.types';

@Component({
  selector: 'g[frCircularChartRenderer]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:g class="frame-chart__pie">
      @for (slice of model().slices; track slice.key) {
        <svg:g class="frame-chart__pie-slice-frame" [style.--frame-chart-order]="$index">
          <svg:path class="frame-chart__pie-slice" [attr.d]="slice.path" [attr.fill]="slice.color" />
        </svg:g>
      }
    </svg:g>
  `,
})
export class FrCircularChartRenderer {
  readonly model = input.required<ChartModel>();
}
