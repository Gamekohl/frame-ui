import { ComponentDoc } from '../../shared/models/component-doc.model';
import { CheckboxPreviewConfig, DocsCheckboxPreviewComponent } from './previews/checkbox-preview';

const checkboxImportsCode = `import { FrCheckboxModule } from '@frame-ui-ng/components/checkbox';`;

const heroConfig: CheckboxPreviewConfig = {
  items: [
    { label: 'Enable release notifications', checked: true },
    { label: 'Include beta features', indeterminate: true },
    { label: 'Require approval before merge', disabled: true },
  ],
};

const basicConfig: CheckboxPreviewConfig = {
  items: [{ label: 'Accept terms and conditions' }],
};

const checkedConfig: CheckboxPreviewConfig = {
  items: [
    { label: 'Email updates', checked: true },
    { label: 'SMS alerts', checked: false },
  ],
};

const indeterminateConfig: CheckboxPreviewConfig = {
  items: [
    { label: 'Select project permissions', indeterminate: true },
  ],
};

const disabledConfig: CheckboxPreviewConfig = {
  items: [
    { label: 'Locked until verification is complete', disabled: true },
    { label: 'Previously selected option', checked: true, disabled: true },
  ],
};

const invalidConfig: CheckboxPreviewConfig = {
  items: [
    { label: 'Accept security policy before continuing', invalid: true },
  ],
};

const inspectorConfig: CheckboxPreviewConfig = {
  items: [
    {
      label: 'Allow workspace members to publish changes',
      checked: true,
      tokenPrefix: 'checked',
    },
    {
      label: 'Inherited from organization policy',
      tokenPrefix: 'mixed',
    },
  ],
};

const customStylingConfig: CheckboxPreviewConfig = {
  style: `--frame-checkbox-size: 1.125rem;
--frame-checkbox-radius: var(--frame-radius-sm);
--frame-checkbox-border: color-mix(in srgb, var(--frame-primary) 24%, var(--frame-border));
--frame-checkbox-checked-bg: green;`,
  items: [
    { label: 'Use compact approval flow', checked: true },
    { label: 'Send rollout summary to Slack', indeterminate: true },
  ],
};

export const CHECKBOX_DOC: ComponentDoc = {
  slug: 'checkbox',
  breadcrumb: 'Components / Checkbox',

  hero: {
    id: 'checkbox-hero',
    title: 'Preview',
    preview: {
      component: DocsCheckboxPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info checkbox',
    },
    manual: {
      steps: [
        {
          title: 'Import the checkbox primitives for the input, field wrapper, and label.',
          code: {
            language: 'ts',
            code: checkboxImportsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: checkboxImportsCode,
    },
    {
      language: 'html',
      code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" />
  <span frCheckboxLabel>Accept terms and conditions</span>
</label>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsCheckboxPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'box',
          label: 'Checkbox box',
          selector: '[data-token-target="checked-box"]',
          tokens: [
            '--frame-checkbox-size',
            '--frame-checkbox-bg',
            '--frame-checkbox-border',
            '--frame-checkbox-radius',
            '--frame-checkbox-checked-bg',
            '--frame-checkbox-checked-color',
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
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<div class="approval-checkboxes">
  <label frCheckboxField>
    <input frCheckbox type="checkbox" checked />
    <span frCheckboxLabel>Use compact approval flow</span>
  </label>

  <label frCheckboxField>
    <input frCheckbox type="checkbox" [indeterminate]="true" />
    <span frCheckboxLabel>Send rollout summary to Slack</span>
  </label>
</div>`,
        },
        {
          language: 'css',
          code: `.approval-checkboxes {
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
      description: 'Use a checkbox for independent yes/no choices that can be toggled without affecting sibling options.',
      preview: {
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" />
  <span frCheckboxLabel>Accept terms and conditions</span>
</label>`,
        },
      ],
    },
    {
      id: 'checked',
      title: 'Checked and unchecked',
      description: 'Use checked state to reflect persisted preferences or current selections directly from your native form model.',
      preview: {
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: checkedConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" checked />
  <span frCheckboxLabel>Email updates</span>
</label>

<label frCheckboxField>
  <input frCheckbox type="checkbox" />
  <span frCheckboxLabel>SMS alerts</span>
</label>`,
        },
      ],
    },
    {
      id: 'indeterminate',
      title: 'Indeterminate',
      description: 'Use the indeterminate state for partial selection, inherited settings, or parent rows in hierarchical checklists.',
      preview: {
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: indeterminateConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" [indeterminate]="true" />
  <span frCheckboxLabel>Select project permissions</span>
</label>`,
        },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'Disable a checkbox when a policy or upstream dependency temporarily prevents changes while still showing the current state.',
      preview: {
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: disabledConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" disabled />
  <span frCheckboxLabel>Locked until verification is complete</span>
</label>

<label frCheckboxField>
  <input frCheckbox type="checkbox" checked disabled />
  <span frCheckboxLabel>Previously selected option</span>
</label>`,
        },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid',
      description: 'Use the native invalid hook when a required checkbox needs attention before form submission can continue.',
      preview: {
        component: DocsCheckboxPreviewComponent,
        inputs: {
          config: invalidConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: checkboxImportsCode,
        },
        {
          language: 'html',
          code: `<label frCheckboxField>
  <input frCheckbox type="checkbox" aria-invalid="true" />
  <span frCheckboxLabel>Accept security policy before continuing</span>
</label>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-checkbox-size: 1rem;
  --frame-checkbox-radius: var(--frame-radius-sm);
  --frame-checkbox-bg: var(--frame-surface);
  --frame-checkbox-border: var(--frame-border);
  --frame-checkbox-checked-bg: var(--frame-primary);
  --frame-checkbox-checked-color: var(--frame-primary-foreground);
  `,
};

