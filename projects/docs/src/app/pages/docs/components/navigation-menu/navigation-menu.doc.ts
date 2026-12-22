import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsNavigationMenuPreviewComponent } from './previews/navigation-menu-preview';

const importsCode = `import { FrNavigationMenuModule } from '@frame-ui-ng/components/navigation-menu';`;

const basicHtml = `<nav frNavigationMenu>
  <ul frNavigationMenuList>
    <li frNavigationMenuItem>
      <button [frNavigationMenuTrigger]="gettingStarted" type="button">
        Getting started
        <ng-icon name="tablerChevronDown" size="16" />
      </button>

      <ng-template #gettingStarted="frNavigationMenuContent" frNavigationMenuContent>
        <div frNavigationMenuPanel>
          <div frNavigationMenuGrid [columns]="2">
            <a frNavigationMenuLink frNavigationMenuFeature href="/docs/overview">
              <span frNavigationMenuLinkTitle>Angular Components</span>
              <span frNavigationMenuLinkDescription>
                Token-first primitives built for modern Angular.
              </span>
            </a>
            <div frNavigationMenuGrid>
              <a frNavigationMenuLink href="/docs/overview">
                <span frNavigationMenuLinkTitle>Introduction</span>
                <span frNavigationMenuLinkDescription>
                  Understand the library and styling foundation.
                </span>
              </a>
              <div frNavigationLinkSeparator></div>
              <a frNavigationMenuLink href="/docs/installation">
                <span frNavigationMenuLinkTitle>Installation</span>
                <span frNavigationMenuLinkDescription>
                  Add the library and configure shared styles.
                </span>
              </a>
            </div>
          </div>
        </div>
      </ng-template>
    </li>

    <li frNavigationMenuItem>
      <a frNavigationMenuLink href="/docs">Docs</a>
    </li>
  </ul>
  <div frNavigationMenuIndicator></div>
</nav>`;

const customLinkHtml = `<nav frNavigationMenu>
  <ul frNavigationMenuList>
    <li frNavigationMenuItem>
      <a frNavigationMenuLink href="/docs" class="frame-navigation-menu__trigger">
        Documentation
      </a>
    </li>
    <li frNavigationMenuItem>
      <a frNavigationMenuLink active href="/docs/components">
        Components
      </a>
    </li>
  </ul>
</nav>`;

const customStylingCss = `.product-navigation {
  --frame-navigation-menu-active-bg: color-mix(in srgb, var(--frame-primary) 14%, transparent);
  --frame-navigation-menu-active-color: var(--frame-primary-foreground);
  --frame-dropdown-menu-radius: var(--frame-radius-lg);
  --frame-dropdown-menu-shadow: 0 24px 70px color-mix(in srgb, var(--frame-primary) 18%, transparent);
}`;

const rtlHtml = `<div dir="rtl">
  <nav frNavigationMenu>
    <ul frNavigationMenuList>
      <li frNavigationMenuItem>
        <button [frNavigationMenuTrigger]="startMenu" type="button">
          البدء
          <ng-icon name="tablerChevronDown" size="16" />
        </button>

        <ng-template #startMenu="frNavigationMenuContent" frNavigationMenuContent align="end">
          <div frNavigationMenuPanel>
            <div frNavigationMenuGrid [columns]="2">
              <a frNavigationMenuLink href="/docs/overview">
                <span frNavigationMenuLinkTitle>نظرة عامة</span>
                <span frNavigationMenuLinkDescription>
                  تعرف على المكتبة ومبادئها.
                </span>
              </a>
              <a frNavigationMenuLink href="/docs/installation">
                <span frNavigationMenuLinkTitle>التثبيت</span>
                <span frNavigationMenuLinkDescription>
                  أضف المكونات إلى مشروع Angular.
                </span>
              </a>
            </div>
          </div>
        </ng-template>
      </li>

      <li frNavigationMenuItem>
        <a frNavigationMenuLink href="/docs">الوثائق</a>
      </li>
    </ul>
    <div frNavigationMenuIndicator></div>
  </nav>
</div>`;

export const NAVIGATION_MENU_DOC: ComponentDoc = {
  slug: 'navigation-menu',
  breadcrumb: 'Components / Navigation Menu',

  hero: {
    id: 'navigation-menu-hero',
    title: 'Preview',
    description: 'A collection of links and dropdown panels for navigating websites.',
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
          title: 'Import the navigation menu primitives your template needs.',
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
    { language: 'html', code: basicHtml },
  ],

  composition: `NavigationMenu
├── NavigationMenuList
│   ├── NavigationMenuItem
│   │   ├── NavigationMenuTrigger
│   │   └── NavigationMenuContent
│   │       ├── NavigationMenuLink
│   │       └── NavigationMenuLink
│   └── NavigationMenuItem
│       └── NavigationMenuLink
├── NavigationMenuIndicator
└── NavigationMenuViewport`,

  tokenInspector: {
    id: 'navigation-menu-tokens',
    title: 'Token Inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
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
          id: 'navigation-menu-root',
          label: 'Navigation menu',
          selector: '[data-token-target="navigation-menu-root"]',
          tokens: [
            '--frame-navigation-menu-color',
          ],
        },
        {
          id: 'navigation-menu-list',
          label: 'List',
          selector: '[data-token-target="navigation-menu-list"]',
          tokens: [
            '--frame-navigation-menu-radius',
          ],
        },
        {
          id: 'navigation-menu-trigger',
          label: 'Trigger',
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
          tokens: [
            '--frame-dropdown-menu-bg',
            '--frame-dropdown-menu-border',
            '--frame-dropdown-menu-radius',
            '--frame-dropdown-menu-shadow',
            '--frame-dropdown-menu-padding',
          ],
        },
        {
          id: 'navigation-menu-link',
          label: 'Link',
          selector: '[data-token-target="navigation-menu-link"]',
          tokens: [
            '--frame-navigation-menu-active-bg',
            '--frame-navigation-menu-active-color',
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
        component: DocsNavigationMenuPreviewComponent,
        inputs: {
          config: {
            mode: 'custom-styling',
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
          code: `<nav frNavigationMenu class="product-navigation">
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
      id: 'navigation-menu-basic',
      title: 'Basic',
      description:
        'Use triggers for destinations that need rich dropdown content and links for direct navigation.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'navigation-menu-custom-link',
      title: 'Link Component',
      description:
        'Compose `FrNavigationMenuLink` with anchors or router links, and add the trigger class when a direct link should visually match trigger buttons.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: { config: { mode: 'custom-link' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: customLinkHtml },
      ],
    },
    {
      id: 'navigation-menu-indicator',
      title: 'Indicator',
      description: 'Use the indicator primitive when you want a visual bridge from trigger row to panel.',
      preview: {
        component: DocsNavigationMenuPreviewComponent,
        inputs: { config: { mode: 'indicator' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: `<div frNavigationMenuIndicator></div>` },
      ],
    },
    {
      id: 'navigation-menu-rtl',
      title: 'RTL support',
      description:
        'Navigation menu inherits direction and supports aligned RTL dropdown panels through the content alignment input.',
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
    'Navigation Menu defines tokens for trigger rows, rich links, feature cards, indicator, and viewport while opened panels reuse the dropdown-menu surface token contract.',
  tokens: `
  --frame-navigation-menu-color: var(--frame-foreground);
  --frame-navigation-menu-height: var(--frame-density-control-height-md);
  --frame-navigation-menu-active-bg: var(--frame-accent);
  --frame-navigation-menu-active-color: var(--frame-accent-foreground);
  `,
};

