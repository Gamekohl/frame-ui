import { ComponentDoc } from '../../shared/models/component-doc.model';
import {
  ComboboxPreviewConfig,
  DocsComboboxPreviewComponent,
} from './previews/combobox-preview';
import { DocsComboboxServerPreviewComponent } from './previews/combobox-server-preview';

const comboboxImportsCode = `import { FrComboboxModule } from '@frame-ui-ng/components/combobox';`;

const frameworkGroups = [
  {
    label: 'Frontend',
    items: [
      {
        value: 'angular',
        label: 'Angular',
        description: 'Frontend frameworks with a rich ecosystem.',
      },
      {
        value: 'next',
        label: 'Next.js',
        description: 'Lean runtime with transitions and strong progressive enhancement.',
      },
      {
        value: 'nuxt',
        label: 'Nuxt',
        description: 'Vue-first routing, server rendering, and content modules.',
      },
    ],
  },
  {
    label: 'Full-stack',
    items: [
      {
        value: 'remix',
        label: 'Remix',
        description: 'Nested routes and mutation-first form handling.',
      },
      {
        value: 'astro',
        label: 'Astro',
        description: 'Content-heavy sites with selective island hydration.',
      },
    ],
  },
];

const heroConfig: ComboboxPreviewConfig = {
  variant: 'input',
  className: 'min-w-lg max-w-2xl',
  placeholder: 'Search frameworks',
  showClear: true,
  autoHighlight: true,
  initialValue: 'angular',
  groups: frameworkGroups,
};

const basicConfig: ComboboxPreviewConfig = {
  variant: 'input',
  className: 'min-w-lg max-w-2xl',
  placeholder: 'Search frameworks',
  showClear: true,
  initialValue: null,
  groups: frameworkGroups,
};

const triggerConfig: ComboboxPreviewConfig = {
  variant: 'trigger',
  className: 'min-w-lg max-w-2xl',
  triggerLabel: 'Assign owner',
  initialValue: 'platform',
  groups: [
    {
      items: [
        { value: 'platform', label: 'Platform' },
        { value: 'application', label: 'Application' },
        { value: 'marketing', label: 'Marketing' },
      ],
    },
  ],
};

const chipsConfig: ComboboxPreviewConfig = {
  variant: 'chips',
  className: 'min-w-lg max-w-2xl',
  placeholder: 'Add frameworks',
  multiple: true,
  initialValue: ['next', 'astro'],
  groups: frameworkGroups,
};

const invalidConfig: ComboboxPreviewConfig = {
  variant: 'input',
  className: 'min-w-lg max-w-2xl',
  placeholder: 'Select a framework',
  reactiveInvalidDemo: true,
  errorText: 'Choose at least one supported framework before continuing.',
  groups: frameworkGroups,
};

const inspectorConfig: ComboboxPreviewConfig = {
  variant: 'input',
  className: 'w-full max-w-5xl',
  persistentPanel: true,
  placeholder: 'Search frameworks',
  showClear: true,
  initialValue: 'next',
  tokenPrefix: 'combobox',
  groups: [frameworkGroups[0]],
};

const customStylingConfig: ComboboxPreviewConfig = {
  variant: 'chips',
  className: 'min-w-lg max-w-2xl',
  placeholder: 'Add teammates',
  multiple: true,
  initialValue: ['next', 'nuxt'],
  style: `--frame-combobox-height: 3rem;
--frame-combobox-radius: var(--frame-radius-lg);
--frame-combobox-border: color-mix(in srgb, var(--frame-primary) 22%, var(--frame-border));`,
  groups: frameworkGroups,
};

export const COMBOBOX_DOC: ComponentDoc = {
  slug: 'combobox',
  breadcrumb: 'Components / Combobox',

  hero: {
    id: 'combobox-hero',
    title: 'Preview',
    preview: {
      component: DocsComboboxPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info combobox',
    },
    manual: {
      steps: [
        {
          title: 'Import the combobox primitives and ng-icons into your component.',
          code: {
            language: 'ts',
            code: comboboxImportsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: comboboxImportsCode,
    },
    {
      language: 'html',
      code: `<div frCombobox autoHighlight showClear>
  <input frComboboxInput placeholder="Search frameworks" />

  <button frComboboxClear aria-label="Clear selection">
    <ng-icon name="tablerX" size="14" />
  </button>

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <p frComboboxEmpty>No frameworks found.</p>

      <div frComboboxCollection>
        <section frComboboxGroup>
          <p frComboboxLabel>Frontend</p>

          <div frComboboxList>
            <button frComboboxItem value="next" label="Next.js">
              <span frComboboxItemIndicator>
                <ng-icon name="tablerCheck" size="14" />
              </span>
              Next.js
            </button>
          </div>
        </section>
      </div>
    </div>
  </ng-template>
</div>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsComboboxPreviewComponent,
      containerClass: 'w-full',
      inputs: {
        config: inspectorConfig,
      },
      inspectorTargets: [
        {
          id: 'control',
          label: 'Control shell',
          selector: '[data-token-target="combobox-control"]',
          tokens: [
            '--frame-combobox-height',
            '--frame-combobox-radius',
            '--frame-combobox-bg',
            '--frame-combobox-color',
            '--frame-combobox-border',
            '--frame-combobox-padding-x',
          ],
        },
        {
          id: 'panel',
          label: 'Overlay panel',
          selector: '[data-token-target="combobox-panel-preview"]',
          tokens: [
            '--frame-combobox-panel-max-height',
            '--frame-combobox-panel-bg',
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
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: comboboxImportsCode,
        },
        {
          language: 'html',
          code: `<div class="team-picker">
  <div frCombobox multiple>
    <div frComboboxChips>
      <div #values="frComboboxValue" frComboboxValue>
        @for (item of values.values(); track item) {
          <span frComboboxChip [value]="item">
            {{ item }}
            <button frComboboxChipRemove aria-label="Remove selected framework">
              <ng-icon name="tablerX" size="12" />
            </button>
          </span>
        }
      </div>

      <input frComboboxChipsInput placeholder="Add frameworks" />
    </div>

    <ng-template frComboboxContent>
      <div frComboboxPanel>
        <div frComboboxList>
          <button frComboboxItem value="next">Next.js</button>
          <button frComboboxItem value="nuxt">Nuxt</button>
        </div>
      </div>
    </ng-template>
  </div>
</div>`,
        },
        {
          language: 'css',
          code: `.team-picker {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Searchable input',
      description:
        'Use the input variant when people should filter a long option set as they type and clear the current query or selection quickly.',
      preview: {
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: comboboxImportsCode,
        },
        {
          language: 'html',
          code: `<div frCombobox autoHighlight showClear>
  <input frComboboxInput placeholder="Search frameworks" />
  <button frComboboxClear aria-label="Clear selection">
    <ng-icon name="tablerX" size="14" />
  </button>

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <p frComboboxEmpty>No frameworks found.</p>
      <div frComboboxList>
        <button frComboboxItem value="next">Next.js</button>
        <button frComboboxItem value="svelte">SvelteKit</button>
      </div>
    </div>
  </ng-template>
</div>`,
        },
      ],
    },
    {
      id: 'grouped',
      title: 'Grouped collections',
      description:
        'Use collection, group, and label primitives to break large menus into smaller sections without losing keyboard navigation or filtering behavior.',
      preview: {
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: heroConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: comboboxImportsCode,
        },
        {
          language: 'html',
          code: `<ng-template frComboboxContent>
  <div frComboboxPanel>
    <div frComboboxCollection>
      <section frComboboxGroup>
        <p frComboboxLabel>Frontend</p>
        <div frComboboxList>
          <button frComboboxItem value="next">Next.js</button>
          <button frComboboxItem value="svelte">SvelteKit</button>
        </div>
      </section>

      <section frComboboxGroup>
        <p frComboboxLabel>Full-stack</p>
        <div frComboboxList>
          <button frComboboxItem value="remix">Remix</button>
          <button frComboboxItem value="astro">Astro</button>
        </div>
      </section>
    </div>
  </div>
</ng-template>`,
        },
      ],
    },
    {
      id: 'server-search',
      title: 'Search on a server',
      description:
        'Turn the built-in filter off and load the items for the query yourself. The panel shows them in the order you return them.',
      preview: {
        component: DocsComboboxServerPreviewComponent,
      },
      code: [
        {
          language: 'ts',
          code: `import { httpResource } from '@angular/common/http';
import { signal } from '@angular/core';

query = signal('');
selected = signal<string | string[] | null>(null);
cities = httpResource<City[]>(() => ({ url: '/api/cities', params: { q: this.query() } }), {
  defaultValue: [],
});

// Text for a selected value that is not in the current results.
nameOf = (id: unknown) => this.knownCities.get(id as string) ?? '';`,
        },
        {
          language: 'html',
          code: `<div frCombobox showClear [filter]="false" [itemToStringValue]="nameOf" [(value)]="selected" [(query)]="query">
  <input frComboboxInput aria-label="City" placeholder="Search cities" />

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <p frComboboxEmpty>{{ cities.isLoading() ? 'Searching…' : 'No cities found.' }}</p>
      <div frComboboxList>
        @for (city of cities.value(); track city.id) {
          <button frComboboxItem [value]="city.id">{{ city.name }}</button>
        }
      </div>
    </div>
  </ng-template>
</div>`,
        },
      ],
    },
    {
      id: 'trigger',
      title: 'Trigger button',
      description:
        'Use the trigger primitive when the selected value should read more like a compact picker or assignment control than a free-typing search field.',
      preview: {
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: triggerConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: comboboxImportsCode,
        },
        {
          language: 'html',
          code: `<div frCombobox>
  <button frComboboxTrigger type="button" aria-label="Assign owner">
    <span>Assign owner</span>
    <ng-icon name="tablerChevronDown" size="16" />
  </button>

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <div frComboboxList>
        <button frComboboxItem value="platform">Platform</button>
        <button frComboboxItem value="application">Application</button>
      </div>
    </div>
  </ng-template>
</div>`,
        },
      ],
    },
    {
      id: 'multiple',
      title: 'Multiple values with chips',
      description:
        'Switch to the chips primitives when a combobox should collect several selected values while keeping search input available in the same field.',
      preview: {
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: chipsConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: comboboxImportsCode,
        },
        {
          language: 'html',
          code: `<div frCombobox multiple>
  <div frComboboxChips>
    <div #values="frComboboxValue" frComboboxValue>
      @for (item of values.values(); track item) {
        <span frComboboxChip [value]="item">
          {{ item }}
          <button frComboboxChipRemove aria-label="Remove selected framework">
            <ng-icon name="tablerX" size="12" />
          </button>
        </span>
      }
    </div>

    <input frComboboxChipsInput placeholder="Add frameworks" />
  </div>

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <div frComboboxList>
        <button frComboboxItem value="next">Next.js</button>
        <button frComboboxItem value="astro">Astro</button>
      </div>
    </div>
  </ng-template>
</div>`,
        },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid state',
      description:
        'Use Angular Reactive Forms to drive the invalid state so the combobox reflects real validation rules.',
      preview: {
        component: DocsComboboxPreviewComponent,
        inputs: {
          config: invalidConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrComboboxModule } from '@frame-ui-ng/components/combobox';

frameworkControl = new FormControl<string | null>(null, {
  validators: [Validators.required],
});`,
        },
        {
          language: 'html',
          code: `<div
  frCombobox
  [formControl]="frameworkControl"
  [invalid]="frameworkControl.invalid && frameworkControl.touched"
>
  <input frComboboxInput placeholder="Select a framework" />

  <ng-template frComboboxContent>
    <div frComboboxPanel>
      <div frComboboxList>
        <button frComboboxItem value="next">Next.js</button>
        <button frComboboxItem value="svelte">SvelteKit</button>
      </div>
    </div>
  </ng-template>
</div>

@if (frameworkControl.invalid && frameworkControl.touched) {
  <p frComboboxError>Choose at least one supported framework before continuing.</p>
}`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-combobox-height: var(--frame-density-control-height-lg);
  --frame-combobox-radius: var(--frame-radius-md);
  --frame-combobox-bg: var(--frame-surface);
  --frame-combobox-color: var(--frame-surface-foreground);
  --frame-combobox-border: var(--frame-border-strong);
  --frame-combobox-padding-x: var(--frame-density-control-padding-x-md);
  --frame-combobox-panel-max-height: min(18rem, 50vh);
  --frame-combobox-panel-bg: var(--frame-surface);
  `,
};

