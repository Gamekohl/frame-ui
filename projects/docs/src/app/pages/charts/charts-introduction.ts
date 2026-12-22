import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FrCornerHandles } from '@frame-ui-ng/components';
import { DocsCodeBlockComponent } from '../docs/shared/components/docs-code-block/docs-code-block';

@Component({
  selector: 'docs-chart-introduction',
  imports: [DocsCodeBlockComponent, FrCornerHandles],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="docs-article min-w-0 space-y-12">
      <header animate.enter="slide-in-enter" style="--docs-enter-delay: 90ms" class="min-w-0">
        <p class="docs-blueprint-meta mb-3">Data Visualization</p>
        <h1 class="text-4xl font-semibold tracking-tight text-foreground uppercase">Charts</h1>
        <p class="mt-3 max-w-3xl text-base leading-8 text-muted-foreground">
          Theme-aware chart patterns for dashboards, reports, and operational interfaces. Charts are
          shipped separately from
          <code class="font-mono text-foreground">&#64;frame-ui-ng/components</code> so you only add
          visualization code when your app needs it.
        </p>
      </header>

      <section
        frCornerHandles
        animate.enter="slide-in-enter"
        style="--docs-enter-delay: 150ms"
        class="min-w-0 border border-border bg-background p-4 docs-blueprint-sheet"
        aria-labelledby="charts-installation-title"
      >
        <div class="flex min-w-0 flex-col gap-2">
          <p id="charts-installation-title" class="docs-blueprint-meta">Install</p>
          <p class="text-sm leading-7 text-muted-foreground">
            Add the charts package next to your existing Frame UI setup, then import the chart
            styles once in your global stylesheet.
          </p>
        </div>

        <div class="mt-4 flex min-w-0 flex-col gap-3 text-sm">
          <docs-code-block code="npm install @frame-ui-ng/charts" language="bash"></docs-code-block>
          <docs-code-block
            code="@import '@frame-ui-ng/charts/styles.css';"
            language="css"
          ></docs-code-block>
          <docs-code-block
            code="import &#123; FrChartModule &#125; from '@frame-ui-ng/charts';"
            language="ts"
          ></docs-code-block>
          <p class="text-xs leading-6 text-muted-foreground">
            New project? Install
            <code class="font-mono text-foreground">&#64;frame-ui-ng/components</code> as well and
            load its <code class="font-mono text-foreground">styles/theme.css</code> for the colors.
          </p>
        </div>
      </section>

      <section class="flex min-w-0 flex-col gap-4" aria-labelledby="charts-basics-title">
        <h2 id="charts-basics-title" class="docs-blueprint-title">Good to know</h2>
        <dl class="grid gap-4 text-sm leading-7 text-muted-foreground sm:grid-cols-2">
          @for (item of basics; track item.title) {
            <div class="border border-border p-4">
              <dt class="font-semibold text-foreground">{{ item.title }}</dt>
              <dd class="mt-1">{{ item.text }}</dd>
            </div>
          }
        </dl>
      </section>
    </article>
  `,
})
export class ChartsIntroduction {
  protected readonly basics = [
    {
      title: 'Axis range',
      text: 'The value axis ends at a round number. Set min or max to fix it, for example max="100" for percentages.',
    },
    {
      title: 'Missing values',
      text: 'A value of null or undefined leaves a gap. It is not drawn as zero and does not appear in the tooltip.',
    },
    {
      title: 'Formatting',
      text: 'valueFormatter formats numbers and labelFormatter formats categories and dates. Without them, the chart uses the LOCALE_ID of your app.',
    },
    {
      title: 'Large data sets',
      text: 'A line with more points than pixels is reduced to the highest and lowest point per pixel. Tooltips and clicks still use the full data.',
    },
    {
      title: 'Size',
      text: 'Charts fill the width of their container. Set the height input or the --frame-chart-height variable.',
    },
    {
      title: 'Keyboard',
      text: 'Focus a chart and move with the arrow keys, Home, and End. Enter triggers chartClick, Escape closes the tooltip. Sparklines are skipped.',
    },
  ];
}
