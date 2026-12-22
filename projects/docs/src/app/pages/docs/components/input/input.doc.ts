import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsInputPreviewComponent, InputPreviewConfig } from './previews/input-preview';

const importsCode = `import { FrInputModule } from '@frame-ui-ng/components/input';`;
const formImportsCode = `import { FormControl, ReactiveFormsModule } from '@angular/forms';
${importsCode}`;

const heroConfig: InputPreviewConfig = {
  items: [
    {
      id: 'email',
      label: 'Email',
      type: 'email',
      badge: 'Beta',
      initialValue: 'team@northwind.dev',
      description: 'We will send release updates to this address.',
    },
    {
      id: 'workspace-url',
      label: 'Workspace URL',
      kind: 'group',
      type: 'url',
      prefixText: 'https://',
      suffixIcon: 'tablerWorldWww',
      initialValue: 'northwind.design',
      description: 'Use input groups when text or icons clarify the expected format.',
    },
  ],
};

const basicConfig: InputPreviewConfig = {
  items: [
    {
      id: 'basic-email',
      label: 'Email',
      type: 'email',
      badge: 'Beta',
      initialValue: 'team@northwind.dev',
      description: 'We will send release updates to this address.',
    },
  ],
};

const invalidConfig: InputPreviewConfig = {
  items: [
    {
      id: 'account-name',
      label: 'Account name',
      type: 'text',
      initialValue: 'Northwind',
      placeholder: 'Northwind',
      reactiveInvalidDemo: true,
      error: 'An account name is required.',
      description: 'Delete the value to see the reactive validation state.',
    },
  ],
};

const groupConfig: InputPreviewConfig = {
  items: [
    {
      id: 'docs-search',
      label: 'Docs search',
      kind: 'group',
      type: 'search',
      prefixIcon: 'tablerSearch',
      prefixAddonVariant: 'ghost',
      suffixButtonLabel: 'Filter',
      suffixButtonIcon: 'tablerFilter',
      placeholder: 'Search releases, services, or teams...',
      description: 'Button addons behave like connected segments inside the same input shell.',
    },
    {
      id: 'public-url',
      label: 'Public URL',
      kind: 'group',
      type: 'url',
      prefixText: 'https://',
      suffixIcon: 'tablerLink',
      initialValue: 'northwind.dev/docs',
      description: 'Text addons are useful when part of the value is fixed or implied.',
    },
  ],
};

const stateConfig: InputPreviewConfig = {
  items: [
    {
      id: 'readonly-key',
      label: 'Readonly API key',
      type: 'text',
      initialValue: 'pk_live_northwind_docs',
      readonly: true,
      description: 'Readonly inputs keep the same structure while signaling that the value cannot be changed here.',
    },
    {
      id: 'disabled-password',
      label: 'Disabled password',
      kind: 'group',
      type: 'password',
      prefixIcon: 'tablerLock',
      initialValue: 'password',
      disabled: true,
      description: 'Disabled inputs inherit the primitive opacity treatment and block interaction.',
    },
  ],
};

const inspectorConfig: InputPreviewConfig = {
  items: [
    {
      id: 'inspector-url',
      label: 'Public URL',
      kind: 'group',
      type: 'url',
      badge: 'Live',
      prefixText: 'https://',
      suffixIcon: 'tablerLink',
      initialValue: 'northwind.dev/releases',
      description: 'Inspect the field shell, badge, addon surface, input control, description, and validation text.',
      error: 'A public URL is required.',
      tokenPrefix: 'input',
    },
  ],
};

const customStylingConfig: InputPreviewConfig = {
  style: `--frame-input-height: 2.75rem;
--frame-input-radius: var(--frame-radius-lg);
--frame-input-border: color-mix(in srgb, var(--frame-primary) 24%, var(--frame-border));`,
  items: [
    {
      id: 'custom-owner',
      label: 'Campaign owner',
      kind: 'group',
      type: 'text',
      prefixIcon: 'tablerMail',
      initialValue: 'julia@northwind.dev',
      badge: 'Team',
      description: 'This preview applies local radius, focus, badge, and addon token overrides.',
    },
  ],
};

export const INPUT_DOC: ComponentDoc = {
  slug: 'input',
  breadcrumb: 'Components / Input',

  hero: {
    id: 'input-hero',
    title: 'Preview',
    preview: {
      component: DocsInputPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info input',
    },
    manual: {
      steps: [
        {
          title: 'Import the input primitives you need for standalone fields, feedback text, and grouped addons.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: `import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FrInputModule } from '@frame-ui-ng/components/input';

emailControl = new FormControl('team@northwind.dev');`,
    },
    {
      language: 'html',
      code: `<div frInputField>
  <div frInputHeader>
    <label frInputLabel for="email">Email</label>
    <span frInputBadge>Beta</span>
  </div>

  <div frInputControl>
    <input frInput id="email" type="email" [formControl]="emailControl" />
  </div>

  <p frInputDescription>We will send release updates to this address.</p>
</div>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsInputPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'control',
          label: 'Input control',
          selector: '[data-token-target="input-control"]',
          tokens: [
            '--frame-input-height',
            '--frame-input-radius',
            '--frame-input-bg',
            '--frame-input-color',
            '--frame-input-border',
            '--frame-input-padding-x',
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
        component: DocsInputPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FrInputModule } from '@frame-ui-ng/components/input';

ownerControl = new FormControl('julia@northwind.dev');`,
        },
        {
          language: 'html',
          code: `<div class="campaign-input">
  <div frInputField>
    <div frInputHeader>
      <label frInputLabel for="campaign-owner">Campaign owner</label>
      <span frInputBadge>Team</span>
    </div>

    <div frInputGroup>
      <span frInputGroupAddon align="inline-start">
        <ng-icon name="tablerMail" size="16" />
      </span>
      <input frInputGroupInput id="campaign-owner" [formControl]="ownerControl" />
    </div>

    <p frInputDescription>
      This preview applies local radius, focus, badge, and addon token overrides.
    </p>
  </div>
</div>`,
        },
        {
          language: 'css',
          code: `.campaign-input {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic field',
      description:
        'Use the field helpers when an input needs a label, supporting text, and optional badges around the native control.',
      preview: {
        component: DocsInputPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

emailControl = new FormControl('team@northwind.dev');`,
        },
        {
          language: 'html',
          code: `<div frInputField>
  <div frInputHeader>
    <label frInputLabel for="email">Email</label>
    <span frInputBadge>Beta</span>
  </div>

  <div frInputControl>
    <input frInput id="email" type="email" [formControl]="emailControl" />
  </div>

  <p frInputDescription>We will send release updates to this address.</p>
</div>`,
        },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid with reactive forms',
      description:
        'Reactive forms can drive the invalid state directly, so the control styling and helper message stay in sync with Angular validation.',
      preview: {
        component: DocsInputPreviewComponent,
        inputs: {
          config: invalidConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrInputModule } from '@frame-ui-ng/components/input';

accountNameControl = new FormControl('Northwind', {
  validators: [Validators.required],
  nonNullable: true,
});`,
        },
        {
          language: 'html',
          code: `<div frInputField>
  <label frInputLabel for="account-name">Account name</label>

  <div frInputControl>
    <input frInput id="account-name" [formControl]="accountNameControl" />
  </div>

  <p frInputDescription>Delete the value to see the reactive validation state.</p>

  @if (accountNameControl.invalid && (accountNameControl.touched || accountNameControl.dirty)) {
    <p frInputError>An account name is required.</p>
  }
</div>`,
        },
      ],
    },
    {
      id: 'group',
      title: 'Input groups',
      description:
        'Use input groups when text, icons, or lightweight shortcuts should sit inside the same interactive shell as the input itself.',
      preview: {
        component: DocsInputPreviewComponent,
        inputs: {
          config: groupConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FrButton, FrButtonIcon, FrButtonLabel } from '@frame-ui-ng/components/button';
import { FrInputModule } from '@frame-ui-ng/components/input';

searchControl = new FormControl('');
urlControl = new FormControl('northwind.dev/docs');`,
        },
        {
          language: 'html',
          code: `<div frInputField>
  <label frInputLabel for="docs-search">Docs search</label>

  <div frInputGroup>
    <span frInputGroupAddon align="inline-start" variant="ghost">
      <ng-icon name="tablerSearch" size="16" />
    </span>

    <input
      frInputGroupInput
      id="docs-search"
      type="search"
      placeholder="Search releases, services, or teams..."
      [formControl]="searchControl"
    />

    <span frInputGroupAddon align="inline-end">
      <button frButton appearance="ghost" type="button">
        <ng-icon name="tablerFilter" size="16" frButtonIcon />
        <span frButtonLabel>Filter</span>
      </button>
    </span>
  </div>

  <p frInputDescription>Button addons behave like connected segments inside the same input shell.</p>
</div>

<div frInputField>
  <label frInputLabel for="public-url">Public URL</label>

  <div frInputGroup>
    <span frInputGroupAddon align="inline-start">
      <span frInputGroupText>https://</span>
    </span>

    <input frInputGroupInput id="public-url" [formControl]="urlControl" type="url" />

    <span frInputGroupAddon align="inline-end">
      <ng-icon name="tablerLink" size="16" />
    </span>
  </div>

  <p frInputDescription>Text addons are useful when part of the value is fixed or implied.</p>
</div>`,
        },
      ],
    },
    {
      id: 'states',
      title: 'Readonly and disabled',
      description:
        'Readonly and disabled states stay within the same primitive API, which keeps form structure stable even when behavior changes.',
      preview: {
        component: DocsInputPreviewComponent,
        inputs: {
          config: stateConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

readonlyKeyControl = new FormControl('pk_live_northwind_docs');

disabledPasswordControl = new FormControl({ value: 'password', disabled: true });`,
        },
        {
          language: 'html',
          code: `<div frInputField>
  <label frInputLabel for="readonly-key">Readonly API key</label>
  <div frInputControl>
    <input frInput id="readonly-key" [formControl]="readonlyKeyControl" [readOnly]="true" />
  </div>
  <p frInputDescription>Readonly inputs keep the same structure while signaling that the value cannot be changed here.</p>
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-input-height: var(--frame-density-control-height-lg);
  --frame-input-radius: var(--frame-radius-md);
  --frame-input-bg: var(--frame-surface);
  --frame-input-color: var(--frame-surface-foreground);
  --frame-input-border: var(--frame-border);
  --frame-input-padding-x: var(--frame-density-control-padding-x-md);
  `,
};

