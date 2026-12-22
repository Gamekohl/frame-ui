import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsMenubarPreviewComponent } from './previews/menubar-preview';

const importsCode = `import { FrMenubarModule } from '@frame-ui-ng/components/menubar';`;
const signalImportsCode = `import { signal } from '@angular/core';
${importsCode}`;

const basicHtml = `<div frMenuBar>
  <div frMenuBarMenu>
    <button [frMenuBarTrigger]="fileMenu" type="button">File</button>

    <ng-template #fileMenu="frMenuBarContent" frMenuBarContent>
      <div frMenuBarPanel>
        <button frMenuBarItem type="button">
          New Tab
          <span frMenuBarShortcut>⌘T</span>
        </button>
        <button frMenuBarItem type="button">New Window</button>
        <div frMenuBarSeparator></div>
        <button frMenuBarItem type="button">Share</button>
        <button frMenuBarItem type="button">
          Print
          <span frMenuBarShortcut>⌘P</span>
        </button>
      </div>
    </ng-template>
  </div>
</div>`;

const checkboxHtml = `<div frMenuBar>
  <div frMenuBarMenu>
    <button [frMenuBarTrigger]="viewMenu" type="button">View</button>

    <ng-template #viewMenu="frMenuBarContent" frMenuBarContent>
      <div frMenuBarPanel>
        <button frMenuBarCheckboxItem [checked]="showToolbar()" type="button">
          <span frMenuBarItemIndicator>
            <ng-icon name="tablerCheck" size="14" />
          </span>
          Toolbar
        </button>
        <button frMenuBarCheckboxItem [checked]="showSidebar()" type="button">
          <span frMenuBarItemIndicator>
            <ng-icon name="tablerCheck" size="14" />
          </span>
          Sidebar
        </button>
      </div>
    </ng-template>
  </div>
</div>`;
const checkboxTs = `${signalImportsCode}

showToolbar = signal(true);
showSidebar = signal(false);`;

const radioHtml = `<div frMenuBar>
  <div frMenuBarMenu>
    <button [frMenuBarTrigger]="profilesMenu" type="button">Profiles</button>

    <ng-template #profilesMenu="frMenuBarContent" frMenuBarContent>
      <div frMenuBarPanel>
        <div frMenuBarLabel>People</div>
        <div frMenuBarRadioGroup>
          <button frMenuBarRadioItem [checked]="profile() === 'julia'" type="button">
            <span frMenuBarItemIndicator>
              <ng-icon name="tablerCheck" size="14" />
            </span>
            Julia
          </button>
          <button frMenuBarRadioItem [checked]="profile() === 'alex'" type="button">
            <span frMenuBarItemIndicator>
              <ng-icon name="tablerCheck" size="14" />
            </span>
            Alex
          </button>
        </div>
      </div>
    </ng-template>
  </div>
</div>`;
const radioTs = `${signalImportsCode}

profile = signal<'julia' | 'alex'>('julia');`;

const submenuHtml = `<div frMenuBar>
  <div frMenuBarMenu>
    <button [frMenuBarTrigger]="fileMenu" type="button">File</button>

    <ng-template #fileMenu="frMenuBarContent" frMenuBarContent>
      <div frMenuBarPanel>
        <button frMenuBarItem type="button">New Tab</button>
        <div frMenuBarSeparator></div>

        <div frMenuBarSub>
          <button [frMenuBarSubTrigger]="shareMenu" type="button">
            Share
          </button>

          <ng-template #shareMenu="frMenuBarContent" frMenuBarSubContent>
            <div frMenuBarPanel>
              <button frMenuBarItem type="button">Copy link</button>
              <button frMenuBarItem type="button">Email link</button>
            </div>
          </ng-template>
        </div>
      </div>
    </ng-template>
  </div>
</div>`;

const iconsHtml = `<div frMenuBar>
  <div frMenuBarMenu>
    <button [frMenuBarTrigger]="fileMenu" type="button">File</button>

    <ng-template #fileMenu="frMenuBarContent" frMenuBarContent>
      <div frMenuBarPanel>
        <button frMenuBarItem type="button">
          <ng-icon name="tablerFileText" size="14" />
          New File
          <span frMenuBarShortcut>⌘N</span>
        </button>
        <button frMenuBarItem type="button">
          <ng-icon name="tablerFolder" size="14" />
          Open Folder
        </button>
        <button frMenuBarItem type="button">
          <ng-icon name="tablerDeviceFloppy" size="14" />
          Save
          <span frMenuBarShortcut>⌘S</span>
        </button>
      </div>
    </ng-template>
  </div>
</div>`;

const customStylingCss = `.project-menubar {
  --frame-menubar-radius: var(--frame-radius-full);
  --frame-menubar-bg: color-mix(in srgb, var(--frame-primary) 8%, var(--frame-surface));
  --frame-menubar-border: color-mix(in srgb, var(--frame-primary) 20%, var(--frame-border));
  --frame-menubar-active-bg: var(--frame-primary);
  --frame-menubar-active-color: var(--frame-primary-foreground);
  --frame-dropdown-menu-radius: var(--frame-radius-lg);
}`;

const rtlHtml = `<div dir="rtl">
  <div frMenuBar>
    <div frMenuBarMenu>
      <button [frMenuBarTrigger]="fileMenu" type="button">ملف</button>

      <ng-template #fileMenu="frMenuBarContent" frMenuBarContent align="end">
        <div frMenuBarPanel>
          <button frMenuBarItem type="button">
            تبويب جديد
            <span frMenuBarShortcut>⌘T</span>
          </button>
          <button frMenuBarItem type="button">نافذة جديدة</button>
        </div>
      </ng-template>
    </div>
  </div>
</div>`;

export const MENUBAR_DOC: ComponentDoc = {
  slug: 'menubar',
  breadcrumb: 'Components / Menubar',

  hero: {
    id: 'menubar-hero',
    title: 'Preview',
    description:
      'A visually persistent application menu for quick access to grouped commands.',
    preview: {
      component: DocsMenubarPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info menubar',
    },
    manual: {
      steps: [
        {
          title: 'Import the menubar primitives your template needs.',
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

  composition: `Menubar
├── MenubarMenu
│   ├── MenubarTrigger
│   └── MenubarContent
│       ├── MenubarGroup / MenubarLabel
│       ├── MenubarItem
│       ├── MenubarCheckboxItem
│       ├── MenubarRadioGroup / MenubarRadioItem
│       ├── MenubarSeparator
│       └── MenubarSub
│           ├── MenubarSubTrigger
│           └── MenubarSubContent
└── MenubarMenu`,

  tokenInspector: {
    id: 'menubar-tokens',
    title: 'Token Inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsMenubarPreviewComponent,
      containerClass: 'w-full',
      inputs: {
        config: {
          mode: 'inspector',
        },
      },
      inspectorTargets: [
        {
          id: 'menubar-root',
          label: 'Menubar',
          selector: '[data-token-target="menubar-root"]',
          tokens: [
            '--frame-menubar-bg',
            '--frame-menubar-color',
            '--frame-menubar-border',
            '--frame-menubar-radius',
            '--frame-menubar-padding',
          ],
        },
        {
          id: 'menubar-trigger',
          label: 'Trigger',
          selector: '[data-token-target="menubar-trigger"]',
          tokens: [
            '--frame-menubar-height',
            '--frame-menubar-active-bg',
            '--frame-menubar-active-color',
          ],
        },
        {
          id: 'menubar-panel',
          label: 'Menu panel',
          selector: '[data-token-target="menubar-panel"]',
          tokens: [
            '--frame-dropdown-menu-min-width',
            '--frame-dropdown-menu-radius',
            '--frame-dropdown-menu-bg',
            '--frame-dropdown-menu-color',
            '--frame-dropdown-menu-border',
            '--frame-dropdown-menu-shadow',
            '--frame-dropdown-menu-padding',
          ],
        },
        {
          id: 'menubar-item',
          label: 'Item',
          selector: '[data-token-target="menubar-item"]',
          tokens: [
            '--frame-dropdown-menu-item-height',
            '--frame-dropdown-menu-active-bg',
            '--frame-dropdown-menu-active-color',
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
        component: DocsMenubarPreviewComponent,
        inputs: {
          config: {
            mode: 'basic',
            style: `--frame-menubar-radius: var(--frame-radius-full);
--frame-menubar-bg: color-mix(in srgb, var(--frame-primary) 8%, var(--frame-surface));
--frame-menubar-border: color-mix(in srgb, var(--frame-primary) 20%, var(--frame-border));
--frame-menubar-active-bg: var(--frame-primary);
--frame-menubar-active-color: var(--frame-primary-foreground);
--frame-dropdown-menu-radius: var(--frame-radius-lg);`,
          },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        {
          language: 'html',
          code: `<div class="project-menubar">
${basicHtml}
</div>`,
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
      id: 'menubar-basic',
      title: 'Basic',
      description:
        'Use menubar menus for persistent desktop-style command groups such as File, Edit, View, and Profiles.',
      preview: {
        component: DocsMenubarPreviewComponent,
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'menubar-checkbox',
      title: 'Checkbox',
      description: 'Use checkbox items for independent view or formatting toggles.',
      preview: {
        component: DocsMenubarPreviewComponent,
        inputs: { config: { mode: 'checkbox' } },
      },
      code: [
        { language: 'ts', code: checkboxTs },
        { language: 'html', code: checkboxHtml },
      ],
    },
    {
      id: 'menubar-radio',
      title: 'Radio',
      description: 'Use radio groups for exclusive selections such as profiles or themes.',
      preview: {
        component: DocsMenubarPreviewComponent,
        inputs: { config: { mode: 'radio' } },
      },
      code: [
        { language: 'ts', code: radioTs },
        { language: 'html', code: radioHtml },
      ],
    },
    {
      id: 'menubar-submenu',
      title: 'Submenu',
      description:
        'Use submenus for nested command branches that should stay attached to the active menubar panel.',
      preview: {
        component: DocsMenubarPreviewComponent,
        inputs: { config: { mode: 'submenu' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: submenuHtml },
      ],
    },
    {
      id: 'menubar-icons',
      title: 'With Icons',
      description: 'Add icons to menu rows when the actions benefit from fast scanning.',
      preview: {
        component: DocsMenubarPreviewComponent,
        inputs: { config: { mode: 'icons' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: iconsHtml },
      ],
    },
    {
      id: 'menubar-rtl',
      title: 'RTL support',
      description: 'Menubar triggers and overlay content inherit document direction and support aligned RTL panels.',
      preview: {
        component: DocsMenubarPreviewComponent,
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
    'Menubar defines tokens for the persistent horizontal shell and trigger states. Opened panels intentionally reuse the dropdown-menu token contract.',
  tokens: `
  --frame-menubar-bg: var(--frame-surface);
  --frame-menubar-color: var(--frame-surface-foreground);
  --frame-menubar-border: var(--frame-border);
  --frame-menubar-radius: var(--frame-radius-md);
  --frame-menubar-padding: var(--frame-density-panel-padding-sm);
  --frame-menubar-height: var(--frame-density-control-height-sm);
  --frame-menubar-active-bg: var(--frame-accent);
  --frame-menubar-active-color: var(--frame-accent-foreground);
  `,
};

