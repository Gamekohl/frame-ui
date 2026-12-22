import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DocsCodeBlockComponent } from '../docs/shared/components/docs-code-block/docs-code-block';

@Component({
  selector: 'docs-chart-introduction',
  imports: [DocsCodeBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="docs-article max-w-4xl">
      <section>
        <h1 class="docs-heading">Add charts to your app</h1>
        <p>
          Install the package next to your existing FrameUI setup, then import the chart styles once
          in your global stylesheet.
        </p>
        <docs-code-block code="npm install @frame-ui-ng/charts" language="bash" />
        <docs-code-block code="@import '@frame-ui-ng/charts/styles.css';" language="css" />
        <docs-code-block
          code="import &#123; FrChartModule &#125; from '@frame-ui-ng/charts';"
          language="ts"
        />
        <p>
          New project? Install <code>&#64;frame-ui-ng/components</code> as well and load its
          <code>styles/theme.css</code> for the colors.
        </p>
      </section>

      <section>
        <h2>Good to know</h2>
        <dl class="docs-defs">
          @for (item of basics; track item.title) {
            <div>
              <dt>{{ item.title }}</dt>
              <dd>{{ item.text }}</dd>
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
