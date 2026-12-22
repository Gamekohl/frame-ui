import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerArrowDownRight, tablerArrowUpRight, tablerChevronDown } from '@ng-icons/tabler-icons';
import { FrChart, type FrChartDataPoint, type FrChartSeries } from '@frame-ui-ng/charts';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrSelectModule } from '@frame-ui-ng/components/select';
import { FrSkeletonModule } from '@frame-ui-ng/components/skeleton';

export interface AnalyticsMetric {
  label: string;
  /** Formatted for display, for example with `formatCurrency()`. */
  value: string;
  /** Change to the period before, `0.12` for +12 %. `null` when there is nothing to compare. */
  change: number | null;
  /** For values that are better when they fall, such as refunds. */
  lowerIsBetter?: boolean;
}

export type AnalyticsRange = '7d' | '30d' | '90d';

/**
 * Key figures and a chart for a selectable period. Load new data when `range` changes: set `loading`
 * meanwhile, or `error` when it fails.
 */
@Component({
  selector: 'app-analytics',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrChart,
    FrSelectModule,
    FrSkeletonModule,
    NgIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({ tablerArrowDownRight, tablerArrowUpRight, tablerChevronDown }),
  ],
  host: { class: 'grid gap-6', '[attr.aria-busy]': 'loading()' },
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-2xl font-semibold tracking-tight">{{ heading() }}</h1>

      <button type="button" class="w-44!" aria-label="Period" [frSelect]="ranges" [(value)]="range">
        <frame-select-value />
        <span frSelectIcon><ng-icon name="tablerChevronDown" size="16" /></span>
      </button>
      <ng-template #ranges="frSelectContent" frSelectContent>
        <frame-select-panel>
          <button frSelectItem type="button" value="7d">Last 7 days</button>
          <button frSelectItem type="button" value="30d">Last 30 days</button>
          <button frSelectItem type="button" value="90d">Last 90 days</button>
        </frame-select-panel>
      </ng-template>
    </div>

    @if (error(); as message) {
      <div frAlert variant="destructive">
        <p frAlertDescription>{{ message }}</p>
      </div>
      <button
        frButton
        appearance="outline"
        type="button"
        class="justify-self-start"
        [loading]="loading()"
        (click)="retried.emit()"
      >
        <span frButtonLabel>Try again</span>
      </button>
    } @else {
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        @if (loading()) {
          @for (placeholder of [1, 2, 3, 4]; track placeholder) {
            <div frCard>
              <div frCardContent class="grid gap-3">
                <div frSkeleton width="50%" height="0.875rem"></div>
                <div frSkeleton width="70%" height="1.75rem"></div>
                <div frSkeleton width="40%" height="0.875rem"></div>
              </div>
            </div>
          }
        } @else {
          @for (metric of metrics(); track metric.label) {
            <div frCard>
              <dl frCardContent class="grid gap-1">
                <dt class="text-sm text-muted-foreground">{{ metric.label }}</dt>
                <dd class="text-2xl font-semibold tracking-tight tabular-nums">
                  {{ metric.value }}
                </dd>
                @if (metric.change !== null) {
                  <dd
                    class="flex items-center gap-1 text-sm"
                    [class.text-destructive]="metric.change && metric.change > 0 === !!metric.lowerIsBetter"
                  >
                    <ng-icon
                      size="16"
                      aria-hidden="true"
                      [name]="metric.change < 0 ? 'tablerArrowDownRight' : 'tablerArrowUpRight'"
                    />
                    {{ percent.format(metric.change) }}
                  </dd>
                }
              </dl>
            </div>
          }
        }
      </div>

      <section frCard aria-labelledby="analytics-chart-title">
        <div frCardHeader>
          <h2 frCardTitle id="analytics-chart-title">{{ chartTitle() }}</h2>
        </div>
        <div frCardContent>
          @if (loading()) {
            <div frSkeleton height="18rem"></div>
          } @else {
            <frame-chart
              type="area"
              emptyText="No data for this period"
              [aria-label]="chartTitle()"
              [data]="data()"
              [height]="288"
              [series]="series()"
              [valueFormatter]="valueFormatter()"
              [xKey]="xKey()"
            />
          }
        </div>
      </section>
    }
  `,
})
export class Analytics {
  readonly heading = input('Analytics');
  readonly metrics = input.required<AnalyticsMetric[]>();
  readonly chartTitle = input.required<string>();
  readonly data = input.required<FrChartDataPoint[]>();
  readonly series = input.required<FrChartSeries[]>();
  /** Property of `data` with the date or name for the horizontal axis. */
  readonly xKey = input('date');
  readonly valueFormatter = input<((value: number) => string) | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly range = model<AnalyticsRange | null>('30d');
  readonly retried = output<void>();

  protected readonly percent = new Intl.NumberFormat(inject(LOCALE_ID), {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  });
}
