import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsNumberInputPreviewComponent } from './previews/number-input-preview';

const importsCode = `import { FrNumberInputModule } from '@frame-ui-ng/components/number-input';`;

const usageTs = `import { signal } from '@angular/core';
${importsCode}

seats = signal<number | null>(5);`;

const usageHtml = `<frame-number-input aria-label="Seats" [min]="1" [max]="50" [(value)]="seats" />`;

const basicTs = `import { signal } from '@angular/core';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrNumberInputModule } from '@frame-ui-ng/components/number-input';

seats = signal<number | null>(5);`;

const basicHtml = `<div frField class="number-field">
  <label frFieldLabel>Seats</label>
  <frame-number-input [min]="1" [max]="50" [(value)]="seats" />
  <p frFieldDescription>Between 1 and 50.</p>
</div>`;

const decimalsTs = `weight = signal<number | null>(1.5);`;

const decimalsHtml = `<div class="number-field">
  <frame-number-input aria-label="Weight in kilograms" [min]="0" [step]="0.1" [(value)]="weight" />
</div>`;

const formsTs = `import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

quantity = new FormControl<number | null>(null, Validators.required);`;

const formsHtml = `<div frField class="number-field">
  <label frFieldLabel>Quantity</label>
  <frame-number-input placeholder="0" [min]="1" [formControl]="quantity" />
  @if (quantity.touched && quantity.invalid) {
    <p frFieldError>Enter a quantity.</p>
  }
</div>`;

const disabledHtml = `<div class="number-field">
  <frame-number-input aria-label="Seats" disabled [value]="3" />
</div>`;

const tokens = `--frame-number-input-width: 100%;
--frame-input-height: var(--frame-density-control-height-lg);
--frame-input-bg: var(--frame-surface);
--frame-input-border: var(--frame-border-strong);
--frame-input-radius: var(--frame-radius-md);`;

export const NUMBER_INPUT_DOC: ComponentDoc = {
  slug: 'number-input',
  breadcrumb: 'Components / Number Input',

  hero: {
    id: 'number-input-hero',
    title: 'Preview',
    preview: {
      component: DocsNumberInputPreviewComponent,
      inputs: { config: { mode: 'basic' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info number-input',
    },
    manual: {
      steps: [
        {
          title: 'Import the number input module.',
          code: { language: 'ts', code: importsCode },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: usageTs },
    { language: 'html', code: usageHtml },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsNumberInputPreviewComponent,
      inputs: { config: { mode: 'basic' } },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Number input',
          selector: '.frame-number-input',
          tokens: [
            '--frame-number-input-width',
            '--frame-input-height',
            '--frame-input-bg',
            '--frame-input-border',
            '--frame-input-radius',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'The buttons, the arrow keys, and typing all change the same value. A number outside the limits is corrected when the user leaves the field.',
      preview: {
        component: DocsNumberInputPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'decimals',
      title: 'Decimal steps',
      description: 'Set the step to any size. Sums stay exact.',
      preview: {
        component: DocsNumberInputPreviewComponent,
        inputs: { config: { mode: 'decimals' } },
      },
      code: [
        { language: 'ts', code: decimalsTs },
        { language: 'html', code: decimalsHtml },
      ],
    },
    {
      id: 'forms',
      title: 'Reactive forms',
      description: 'An empty field has the value null, so the required validator works as usual.',
      preview: {
        component: DocsNumberInputPreviewComponent,
        inputs: { config: { mode: 'forms' } },
      },
      code: [
        { language: 'ts', code: formsTs },
        { language: 'html', code: formsHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'A disabled field cannot be focused or changed.',
      preview: {
        component: DocsNumberInputPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
