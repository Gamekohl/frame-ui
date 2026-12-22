import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsNavigationMenuPreviewComponent } from './previews/navigation-menu-preview';

const importsCode = `import { RouterLink } from '@angular/router';
import { FrNavigationMenuModule } from '@frame-ui-ng/components/navigation-menu';`;

const megaHtml = `<nav frNavigationMenu aria-label="Main">
  <button [frNavigationMenuTrigger]="products">Products</button>
  <a frNavigationMenuLink routerLink="/docs">Docs</a>

  <ng-template #products>
    <section>
      <h3>Actions</h3>
      <a frNavigationMenuLink routerLink="/button">
        Button
        <small>Variants, sizes, and loading.</small>
      </a>
      <a frNavigationMenuLink routerLink="/dropdown-menu">
        Dropdown Menu
        <small>Actions behind one trigger.</small>
      </a>
    </section>

    <section>
      <h3>Forms</h3>
      <a frNavigationMenuLink routerLink="/select">
        Select
        <small>Pick one or many values.</small>
      </a>
    </section>
  </ng-template>
</nav>`;

const basicHtml = `<nav frNavigationMenu aria-label="Main">
  <button [frNavigationMenuTrigger]="learn">Learn</button>
  <a
    frNavigationMenuLink
    routerLink="/components"
    routerLinkActive
    ariaCurrentWhenActive="page"
  >
    Components
  </a>

  <ng-template #learn>
    <section>
      <a frNavigationMenuLink routerLink="/overview">Introduction</a>
      <a frNavigationMenuLink routerLink="/installation">Installation</a>
    </section>
  </ng-template>
</nav>`;

const contentHtml = `<nav frNavigationMenu aria-label="Main">
  <button [frNavigationMenuTrigger]="start">Get started</button>

  <ng-template #start>
    <section>
      <h3>Guides</h3>
      <a frNavigationMenuLink routerLink="/installation">
        <ng-icon name="tablerRocket" size="18" aria-hidden="true" />
        Installation
        <small>Add the library and its styles.</small>
      </a>
    </section>

    <div class="grid content-end gap-3 rounded-md bg-muted p-4">
      <strong>Ready to build?</strong>
      <p>Set up FrameUI in an existing app with one command.</p>
      <a frButton routerLink="/installation">Install FrameUI</a>
    </div>
  </ng-template>
</nav>`;

const customStylingCss = `.product-navigation {
  --frame-navigation-menu-active-bg: color-mix(in srgb, var(--frame-primary) 14%, transparent);
  --frame-navigation-menu-active-color: var(--frame-primary);
  --frame-navigation-menu-panel-width: 60rem;
  --frame-navigation-menu-panel-bg: var(--frame-background);
}`;

const rtlHtml = `<nav frNavigationMenu dir="rtl" aria-label="القائمة الرئيسية">
  <button [frNavigationMenuTrigger]="start">البدء</button>

  <ng-template #start>
    <section>
      <h3>الدليل</h3>
      <a frNavigationMenuLink routerLink="/overview">
        نظرة عامة
        <small>تعرف على المكتبة ومبادئها.</small>
      </a>
    </section>
  </ng-template>
</nav>`;

export const NAVIGATION_MENU_DOC: ComponentDoc = {
  slug: 'navigation-menu',
  breadcrumb: 'Components / Navigation Menu',

  hero: {
    id: 'navigation-menu-hero',
    title: 'Preview',
    description:
      'A mega menu for websites: links in a bar, and panels with columns behind buttons.',
    preview: {
      component: DocsNavigationMenuPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info navigation-menu',
    },
    manual: {
      steps: [
        {
          title: 'Import the navigation menu.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: importsCode },
    { language: 'html', code: megaHtml },
  ],

  composition: `nav[frNavigationMenu]
├── a[frNavigationMenuLink]
├── button[frNavigationMenuTrigger]
└── ng-template
    ├── section
    │   ├── h3
    │   └── a[frNavigationMenuLink]
    │       └── small
    └── any other element`,

  tokenInspector: {
    id: 'navigation-menu-tokens',
    title: 'Token Inspector',
    preview: {
      component: DocsNavigationMenuPreviewComponent,
      containerClass: 'w-full',
      inputs: {
        config: {
          mode: 'inspector',
        },
      },
      inspectorTargets: [
        {
          id: 'navigation-menu',
          label: 'Navigation menu',
          selector: '[data-token-target="navigation-menu"]',
          tokens: ['--frame-navigation-menu-color'],
        },
        {
          id: 'navigation-menu-trigger',
          label: 'Trigger and link',
          selector: '[data-token-target="navigation-menu-trigger"]',
          tokens: [
            '--frame-navigation-menu-height',
            '--frame-navigation-menu-radius',
            '--frame-navigation-menu-active-bg',
            '--frame-navigation-menu-active-color',
          ],
        },
        {
          id: 'navigation-menu-panel',
          label: 'Panel',
          selector: '[data-token-target="navigation-menu-panel"]',
          tokens: ['--frame-navigation-menu-panel-bg', '--frame-navigation-menu-panel-width'],
        },
      ],
    },
  },

  styling: {
    description: 'Set the variables on the nav. They reach the bar and its panels.',
    preview: {
      id: 'custom-styling-preview',
      title: 'Custom Styling Preview',
      description: 'The same component with a few variables set, including a wider panel.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: {
          config: {
            className: 'docs-navigation-menu-custom',
          },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<nav frNavigationMenu class="product-navigation" aria-label="Main">
  ...
</nav>`,
        },
        {
          language: 'css',
          code: customStylingCss,
        },
      ],
    },
  },

  examples: [
    {
      id: 'navigation-menu-mega',
      title: 'Mega menu',
      description:
        'Every section is a column. The panel is as wide as its columns and wraps them on small screens. Text in small becomes the description of a link.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: megaHtml },
      ],
    },
    {
      id: 'navigation-menu-basic',
      title: 'Links and current page',
      description:
        'Links work the same in the bar and in a panel. Mark the current page with aria-current, which the router sets for you with ariaCurrentWhenActive.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'navigation-menu-content',
      title: 'Icons and your own content',
      description:
        'An icon in front of the text moves to its own column. Any other element in the panel is a column too and keeps its own look, so a call to action, a card, or an image fits in.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: { config: { mode: 'content' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: contentHtml },
      ],
    },
    {
      id: 'navigation-menu-hover',
      title: 'Click only',
      description:
        'Panels open on hover, click, and touch. Turn hover off when a panel should only open on purpose. Escape closes a panel and returns focus to its button.',
      code: [
        {
          language: 'html',
          code: `<nav frNavigationMenu [openOnHover]="false" aria-label="Main">
  ...
</nav>`,
        },
      ],
    },
    {
      id: 'navigation-menu-rtl',
      title: 'RTL support',
      description: 'The panel follows the text direction of its button.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokensDescription:
    'All variables of the navigation menu with their defaults. The default panel width follows the number of columns.',
  tokens: `
  --frame-navigation-menu-color: var(--frame-foreground);
  --frame-navigation-menu-height: var(--frame-density-control-height-md);
  --frame-navigation-menu-radius: var(--frame-radius-sm);
  --frame-navigation-menu-active-bg: var(--frame-accent);
  --frame-navigation-menu-active-color: var(--frame-accent-foreground);
  --frame-navigation-menu-panel-bg: var(--frame-surface);
  --frame-navigation-menu-panel-width: calc(columns * 17rem);
  `,
};
