import { ComponentDoc } from '../../shared/models/component-doc.model';
import { AlertPreviewConfig, DocsAlertPreviewComponent } from './previews/alert-preview';

const alertImportsCode = `import { FrAlertModule } from '@frame-ui-ng/components/alert';`;

const heroConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  items: [
    {
      icon: 'tablerInfoCircle',
      variant: 'info',
      title: 'Scheduled maintenance tonight',
      description:
        'Dashboard exports will be briefly unavailable from 23:00 to 23:30 while reporting infrastructure is upgraded.',
    },
  ],
};

const basicConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  items: [
    {
      icon: 'tablerInfoCircle',
      title: 'Heads up',
      description:
        'Use alerts for important context, status changes, or system guidance that should remain visible near the related workflow.',
    },
  ],
};

const variantsConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  items: [
    {
      icon: 'tablerInfoCircle',
      variant: 'info',
      title: 'Information',
      description:
        'Share neutral system context, rollout notes, or guidance before someone makes a decision.',
    },
    {
      icon: 'tablerCheck',
      variant: 'success',
      title: 'Success',
      description:
        'Confirm completed work, successful submissions, or background jobs that finished as expected.',
    },
    {
      icon: 'tablerExclamationCircle',
      variant: 'danger',
      title: 'Caution',
      description:
        'Warn about risky steps, incomplete setup, or edge cases that deserve extra attention.',
    },
    {
      icon: 'tablerX',
      variant: 'destructive',
      title: 'Destructive',
      description:
        'Call out permanent loss, failed operations, or urgent states that need immediate action.',
    },
  ],
};

const richContentConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  items: [
    {
      icon: 'tablerInfoCircle',
      variant: 'danger',
      title: 'Payment verification needed',
      description:
        'This workspace cannot invite new members until the billing contact confirms the updated card details.',
      meta: 'Remind owners before the renewal date to avoid access interruptions.',
    },
  ],
};

const inspectorConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  items: [
    {
      icon: 'tablerInfoCircle',
      variant: 'danger',
      title: 'Action required',
      description:
        'Review the validation summary before publishing so missing data does not reach production.',
    },
  ],
};

const customStylingConfig: AlertPreviewConfig = {
  className: 'grid w-full max-w-2xl gap-4',
  style: `--frame-alert-bg: color-mix(in srgb, var(--frame-primary) 9%, var(--frame-surface));
--frame-alert-border: color-mix(in srgb, var(--frame-primary) 24%, transparent);
--frame-alert-radius: var(--frame-radius-lg);
--frame-alert-padding: 1.125rem;
--frame-alert-icon-size: 1.25rem;`,
  items: [
    {
      icon: 'tablerInfoCircle',
      variant: 'info',
      title: 'Release notes available',
      description:
        'Highlight launch details with a softer branded surface while keeping the core alert structure intact.',
    },
  ],
};

export const ALERT_DOC: ComponentDoc = {
  slug: 'alert',
  breadcrumb: 'Components / Alert',

  hero: {
    id: 'alert-hero',
    title: 'Preview',
    preview: {
      component: DocsAlertPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info alert',
    },
    manual: {
      steps: [
        {
          title: 'Import the alert primitives into your component.',
          code: {
            language: 'ts',
            code: `import { FrAlertModule } from '@frame-ui-ng/components/alert';`,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: alertImportsCode,
    },
    {
      language: 'html',
      code: `<section frAlert [variant]="'info'">
  <ng-icon frAlertIcon name="tablerInfoCircle" />
  <h3 frAlertTitle>Scheduled maintenance tonight</h3>
  <p frAlertDescription>
    Dashboard exports will be briefly unavailable from 23:00 to 23:30 while reporting infrastructure is upgraded.
  </p>
</section>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsAlertPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'container',
          label: 'Alert container',
          selector: '[data-token-target="container"]',
          tokens: [
            '--frame-alert-bg',
            '--frame-alert-border',
            '--frame-alert-color',
            '--frame-alert-radius',
            '--frame-alert-padding',
          ],
        },
        {
          id: 'icon',
          label: 'Leading icon',
          selector: '[data-token-target="icon"]',
          tokens: [
            '--frame-alert-icon-size',
          ],
        },
      ],
    },
  },

  styling: {
    description: 'Set the variables on a wrapper, so only the components inside it change.',
    preview: {
      id: 'custom-styling-preview',
      title: 'Custom Styling Preview',
      description: 'The same component with a few variables set.',
      preview: {
        component: DocsAlertPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: alertImportsCode,
        },
        {
          language: 'html',
          code: `<div class="release-alert">
  <section frAlert [variant]="'info'">
    <ng-icon frAlertIcon name="tablerInfoCircle" />
    <h3 frAlertTitle>Release notes available</h3>
    <p frAlertDescription>
      Highlight launch details with a softer branded surface while keeping the core alert structure intact.
    </p>
  </section>
</div>`,
        },
        {
          language: 'css',
          code: `.release-alert {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'A straightforward informational alert with a title, description, and leading icon.',
      preview: {
        component: DocsAlertPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: alertImportsCode,
        },
        {
          language: 'html',
          code: `<section frAlert>
  <ng-icon frAlertIcon name="tablerInfoCircle" />
  <h3 frAlertTitle>Heads up</h3>
  <p frAlertDescription>
    Use alerts for important context, status changes, or system guidance that should remain visible near the related workflow.
  </p>
</section>`,
        },
      ],
    },
    {
      id: 'variants',
      title: 'Variants',
      description:
        'Switch the variant input to match the tone of the message, from neutral guidance to confirmation, caution, or destructive states.',
      preview: {
        component: DocsAlertPreviewComponent,
        inputs: {
          config: variantsConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: alertImportsCode,
        },
        {
          language: 'html',
          code: `<section frAlert [variant]="'info'">
  <ng-icon frAlertIcon name="tablerInfoCircle" />
  <h3 frAlertTitle>Information</h3>
  <p frAlertDescription>Share neutral system context before someone makes a decision.</p>
</section>

<section frAlert [variant]="'success'">
  <ng-icon frAlertIcon name="tablerCheck" />
  <h3 frAlertTitle>Success</h3>
  <p frAlertDescription>Confirm completed work or successful submissions.</p>
</section>

<section frAlert [variant]="'danger'">
  <ng-icon frAlertIcon name="tablerExclamationCircle" />
  <h3 frAlertTitle>Caution</h3>
  <p frAlertDescription>Warn about risky steps or incomplete setup.</p>
</section>

<section frAlert [variant]="'destructive'">
  <ng-icon frAlertIcon name="tablerX" />
  <h3 frAlertTitle>Destructive</h3>
  <p frAlertDescription>Call out failed operations or permanent loss.</p>
</section>`,
        },
      ],
    },
    {
      id: 'rich-content',
      title: 'Supporting content',
      description:
        'Additional non-title content stays in the message column, which makes room for short follow-up guidance beneath the main description.',
      preview: {
        component: DocsAlertPreviewComponent,
        inputs: {
          config: richContentConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: alertImportsCode,
        },
        {
          language: 'html',
          code: `<section frAlert [variant]="'danger'">
  <ng-icon frAlertIcon name="tablerExclamationCircle" />
  <h3 frAlertTitle>Payment verification needed</h3>
  <p frAlertDescription>
    This workspace cannot invite new members until the billing contact confirms the updated card details.
  </p>
  <p class="mt-3 text-sm text-muted-foreground">
    Remind owners before the renewal date to avoid access interruptions.
  </p>
</section>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-alert-bg: var(--frame-surface);
  --frame-alert-border: var(--frame-border);
  --frame-alert-color: var(--frame-surface-foreground);
  --frame-alert-radius: var(--frame-radius-md);
  --frame-alert-padding: var(--frame-density-panel-padding-md);
  --frame-alert-icon-size: 1rem;
  `,
};

