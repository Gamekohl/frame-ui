import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsSwitchPreviewComponent, SwitchPreviewConfig } from './previews/switch-preview';

const importsCode = `import { FrSwitchModule } from '@frame-ui-ng/components/switch';`;
const formImportsCode = `import { FormControl, ReactiveFormsModule } from '@angular/forms';
${importsCode}`;

const heroConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'hero-release',
      label: 'Release notifications',
      description: 'Notify workspace members when a rollout completes.',
      initialChecked: true,
      icon: 'tablerBell',
    },
    {
      id: 'hero-mode',
      label: 'System dark mode',
      description: 'Follow the operating system appearance automatically.',
      icon: 'tablerMoonStars',
    },
  ],
};

const basicConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'basic-switch',
      label: 'Enable release notifications',
      description: 'Notify workspace members when a rollout completes.',
      initialChecked: true,
      icon: 'tablerBell',
    },
  ],
};

const sizeConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'default-size',
      label: 'Default switch size',
      description: 'Use the default size for full-size form rows and settings pages.',
      initialChecked: true,
      icon: 'tablerRocket',
    },
    {
      id: 'small-size',
      label: 'Small switch size',
      description: 'Use the compact size when space is limited inside dense toolbars or filters.',
      size: 'sm',
      initialChecked: true,
      icon: 'tablerDeviceDesktop',
    },
  ],
};

const disabledConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'disabled-off',
      label: 'Managed by organization policy',
      description: 'This setting can only be changed by an admin.',
      disabled: true,
      icon: 'tablerLock',
    },
    {
      id: 'disabled-on',
      label: 'Security review required',
      description: 'This protection stays enabled until the review is complete.',
      initialChecked: true,
      disabled: true,
      icon: 'tablerShieldCheck',
    },
  ],
};

const invalidConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'required-approval',
      label: 'I confirm the production rollout checklist is complete',
      description:
        'Turn this off to see the reactive validation state driven by Validators.requiredTrue.',
      initialChecked: true,
      reactiveRequiredDemo: true,
      error: 'Confirmation is required before continuing.',
      icon: 'tablerShieldCheck',
    },
  ],
};

const inspectorConfig: SwitchPreviewConfig = {
  items: [
    {
      id: 'inspector-switch',
      label: 'Automatic workspace backups',
      description: 'Inspect the field, control, content stack, label, helper text, and error copy.',
      initialChecked: true,
      reactiveRequiredDemo: true,
      error: 'Automatic backups must remain enabled.',
      icon: 'tablerDeviceDesktop',
      tokenPrefix: 'switch',
    },
  ],
};

const customStylingConfig: SwitchPreviewConfig = {
  style: `--frame-switch-height: 1.5rem;
--frame-switch-bg: color-mix(in srgb, var(--frame-muted) 82%, var(--frame-surface));
--frame-switch-checked-bg: green;`,
  items: [
    {
      id: 'custom-switch',
      label: 'Enable guided setup',
      description:
        'This preview sets the height and both track colors.',
      initialChecked: true,
      icon: 'tablerRocket',
    },
  ],
};

export const SWITCH_DOC: ComponentDoc = {
  slug: 'switch',
  breadcrumb: 'Components / Switch',

  hero: {
    id: 'switch-hero',
    title: 'Preview',
    preview: {
      component: DocsSwitchPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info switch',
    },
    manual: {
      steps: [
        {
          title:
            'Import the switch primitives for the control, content stack, and optional helper text.',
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
import { FrSwitchModule } from '@frame-ui-ng/components/switch';

notificationsControl = new FormControl(true, { nonNullable: true });`,
    },
    {
      language: 'html',
      code: `<label frSwitchField>
  <input frSwitch type="checkbox" [formControl]="notificationsControl" />

  <span frSwitchContent>
    <span frSwitchLabel>Enable release notifications</span>
    <span frSwitchDescription>Notify workspace members when a rollout completes.</span>
  </span>
</label>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsSwitchPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'control',
          label: 'Switch control',
          selector: '[data-token-target="switch-control"]',
          tokens: [
            '--frame-switch-height',
            '--frame-switch-radius',
            '--frame-switch-bg',
            '--frame-switch-checked-bg',
            '--frame-switch-thumb-bg',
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
        component: DocsSwitchPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

guidedSetupControl = new FormControl(true, { nonNullable: true });`,
        },
        {
          language: 'html',
          code: `<div class="guided-setup-switch">
  <label frSwitchField>
    <input frSwitch type="checkbox" [formControl]="guidedSetupControl" />

    <span frSwitchContent>
      <span frSwitchLabel>Enable guided setup</span>
      <span frSwitchDescription>
        This preview sets the height and both track colors.
      </span>
    </span>
  </label>
</div>`,
        },
        {
          language: 'css',
          code: `.guided-setup-switch {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic switch',
      description:
        'Use a switch for immediate on/off settings where the current state should be visible without opening another surface.',
      preview: {
        component: DocsSwitchPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

notificationsControl = new FormControl(true, { nonNullable: true });`,
        },
        {
          language: 'html',
          code: `<label frSwitchField>
  <input frSwitch type="checkbox" [formControl]="notificationsControl" />

  <span frSwitchContent>
    <span frSwitchLabel>Enable release notifications</span>
    <span frSwitchDescription>Notify workspace members when a rollout completes.</span>
  </span>
</label>`,
        },
      ],
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description:
        'Use the default size for settings pages and the small size when switches sit inside denser toolbars or filters.',
      preview: {
        component: DocsSwitchPreviewComponent,
        inputs: {
          config: sizeConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<label frSwitchField>
  <input frSwitch type="checkbox" checked />
  <span frSwitchContent>
    <span frSwitchLabel>Default switch size</span>
    <span frSwitchDescription>Use the default size for full-size form rows and settings pages.</span>
  </span>
</label>

<label frSwitchField>
  <input frSwitch type="checkbox" size="sm" checked />
  <span frSwitchContent>
    <span frSwitchLabel>Small switch size</span>
    <span frSwitchDescription>Use the compact size when space is limited inside dense toolbars or filters.</span>
  </span>
</label>`,
        },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled state',
      description:
        'Disable a switch when a policy or upstream dependency temporarily prevents changes while still exposing the current state.',
      preview: {
        component: DocsSwitchPreviewComponent,
        inputs: {
          config: disabledConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

managedControl = new FormControl({ value: false, disabled: true }, { nonNullable: true });
securityControl = new FormControl({ value: true, disabled: true }, { nonNullable: true });`,
        },
        {
          language: 'html',
          code: `<label frSwitchField>
  <input frSwitch type="checkbox" [formControl]="managedControl" />
  <span frSwitchContent>
    <span frSwitchLabel>Managed by organization policy</span>
    <span frSwitchDescription>This setting can only be changed by an admin.</span>
  </span>
</label>`,
        },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid with reactive forms',
      description:
        'Reactive forms can drive required confirmation flows directly, so the switch track and error text stay synchronized with Angular validation.',
      preview: {
        component: DocsSwitchPreviewComponent,
        inputs: {
          config: invalidConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrSwitchModule } from '@frame-ui-ng/components/switch';

confirmationControl = new FormControl(true, {
  nonNullable: true,
  validators: [Validators.requiredTrue],
});`,
        },
        {
          language: 'html',
          code: `<label frSwitchField>
  <input frSwitch type="checkbox" [formControl]="confirmationControl" />

  <span frSwitchContent>
    <span frSwitchLabel>I confirm the production rollout checklist is complete</span>
    <span frSwitchDescription>
      Turn this off to see the reactive validation state driven by Validators.requiredTrue.
    </span>

    @if (confirmationControl.invalid && (confirmationControl.touched || confirmationControl.dirty)) {
      <span frSwitchError>Confirmation is required before continuing.</span>
    }
  </span>
</label>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-switch-height: 1.25rem;
  --frame-switch-radius: var(--frame-radius-sm);
  --frame-switch-bg: var(--frame-border);
  --frame-switch-checked-bg: var(--frame-primary);
  --frame-switch-thumb-bg: var(--frame-background);
  `,
};
