import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsSelectPreviewComponent, SelectPreviewConfig } from './previews/select-preview';

const importsCode = `import { FrSelectModule } from '@frame-ui-ng/components/select';`;
const formImportsCode = `import { FormControl, ReactiveFormsModule } from '@angular/forms';
${importsCode}`;

const frameworkGroups = [
  {
    label: 'Frontend',
    items: [
      {
        value: 'angular',
        label: 'Angular',
        description: 'Signals, SSR, and typed tooling for large apps.',
        icon: 'tablerRocket',
      },
      {
        value: 'react',
        label: 'React',
        description: 'Flexible rendering model for product surfaces.',
        icon: 'tablerDevices',
      },
      {
        value: 'vue',
        label: 'Vue',
        description: 'Single-file components with progressive adoption.',
        icon: 'tablerLeaf',
      },
    ],
  },
  {
    label: 'Content',
    items: [
      {
        value: 'marketing',
        label: 'Marketing site',
        description: 'Docs, campaigns, and public launch pages.',
        icon: 'tablerWorld',
      },
      {
        value: 'FrameUI',
        label: 'FrameUI',
        description: 'Tokens, primitives, and shared UI governance.',
        icon: 'tablerPalette',
      },
    ],
  },
];

const heroConfig: SelectPreviewConfig = {
  placeholder: 'Choose an environment',
  leadingIcon: 'tablerStack2',
  initialValue: 'production',
  indicatorPosition: 'end',
  groups: [
    {
      items: [
        { value: 'production', label: 'Production', icon: 'tablerStack2' },
        { value: 'preview', label: 'Preview', icon: 'tablerDevices' },
        { value: 'development', label: 'Development', icon: 'tablerRocket' },
      ],
    },
  ],
};

const basicConfig: SelectPreviewConfig = {
  placeholder: 'Choose an environment',
  leadingIcon: 'tablerStack2',
  initialValue: 'production',
  indicatorPosition: 'end',
  groups: [
    {
      items: [
        { value: 'production', label: 'Production', icon: 'tablerStack2' },
        { value: 'preview', label: 'Preview', icon: 'tablerDevices' },
        { value: 'development', label: 'Development', icon: 'tablerRocket' },
      ],
    },
  ],
};

const groupedConfig: SelectPreviewConfig = {
  placeholder: 'Choose a surface',
  initialValue: 'marketing',
  groups: frameworkGroups,
};

const invalidConfig: SelectPreviewConfig = {
  placeholder: 'Choose a release channel',
  initialValue: null,
  reactiveInvalidDemo: true,
  invalidMessage: 'A release channel is required.',
  groups: [
    {
      items: [
        { value: 'alpha', label: 'Alpha', icon: 'tablerRocket' },
        { value: 'beta', label: 'Beta', icon: 'tablerCircleCheck' },
        { value: 'stable', label: 'Stable', icon: 'tablerCheck' },
      ],
    },
  ],
};

const disabledConfig: SelectPreviewConfig = {
  placeholder: 'Choose a template',
  initialValue: 'brief',
  disabled: true,
  groups: [
    {
      items: [
        { value: 'brief', label: 'Project brief', icon: 'tablerFileDescription' },
        { value: 'roadmap', label: 'Roadmap', icon: 'tablerArrowRight' },
      ],
    },
  ],
};

const inspectorConfig: SelectPreviewConfig = {
  placeholder: 'Choose a template',
  initialValue: 'brief',
  indicatorPosition: 'end',
  staticPanel: true,
  tokenPrefix: 'select',
  groups: [
    {
      label: 'Templates',
      items: [
        {
          value: 'brief',
          label: 'Project brief',
          description: 'Narrative overview for product and launch work.',
          icon: 'tablerFileDescription',
          indicatorIcon: 'tablerCheck',
        },
        {
          value: 'roadmap',
          label: 'Roadmap',
          description: 'Milestones, sequencing, and delivery scope.',
          icon: 'tablerArrowRight',
          indicatorIcon: 'tablerCheck',
        },
      ],
    },
  ],
};

const customStylingConfig: SelectPreviewConfig = {
  style: `--frame-select-radius: var(--frame-radius-lg);
--frame-select-height: 2.75rem;
--frame-select-border: color-mix(in srgb, var(--frame-primary) 26%, var(--frame-border));`,
  placeholder: 'Choose a campaign type',
  initialValue: 'launch',
  indicatorPosition: 'end',
  staticPanel: true,
  groups: [
    {
      items: [
        { value: 'launch', label: 'Launch', icon: 'tablerRocket' },
        { value: 'docs', label: 'Documentation', icon: 'tablerFileDescription' },
        { value: 'brand', label: 'Brand refresh', icon: 'tablerPalette' },
      ],
    },
  ],
};

export const SELECT_DOC: ComponentDoc = {
  slug: 'select',
  breadcrumb: 'Components / Select',

  hero: {
    id: 'select-hero',
    title: 'Preview',
    preview: {
      component: DocsSelectPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info select',
    },
    manual: {
      steps: [
        {
          title: 'Import the trigger, content, and item primitives you need for the select composition.',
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
import { FrSelectModule } from '@frame-ui-ng/components/select';

frameworkControl = new FormControl<string | null>('angular');`,
    },
    {
      language: 'html',
      code: `<button [frSelect]="frameworkMenu" aria-label="Framework" [formControl]="frameworkControl" indicatorPosition="end" type="button">
  <frame-select-value placeholder="Choose a framework"></frame-select-value>
  <span frSelectIcon>
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

<ng-template #frameworkMenu="frSelectContent" frSelectContent>
  <frame-select-panel>
    <frame-select-group>
      <button frSelectItem value="angular" label="Angular">
        <span>Angular</span>
      </button>
      <button frSelectItem value="react" label="React">
        <span>React</span>
      </button>
    </frame-select-group>
  </frame-select-panel>
</ng-template>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsSelectPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'trigger',
          label: 'Trigger shell',
          selector: '[data-token-target="select-trigger"]',
          tokens: [
            '--frame-select-height',
            '--frame-select-min-width',
            '--frame-select-radius',
            '--frame-select-padding-x',
          ],
        },
        {
          id: 'panel',
          label: 'Panel',
          selector: '[data-token-target="select-panel"]',
          tokens: [
            '--frame-select-panel-max-height',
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
        component: DocsSelectPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

campaignControl = new FormControl<string | null>('launch');`,
        },
        {
          language: 'html',
          code: `<div class="campaign-select">
  <button [frSelect]="campaignMenu" aria-label="Campaign type" [formControl]="campaignControl" indicatorPosition="end" [debugVisible]="true" type="button">
    <frame-select-value placeholder="Choose a campaign type"></frame-select-value>
    <span frSelectIcon>
      <ng-icon name="tablerChevronDown" size="16" />
    </span>
  </button>

  <ng-template #campaignMenu="frSelectContent" frSelectContent>
    <frame-select-panel>
      <frame-select-group>
        <button frSelectItem value="launch" label="Launch">
          <span>Launch</span>
        </button>
        <button frSelectItem value="docs" label="Documentation">
          <span>Documentation</span>
        </button>
      </frame-select-group>
    </frame-select-panel>
  </ng-template>
</div>`,
        },
        {
          language: 'css',
          code: `.campaign-select {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic select',
      description: 'Use a trigger, placeholder, and a small item list when the selected value should always be one choice from a fixed set.',
      preview: {
        component: DocsSelectPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

environmentControl = new FormControl<string | null>('production');`,
        },
        {
          language: 'html',
          code: `<button [frSelect]="environmentMenu" aria-label="Environment" [formControl]="environmentControl" indicatorPosition="end" type="button">
  <span frSelectIcon position="leading">
    <ng-icon name="tablerStack2" size="16" />
  </span>
  <frame-select-value placeholder="Choose an environment"></frame-select-value>
  <span frSelectIcon position="trailing">
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

<ng-template #environmentMenu="frSelectContent" frSelectContent>
  <frame-select-panel>
    <frame-select-group>
      <button frSelectItem value="production" label="Production">
        <span>Production</span>
      </button>
      <button frSelectItem value="preview" label="Preview">
        <span>Preview</span>
      </button>
      <button frSelectItem value="development" label="Development">
        <span>Development</span>
      </button>
    </frame-select-group>
  </frame-select-panel>
</ng-template>`,
        },
      ],
    },
    {
      id: 'grouped',
      title: 'Grouped items',
      description: 'Use labels and separators when the option list has meaningful categories that help people scan faster.',
      preview: {
        component: DocsSelectPreviewComponent,
        inputs: {
          config: groupedConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

surfaceControl = new FormControl<string | null>('marketing');`,
        },
        {
          language: 'html',
          code: `<button [frSelect]="surfaceMenu" aria-label="Surface" [formControl]="surfaceControl" type="button">
  <frame-select-value placeholder="Choose a surface"></frame-select-value>
  <span frSelectIcon>
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

<ng-template #surfaceMenu="frSelectContent" frSelectContent>
  <frame-select-panel>
    <frame-select-group>
      <div frSelectLabel>Frontend</div>
      <button frSelectItem value="angular" label="Angular">
        <span>Angular</span>
      </button>
      <button frSelectItem value="react" label="React">
        <span>React</span>
      </button>
    </frame-select-group>

    <div frSelectSeparator></div>

    <frame-select-group>
      <div frSelectLabel>Content</div>
      <button frSelectItem value="marketing" label="Marketing site">
        <span>Marketing site</span>
      </button>
    </frame-select-group>
  </frame-select-panel>
</ng-template>`,
        },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid with reactive forms',
      description: 'Reactive forms can drive the invalid state directly, so the trigger styling and error text stay synchronized with Angular validation.',
      preview: {
        component: DocsSelectPreviewComponent,
        inputs: {
          config: invalidConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrSelectModule } from '@frame-ui-ng/components/select';

channelControl = new FormControl<string | null>(null, {
  validators: [Validators.required],
});`,
        },
        {
          language: 'html',
          code: `<button
  [frSelect]="channelMenu"
  aria-label="Channel"
  [formControl]="channelControl"
  [invalid]="channelControl.invalid && (channelControl.touched || channelControl.dirty)"
  type="button"
>
  <frame-select-value placeholder="Choose a release channel"></frame-select-value>
  <span frSelectIcon>
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

@if (channelControl.invalid && (channelControl.touched || channelControl.dirty)) {
  <p frSelectError>A release channel is required.</p>
}

<ng-template #channelMenu="frSelectContent" frSelectContent>
  <frame-select-panel>
    <frame-select-group>
      <button frSelectItem value="alpha" label="Alpha">Alpha</button>
      <button frSelectItem value="beta" label="Beta">Beta</button>
      <button frSelectItem value="stable" label="Stable">Stable</button>
    </frame-select-group>
  </frame-select-panel>
</ng-template>`,
        },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled state',
      description: 'Disabled triggers preserve the same composition while preventing interaction and dimming the entire control.',
      preview: {
        component: DocsSelectPreviewComponent,
        inputs: {
          config: disabledConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `${formImportsCode}

templateControl = new FormControl<string | null>({ value: 'brief', disabled: true });`,
        },
        {
          language: 'html',
          code: `<button [frSelect]="templateMenu" aria-label="Template" [formControl]="templateControl" type="button">
  <frame-select-value placeholder="Choose a template"></frame-select-value>
  <span frSelectIcon>
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

<ng-template #templateMenu="frSelectContent" frSelectContent>
  <frame-select-panel>
    <frame-select-group>
      <button frSelectItem value="brief" label="Project brief">Project brief</button>
      <button frSelectItem value="roadmap" label="Roadmap">Roadmap</button>
    </frame-select-group>
  </frame-select-panel>
</ng-template>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-select-height: var(--frame-density-control-height-lg);
  --frame-select-min-width: 12rem;
  --frame-select-radius: var(--frame-radius-md);
  --frame-select-padding-x: var(--frame-density-control-padding-x-lg);
  --frame-select-bg: var(--frame-surface);
  --frame-select-border: var(--frame-border-strong);
  --frame-select-color: var(--frame-surface-foreground);
  --frame-select-panel-max-height: min(18rem, 50vh);
  `,
};

