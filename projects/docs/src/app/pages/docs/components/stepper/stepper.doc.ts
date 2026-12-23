import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsStepperPreviewComponent } from './previews/stepper-preview';

const importsCode = `import { FrStepperModule } from '@frame-ui-ng/components/stepper';`;

const usageHtml = `<div frStepper>
  <ol frStepperList aria-label="Checkout">
    <li frStep>Address</li>
    <li frStep>Payment</li>
  </ol>
  <section [frStepPanel]="0">Address form</section>
  <section [frStepPanel]="1">Payment form</section>
</div>`;

const basicTs = `import { signal } from '@angular/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrStepperModule } from '@frame-ui-ng/components/stepper';

step = signal(1);`;

const basicHtml = `<div frStepper #stepper="frStepper" [(step)]="step">
  <ol frStepperList aria-label="Checkout">
    <li frStep>Address</li>
    <li frStep>Payment</li>
    <li frStep>Review</li>
  </ol>

  <section [frStepPanel]="0">Where should we send your order?</section>
  <section [frStepPanel]="1">How would you like to pay?</section>
  <section [frStepPanel]="2">Check everything once more.</section>

  <div class="stepper-actions">
    <button frButton appearance="outline" type="button" [disabled]="stepper.isFirst()" (click)="stepper.previous()">
      Back
    </button>
    <button frButton type="button" [disabled]="stepper.isLast()" (click)="stepper.next()">Next</button>
  </div>
</div>`;

const linearHtml = `<div frStepper linear #stepper="frStepper">
  <ol frStepperList aria-label="Setup">
    <li frStep>Workspace</li>
    <li frStep>Members</li>
    <li frStep>Billing</li>
  </ol>
  <div class="stepper-actions">
    <button frButton type="button" [disabled]="stepper.isLast()" (click)="stepper.next()">Continue</button>
  </div>
</div>`;

const verticalHtml = `<div frStepper orientation="vertical">
  <ol frStepperList aria-label="Release">
    <li frStep>Build <span frStepDescription>Packages and docs</span></li>
    <li frStep>Test <span frStepDescription>Units and accessibility</span></li>
    <li frStep>Publish <span frStepDescription>npm and changelog</span></li>
  </ol>
  <div>
    <section [frStepPanel]="0">All packages are built from one commit.</section>
    <section [frStepPanel]="1">Every package is tested before it goes out.</section>
    <section [frStepPanel]="2">The changelog is published with the packages.</section>
  </div>
</div>`;

const invalidHtml = `<div frStepper [step]="2">
  <ol frStepperList aria-label="Application">
    <li frStep>Profile</li>
    <li frStep invalid>Documents</li>
    <li frStep>Submit</li>
  </ol>
</div>`;

const tokens = `--frame-stepper-line-width: 4px;
--frame-stepper-indicator-radius: var(--frame-radius-sm);`;

export const STEPPER_DOC: ComponentDoc = {
  slug: 'stepper',
  breadcrumb: 'Components / Stepper',

  hero: {
    id: 'stepper-hero',
    title: 'Preview',
    preview: {
      component: DocsStepperPreviewComponent,
      inputs: { config: { mode: 'basic' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info stepper',
    },
    manual: {
      steps: [
        {
          title: 'Import the stepper module.',
          code: { language: 'ts', code: importsCode },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: importsCode },
    { language: 'html', code: usageHtml },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsStepperPreviewComponent,
      inputs: { config: { mode: 'basic' } },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Stepper',
          selector: '.frame-stepper',
          tokens: ['--frame-stepper-line-width', '--frame-stepper-indicator-radius'],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'The root counts from 0 and offers next() and previous() for your own buttons.',
      preview: {
        component: DocsStepperPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'linear',
      title: 'Linear',
      description: 'Steps ahead cannot be clicked. Call next() once the current step is valid.',
      preview: {
        component: DocsStepperPreviewComponent,
        inputs: { config: { mode: 'linear' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: linearHtml },
      ],
    },
    {
      id: 'vertical',
      title: 'Vertical with descriptions',
      description: 'Steps stand below each other, with the panel next to them.',
      preview: {
        component: DocsStepperPreviewComponent,
        inputs: { config: { mode: 'vertical' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: verticalHtml },
      ],
    },
    {
      id: 'invalid',
      title: 'Step that needs attention',
      description: 'Mark a step whose form has errors. It turns red and says so below its title.',
      preview: {
        component: DocsStepperPreviewComponent,
        inputs: { config: { mode: 'invalid' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: invalidHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
