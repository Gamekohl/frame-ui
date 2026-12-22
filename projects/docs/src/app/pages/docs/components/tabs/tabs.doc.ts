import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsTabsPreviewComponent } from './previews/tabs-preview';

const importsCode = `import { FrTabsModule } from '@frame-ui-ng/components/tabs';`;

const usageHtml = `<div frTabs defaultValue="account">
  <div frTabsList>
    <button frTabsTrigger value="account">Account</button>
    <button frTabsTrigger value="security">Security</button>
  </div>

  <div frTabsContent value="account">
    Manage account details.
  </div>

  <div frTabsContent value="security">
    Review security settings.
  </div>
</div>`;

const lineHtml = `<div frTabs defaultValue="overview">
  <div frTabsList variant="line">
    <button frTabsTrigger value="overview">Overview</button>
    <button frTabsTrigger value="activity">Activity</button>
    <button frTabsTrigger value="notes">Notes</button>
  </div>

  <div frTabsContent value="overview">
    Summary content.
  </div>

  <div frTabsContent value="activity">
    Activity content.
  </div>

  <div frTabsContent value="notes">
    Notes content.
  </div>
</div>`;

const verticalHtml = `<div frTabs defaultValue="profile" orientation="vertical">
  <div frTabsList>
    <button frTabsTrigger value="profile">Profile</button>
    <button frTabsTrigger value="security">Security</button>
    <button frTabsTrigger value="billing">Billing</button>
  </div>

  <div frTabsContent value="profile">
    Profile content.
  </div>
</div>`;

const disabledHtml = `<div frTabs defaultValue="home">
  <div frTabsList>
    <button frTabsTrigger value="home">Home</button>
    <button frTabsTrigger value="locked" disabled>Locked</button>
  </div>

  <div frTabsContent value="home">
    Available content.
  </div>
</div>`;

const iconsHtml = `<div frTabs defaultValue="preview">
  <div frTabsList>
    <button frTabsTrigger value="preview">
      <ng-icon name="tablerEye" size="16" />
      Preview
    </button>
    <button frTabsTrigger value="code">
      <ng-icon name="tablerCode" size="16" />
      Code
    </button>
  </div>
</div>`;

const controlledTs = `import { signal } from '@angular/core';
${importsCode}

readonly selectedTab = signal<string | null>('overview');`;

const controlledHtml = `<div frTabs [value]="selectedTab()" (valueChange)="selectedTab.set($event)">
  <div frTabsList>
    <button frTabsTrigger value="overview">Overview</button>
    <button frTabsTrigger value="activity">Activity</button>
  </div>

  <div frTabsContent value="overview">Overview content.</div>
  <div frTabsContent value="activity">Activity content.</div>
</div>`;

const routerTs = `import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
${importsCode}`;

const routerHtml = `<nav frTabsList variant="line" aria-label="Project routes">
  <a
    frTabsTrigger
    routerLink="./overview"
    routerLinkActive
    #overviewLink="routerLinkActive"
    [active]="overviewLink.isActive"
  >
    Overview
  </a>

  <a
    frTabsTrigger
    routerLink="./settings"
    routerLinkActive
    #settingsLink="routerLinkActive"
    [active]="settingsLink.isActive"
  >
    Settings
  </a>
</nav>

<router-outlet />`;

const customCss = `.workspace-tabs {
  --frame-tabs-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-background));
  --frame-tabs-active-bg: var(--frame-primary);
  --frame-tabs-active-color: var(--frame-primary-foreground);
}`;

const rtlHtml = `<div frTabs defaultValue="overview" dir="rtl" lang="ar">
  <div frTabsList>
    <button frTabsTrigger value="overview">نظرة عامة</button>
    <button frTabsTrigger value="activity">النشاط</button>
    <button frTabsTrigger value="settings">الإعدادات</button>
  </div>

  <div frTabsContent value="overview">
    ملخص مساحة العمل.
  </div>
</div>`;

const tokens = `--frame-tabs-gap: var(--frame-density-gap-xl);
--frame-tabs-bg: var(--frame-muted);
--frame-tabs-radius: var(--frame-radius-lg);
--frame-tabs-height: var(--frame-density-control-height-md);
--frame-tabs-padding-x: var(--frame-density-control-padding-x-md);
--frame-tabs-color: var(--frame-muted-foreground);
--frame-tabs-active-bg: var(--frame-background);
--frame-tabs-active-color: var(--frame-foreground);
--frame-tabs-indicator: var(--frame-primary);`;

export const TABS_DOC: ComponentDoc = {
  slug: 'tabs',
  breadcrumb: 'Components / Tabs',

  hero: {
    id: 'tabs-hero',
    title: 'Preview',
    preview: {
      component: DocsTabsPreviewComponent,
      inputs: {
        config: { mode: 'basic' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info tabs',
    },
    manual: {
      steps: [
        {
          title: 'Import the tabs primitives.',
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
    { language: 'html', code: usageHtml },
  ],

  composition: `FrTabs
├── FrTabsList
│   ├── FrTabsTrigger
│   └── FrTabsTrigger
├── FrTabsContent
└── FrTabsContent`,

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsTabsPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Tabs root',
          selector: '[data-token-target="tabs-root"]',
          tokens: [
            '--frame-tabs-gap',
          ],
        },
        {
          id: 'list',
          label: 'Tabs list',
          selector: '[data-token-target="tabs-list"]',
          tokens: [
            '--frame-tabs-bg',
            '--frame-tabs-radius',
          ],
        },
        {
          id: 'active-trigger',
          label: 'Active trigger',
          selector: '[data-token-target="tabs-active-trigger"]',
          tokens: [
            '--frame-tabs-height',
            '--frame-tabs-padding-x',
            '--frame-tabs-active-bg',
            '--frame-tabs-active-color',
          ],
        },
        {
          id: 'trigger',
          label: 'Inactive trigger',
          selector: '[data-token-target="tabs-trigger"]',
          tokens: [
            '--frame-tabs-color',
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
        component: DocsTabsPreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        {
          language: 'html',
          code: `<div frTabs defaultValue="overview" class="workspace-tabs">
  <div frTabsList>
    <button frTabsTrigger value="overview">Overview</button>
    <button frTabsTrigger value="activity">Activity</button>
  </div>
</div>`,
        },
        { language: 'css', code: customCss },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Use tabs to switch between closely related panels without navigating away from the current surface.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: usageHtml },
      ],
    },
    {
      id: 'line',
      title: 'Line',
      description: 'Use the line variant when tabs should feel more like page sections than segmented controls.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'line' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: lineHtml },
      ],
    },
    {
      id: 'vertical',
      title: 'Vertical',
      description: 'Set orientation to vertical for settings pages or side-by-side editor panels.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'vertical' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: verticalHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'Disable triggers when a panel is unavailable because of permissions, setup, or plan limits.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
    {
      id: 'icons',
      title: 'Icons',
      description: 'Project icons into triggers when the labels benefit from quick visual scanning.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'icons' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: iconsHtml },
      ],
    },
    {
      id: 'controlled',
      title: 'Controlled',
      description: 'Bind value and valueChange when parent state should own the selected tab.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'controlled' } },
      },
      code: [
        { language: 'ts', code: controlledTs },
        { language: 'html', code: controlledHtml },
      ],
    },
    {
      id: 'router-link',
      title: 'Router Link',
      description:
        'Use anchor triggers with routerLink and routerLinkActive for route-backed tabs. Bind the active input to routerLinkActive when you need ARIA/data-active state too.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'router' } },
      },
      code: [
        { language: 'ts', code: routerTs },
        { language: 'html', code: routerHtml },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Tabs use logical spacing, so trigger order and line indicators follow right-to-left documents.',
      preview: {
        component: DocsTabsPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
