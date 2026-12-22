import { ComponentDoc } from '../../shared/models/component-doc.model';
import { ButtonPreviewConfig, DocsButtonPreviewComponent } from './previews/button-preview';

const buttonImportsCode = `import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrSpinnerModule } from '@frame-ui-ng/components/spinner';`;

const heroConfig: ButtonPreviewConfig = {
  className: 'flex flex-wrap items-center gap-3',
  items: [
    { label: 'Save changes', icon: 'tablerPlus', appearance: 'primary' },
    { label: 'Preview', appearance: 'outline' },
    { label: 'Dismiss', appearance: 'ghost' },
    { icon: 'tablerPlus', iconButton: true, appearance: 'outline', ariaLabel: 'Add item' },
  ],
};

const basicConfig: ButtonPreviewConfig = {
  items: [{ label: 'Continue', appearance: 'primary' }],
};

const appearancesConfig: ButtonPreviewConfig = {
  items: [
    { label: 'Primary', appearance: 'primary' },
    { label: 'Outline', appearance: 'outline' },
    { label: 'Ghost', appearance: 'ghost' },
  ],
};

const sizesConfig: ButtonPreviewConfig = {
  items: [
    { label: 'Small', size: 'sm', appearance: 'primary' },
    { label: 'Medium', size: 'md', appearance: 'primary' },
    { label: 'Large', size: 'lg', appearance: 'primary' },
  ],
};

const loadingConfig: ButtonPreviewConfig = {
  items: [
    {
      label: 'Saving',
      loading: true,
      loadingDisplay: 'inline',
      loadingLabel: 'Saving',
      appearance: 'primary',
      icon: 'tablerPlus',
    },
    {
      label: 'Publishing',
      loading: true,
      loadingDisplay: 'replace',
      loadingLabel: 'Publishing',
      appearance: 'outline',
      icon: 'tablerPlus',
    },
  ],
};

const linkConfig: ButtonPreviewConfig = {
  items: [
    { label: 'Open docs', href: '#', appearance: 'primary', icon: 'tablerArrowRight' },
    { label: 'Read details', href: '#', appearance: 'ghost' },
  ],
};

const iconButtonConfig: ButtonPreviewConfig = {
  items: [
    { icon: 'tablerPlus', iconButton: true, appearance: 'primary', ariaLabel: 'Add item' },
    { icon: 'tablerArrowRight', iconButton: true, appearance: 'outline', ariaLabel: 'Next step' },
    { icon: 'tablerX', iconButton: true, appearance: 'ghost', ariaLabel: 'Close dialog' },
  ],
};

const inspectorConfig: ButtonPreviewConfig = {
  items: [
    {
      label: 'Publishing',
      icon: 'tablerPlus',
      appearance: 'outline',
      size: 'lg',
      loading: true,
      loadingDisplay: 'inline',
      loadingLabel: 'Publishing',
      tokenPrefix: 'button',
    }
  ],
};

const customStylingConfig: ButtonPreviewConfig = {
  className: 'flex flex-wrap items-center gap-3',
  style: `--frame-button-height: 2.75rem;
--frame-button-padding-x: 1.25rem;
--frame-button-radius: var(--frame-radius-lg);
  --frame-button-bg: color-mix(in srgb, var(--frame-primary) 90%, black);
--frame-button-color: var(--frame-primary-foreground);
  --frame-button-icon-size: 1.125rem;
  --frame-spinner-size: 1.125rem;`,
  items: [
    { label: 'Create release', icon: 'tablerPlus', appearance: 'primary' },
    { label: 'Open checklist', appearance: 'outline' },
  ],
};

export const BUTTON_DOC: ComponentDoc = {
  slug: 'button',
  breadcrumb: 'Components / Button',

  hero: {
    id: 'button-hero',
    title: 'Preview',
    preview: {
      component: DocsButtonPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info button',
    },
    manual: {
      steps: [
        {
          title: 'Import the button primitives your template needs.',
          code: {
            language: 'ts',
            code: `import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrSpinnerModule } from '@frame-ui-ng/components/spinner';`,
          },
        },
        {
          title: 'Register the tabler icons used by your buttons.',
          code: {
            language: 'ts',
            code: `import { tablerArrowRight, tablerPlus, tablerX } from '@ng-icons/tabler-icons';

viewProviders: [provideIcons({ tablerPlus, tablerArrowRight, tablerX })]`,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: buttonImportsCode,
    },
    {
      language: 'html',
      code: `<button frButton type="button">
  <span frButtonIcon>
    <ng-icon name="tablerPlus" size="16" />
  </span>
  <span frButtonLabel>Save changes</span>
</button>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsButtonPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Button shell',
          selector: '[data-token-target="button-root"]',
          tokens: [
            '--frame-button-height',
            '--frame-button-padding-x',
            '--frame-button-radius',
            '--frame-button-bg',
            '--frame-button-color',
          ],
        },
        {
          id: 'icon',
          label: 'Button icon',
          selector: '[data-token-target="button-icon"]',
          tokens: [
            '--frame-button-icon-size',
          ],
        },
        {
          id: 'loading',
          label: 'Loading indicator',
          selector: '[data-token-target="button-loading"]',
          tokens: [
            '--frame-spinner-size',
            '--frame-spinner-stroke',
            '--frame-spinner-track-color',
            '--frame-spinner-color',
            '--frame-spinner-duration',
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
        component: DocsButtonPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<div class="release-actions">
  <button frButton type="button">
    <span frButtonIcon>
      <ng-icon name="tablerPlus" size="16" />
    </span>
    <span frButtonLabel>Create release</span>
  </button>

  <button frButton appearance="outline" type="button">
    <span frButtonLabel>Open checklist</span>
  </button>
</div>`,
        },
        {
          language: 'css',
          code: `.release-actions {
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
      description: 'Use the primary button for the main action in a section or flow.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<button frButton type="button">
  <span frButtonLabel>Continue</span>
</button>`,
        },
      ],
    },
    {
      id: 'appearances',
      title: 'Appearances',
      description:
        'Switch appearances to control emphasis, from the filled primary action to lighter outline and ghost affordances.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: appearancesConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<button frButton appearance="primary" type="button">Primary</button>
<button frButton appearance="outline" type="button">Outline</button>
<button frButton appearance="ghost" type="button">Ghost</button>`,
        },
      ],
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description:
        'Use `sm`, `md`, and `lg` to match dense toolbars, default forms, or more prominent page-level actions.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: sizesConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<button frButton size="sm" type="button">Small</button>
<button frButton size="md" type="button">Medium</button>
<button frButton size="lg" type="button">Large</button>`,
        },
      ],
    },
    {
      id: 'loading',
      title: 'Loading states',
      description:
        'Buttons can replace their content with a shared Spinner primitive or keep the label visible and show loading inline, depending on how much continuity the action needs.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: loadingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<button frButton [loading]="true" type="button">
  <span frButtonIcon>
    <ng-icon name="tablerPlus" size="16" />
  </span>
  <span frButtonLabel>Saving</span>
  <span frSpinner size="sm"></span>
</button>

<button frButton appearance="outline" [loading]="true" loadingDisplay="inline" type="button">
  <span frButtonIcon>
    <ng-icon name="tablerPlus" size="16" />
  </span>
  <span frButtonLabel>Publishing</span>
  <span frSpinner size="sm"></span>
</button>`,
        },
      ],
    },
    {
      id: 'icon-button',
      title: 'Icon buttons',
      description:
        'Use `FrIconButton` for compact icon-only actions and always provide an accessible label because there is no visible text label.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: iconButtonConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<button frIconButton aria-label="Add item" type="button">
  <span frButtonIcon>
    <ng-icon name="tablerPlus" size="16" />
  </span>
</button>

<button frIconButton appearance="outline" size="sm" aria-label="Next step" type="button">
  <span frButtonIcon>
    <ng-icon name="tablerArrowRight" size="16" />
  </span>
</button>`,
        },
      ],
    },
    {
      id: 'links',
      title: 'Anchor hosts',
      description:
        'Buttons can be rendered on anchors when the interaction is true navigation but still needs button styling.',
      preview: {
        component: DocsButtonPreviewComponent,
        inputs: {
          config: linkConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: buttonImportsCode,
        },
        {
          language: 'html',
          code: `<a frButton href="#" type="button">
  <span frButtonIcon>
    <ng-icon name="tablerArrowRight" size="16" />
  </span>
  <span frButtonLabel>Open docs</span>
</a>

<a frButton href="#" appearance="ghost">
  <span frButtonLabel>Read details</span>
</a>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-button-height: var(--frame-density-control-height-md);
  --frame-button-padding-x: var(--frame-density-control-padding-x-lg);
  --frame-button-radius: var(--frame-radius-md);
  --frame-button-shadow: var(--frame-shadow-sm);
  --frame-button-bg: var(--frame-primary);
  --frame-button-color: var(--frame-primary-foreground);
  --frame-button-border: color-mix(in srgb, var(--frame-primary) 84%, var(--frame-primary-foreground));
  --frame-button-hover-bg: color-mix(in srgb, var(--frame-button-bg) 88%, var(--frame-foreground));
  --frame-button-hover-border: var(--frame-button-border);
  --frame-button-active-bg: color-mix(in srgb, var(--frame-button-bg) 84%, var(--frame-foreground));
  --frame-button-icon-size: 1rem;
  `,
};

