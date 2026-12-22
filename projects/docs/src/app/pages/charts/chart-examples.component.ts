import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrButton } from '@frame-ui-ng/components/button';
import { FrChart } from '@frame-ui-ng/charts';
import {
  FrSheetBody,
  FrSheetClose,
  FrSheetContent,
  FrSheetDescription,
  FrSheetHeader,
  FrSheetPanel,
  FrSheetTitle,
  FrSheetTrigger,
} from '@frame-ui-ng/components/sheet';

import { DocsCodeBlockComponent } from '../docs/shared/components/docs-code-block/docs-code-block';
import { DocsTokenInspectorComponent } from '../docs/shared/components/docs-token-inspector/docs-token-inspector';
import {
  chartCategories,
  ChartExample,
  chartExamples,
  chartInspectorTargets,
  chartTokens,
} from './chart-examples.data';
import type { ChartCategoryId } from './chart-examples.data';

@Component({
  selector: 'docs-chart-examples',
  imports: [
    DocsCodeBlockComponent,
    DocsTokenInspectorComponent,
    FrButton,
    FrChart,
    FrSheetBody,
    FrSheetClose,
    FrSheetContent,
    FrSheetDescription,
    FrSheetHeader,
    FrSheetPanel,
    FrSheetTitle,
    FrSheetTrigger,
    NgTemplateOutlet,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-[minmax(0,1fr)] gap-16">
      <header>
        <h1 class="docs-heading">{{ category().label }}</h1>
        <p class="mt-2 max-w-3xl leading-relaxed text-muted-foreground">{{ category().intro }}</p>
      </header>

      <ng-template #chart let-example>
        <div class="docs-chart__head">
          <div>
            <h2>{{ example.title }}</h2>
            <p>{{ example.description }}</p>
          </div>
          <button
            class="docs-link"
            type="button"
            [frSheetTrigger]="codeSheet"
            (click)="selectedExample.set(example)"
          >
            Show code
          </button>
        </div>
        <frame-chart
          [type]="example.type"
          [barLayout]="example.barLayout ?? 'grouped'"
          [barOrientation]="example.barOrientation ?? 'vertical'"
          [curve]="example.curve ?? 'smooth'"
          [xKey]="example.xKey ?? 'month'"
          [yKey]="example.yKey ?? null"
          [data]="example.data"
          [series]="example.series"
          [legendToggle]="example.legendToggle ?? false"
          [valueFormatter]="example.valueFormatter ?? null"
          [max]="example.max ?? null"
        />
      </ng-template>

      @if (featuredExample(); as featured) {
        <article class="docs-chart docs-chart--featured">
          <ng-container
            [ngTemplateOutlet]="chart"
            [ngTemplateOutletContext]="{ $implicit: featured }"
          />
        </article>
      }

      @if (compactExamples().length) {
        <div class="docs-charts">
          @for (example of compactExamples(); track example.id) {
            <article class="docs-chart">
              <ng-container
                [ngTemplateOutlet]="chart"
                [ngTemplateOutletContext]="{ $implicit: example }"
              />
            </article>
          }
        </div>
      }

      @if (featuredExample(); as featured) {
        <section class="grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-4">
          <h2 class="docs-heading">Usage</h2>
          <p class="leading-relaxed text-muted-foreground">
            Install <code class="text-foreground">&#64;frame-ui-ng/charts</code> as described in the
            <a class="underline" routerLink="/charts/introduction">chart introduction</a>, import
            <code class="text-foreground">FrChartModule</code>, and pass your data and series.
            Colors, grid, and tooltip follow the
            <a class="underline" routerLink="/docs/theme-tokens">design tokens</a> of your theme.
          </p>
          @for (block of featured.code; track block.code) {
            <docs-code-block [code]="block.code" [language]="block.language" />
          }
        </section>
      }
    </div>

    <ng-template
      #codeSheet="frSheetContent"
      frSheetContent
      aria-label="Chart example code"
      width="min(92vw, 64rem)"
      maxWidth="100vw"
    >
      <div
        frSheetPanel
        side="right"
        scrollable
        style="inline-size: min(92vw, 64rem); max-inline-size: 100vw"
      >
        <div frSheetHeader>
          <h2 frSheetTitle>{{ selectedExample()?.title ?? 'Chart code' }}</h2>
          <p frSheetDescription>
            {{ selectedExample()?.description ?? 'Example implementation.' }}
          </p>
        </div>

        <div frSheetBody>
          <div class="flex flex-col gap-8">
            <section class="flex flex-col gap-4">
              <div>
                <h3 class="text-lg font-bold">Code</h3>
                <p class="mt-1 text-sm leading-6 text-muted-foreground">
                  Implementation snippets for the selected chart example.
                </p>
              </div>

              @for (block of selectedExample()?.code ?? []; track block.code) {
                <docs-code-block [code]="block.code" [language]="block.language" />
              }
            </section>

            @if (selectedExample()) {
              <section class="flex flex-col gap-4">
                <div>
                  <h3 class="text-lg font-bold">Token Inspector</h3>
                  <p class="mt-1 text-sm leading-6 text-muted-foreground">
                    Pick a part of the chart and change its variables. Your changes are ready to
                    copy as CSS.
                  </p>
                </div>

                <docs-token-inspector
                  [component]="chartComponent"
                  [inputs]="chartInspectorInputs()"
                  [defaults]="chartTokens"
                  [targets]="chartInspectorTargets"
                  [containerClass]="'flex min-h-85 items-center justify-center px-4 py-6'"
                />
              </section>
            }

            <section class="flex flex-col gap-4">
              <div>
                <h3 class="text-lg font-bold">Design Tokens</h3>
                <p class="mt-1 text-sm leading-6 text-muted-foreground">
                  The variables with their defaults. Set one on the chart or on any element around
                  it.
                </p>
              </div>

              <docs-code-block [code]="chartTokens" language="css" />
            </section>

            <div class="flex-1"></div>
            <div class="flex items-center justify-end gap-2">
              <button frSheetClose size="lg" frButton>Close</button>
            </div>
          </div>
        </div>
      </div>
    </ng-template>
  `,
  styles: `
    .docs-charts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
      gap: 4rem 3.5rem;
    }

    .docs-chart {
      --frame-chart-height: 15rem;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      gap: 1.25rem;
    }

    .docs-chart--featured {
      --frame-chart-height: 25rem;
    }

    .docs-chart__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .docs-chart__head h2 {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .docs-chart__head p {
      color: var(--color-muted-foreground);
      line-height: 1.5;
    }

    .docs-chart__head button {
      flex: none;
      margin-block-start: -0.5rem;
    }

    .docs-chart [data-sparkline] {
      --frame-chart-height: 7.5rem;
    }
  `,
})
export class ChartExamplesComponent {
  readonly categoryId = input.required<ChartCategoryId>({ alias: 'category' });
  protected readonly category = computed(() =>
    chartCategories.find((category) => category.id === this.categoryId())!,
  );

  protected readonly chartComponent = FrChart;
  protected readonly chartInspectorTargets = chartInspectorTargets;
  protected readonly chartTokens = chartTokens;
  protected readonly selectedExample = signal<ChartExample | null>(null);
  protected readonly visibleExamples = computed(() =>
    chartExamples.filter((example) => example.category === this.categoryId()),
  );
  protected readonly featuredExample = computed(
    () =>
      this.visibleExamples().find((example) => example.featured) ??
      this.visibleExamples()[0] ??
      null,
  );
  protected readonly compactExamples = computed(() =>
    this.visibleExamples().filter((example) => example.id !== this.featuredExample()?.id),
  );
  protected readonly chartInspectorInputs = computed(() => {
    const example = this.selectedExample() ?? this.featuredExample();

    if (!example) {
      return {};
    }

    return {
      type: example.type,
      barLayout: example.barLayout ?? 'grouped',
      barOrientation: example.barOrientation ?? 'vertical',
      curve: example.curve ?? 'smooth',
      xKey: example.xKey ?? 'month',
      yKey: example.yKey ?? null,
      data: example.data,
      series: example.series,
      legendToggle: example.legendToggle ?? false,
      valueFormatter: example.valueFormatter ?? null,
      max: example.max ?? null,
      height: 260,
      'aria-label': example.title,
    };
  });
}
