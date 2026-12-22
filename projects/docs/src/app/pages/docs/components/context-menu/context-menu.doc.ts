import { ComponentDoc } from '../../shared/models/component-doc.model';
import {
  ContextMenuPreviewConfig,
  ContextMenuPreviewItem,
  DocsContextMenuPreviewComponent,
} from './previews/context-menu-preview';

const importsCode = `import { FrContextMenuModule } from '@frame-ui-ng/components/context-menu';`;
const signalImportsCode = `import { signal } from '@angular/core';
${importsCode}`;
const checkIcon = `<svg frContextMenuItemIndicator viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20 6 9 17l-5-5"></path>
</svg>`;

const basicHtml = `<div frContextMenu>
  <div [frContextMenuTrigger]="menu">Right click here</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <button frContextMenuItem type="button">Profile</button>
      <button frContextMenuItem type="button">Billing</button>
      <button frContextMenuItem type="button">Team</button>
      <button frContextMenuItem type="button">Subscription</button>
    </div>
  </ng-template>
</div>`;

const submenuHtml = `<div frContextMenu>
  <div [frContextMenuTrigger]="menu">Right click here</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <button frContextMenuItem type="button">Open</button>

      <div frContextMenuSub>
        <button [frContextMenuSubTrigger]="shareMenu" type="button">
          Share
        </button>

        <ng-template #shareMenu="frContextMenuContent" frContextMenuSubContent>
          <div frContextMenuPanel>
            <button frContextMenuItem type="button">Copy link</button>
            <button frContextMenuItem type="button">Invite people</button>
          </div>
        </ng-template>
      </div>
    </div>
  </ng-template>
</div>`;

const checkboxHtml = `<button frContextMenuCheckboxItem [checked]="showBookmarks()" type="button">
  ${checkIcon}
  Show bookmarks
</button>`;
const checkboxTs = `${signalImportsCode}

showBookmarks = signal(true);`;

const radioHtml = `<div frContextMenuRadioGroup>
  <button frContextMenuRadioItem [checked]="density() === 'comfortable'" type="button">
    ${checkIcon}
    Comfortable
  </button>
  <button frContextMenuRadioItem [checked]="density() === 'compact'" type="button">
    ${checkIcon}
    Compact
  </button>
</div>`;
const radioTs = `${signalImportsCode}

density = signal<'comfortable' | 'compact'>('comfortable');`;

const shortcutsHtml = `<div frContextMenu>
  <div [frContextMenuTrigger]="menu">Right click here</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <button frContextMenuItem type="button">
        Rename
        <span frContextMenuShortcut>F2</span>
      </button>
      <button frContextMenuItem type="button">
        Duplicate
        <span frContextMenuShortcut>Ctrl+D</span>
      </button>
    </div>
  </ng-template>
</div>`;

const groupsHtml = `<div frContextMenu>
  <div [frContextMenuTrigger]="menu">Right click here</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <div frContextMenuLabel>File</div>
      <button frContextMenuItem type="button">Open</button>
      <button frContextMenuItem type="button">Move to folder</button>
      <div frContextMenuSeparator></div>
      <div frContextMenuLabel>View</div>
      <button frContextMenuCheckboxItem checked type="button">
        ${checkIcon}
        Show preview
      </button>
    </div>
  </ng-template>
</div>`;

const iconsHtml = `<button frContextMenuItem type="button">
  <ng-icon name="tablerExternalLink" size="14" />
  Open
</button>
<button frContextMenuItem type="button">
  <ng-icon name="tablerEdit" size="14" />
  Rename
</button>`;

const destructiveHtml = `<button frContextMenuItem variant="destructive" type="button">
  <ng-icon name="tablerTrash" size="14" />
  Delete file
</button>`;

const customStylingHtml = `<div
  frContextMenu
  style="--frame-dropdown-menu-radius: var(--frame-radius-lg); --frame-dropdown-menu-active-bg: color-mix(in srgb, var(--frame-primary) 12%, transparent);"
>
  <div [frContextMenuTrigger]="menu">Right click here</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <button frContextMenuItem type="button">Open</button>
      <button frContextMenuItem type="button">Move to folder</button>
    </div>
  </ng-template>
</div>`;

const customStylingCss = `[frContextMenu] {
  --frame-dropdown-menu-radius: var(--frame-radius-lg);
  --frame-dropdown-menu-shadow: 0 24px 60px color-mix(in srgb, var(--frame-primary) 16%, transparent);
  --frame-dropdown-menu-active-bg: color-mix(in srgb, var(--frame-primary) 12%, transparent);
  --frame-dropdown-menu-active-color: var(--frame-primary);
}`;

const rtlHtml = `<div frContextMenu dir="rtl">
  <div [frContextMenuTrigger]="menu">انقر بزر الماوس الأيمن هنا</div>

  <ng-template #menu="frContextMenuContent" frContextMenuContent>
    <div frContextMenuPanel>
      <button frContextMenuItem type="button">فتح</button>
      <button frContextMenuItem type="button">نسخ</button>
      <div frContextMenuSeparator></div>
      <button frContextMenuItem variant="destructive" type="button">حذف</button>
    </div>
  </ng-template>
</div>`;

const baseItems: ContextMenuPreviewItem[] = [
  { kind: 'item', label: 'Open', icon: 'tablerExternalLink' },
  { kind: 'item', label: 'Rename', icon: 'tablerEdit', shortcut: 'F2' },
  { kind: 'item', label: 'Duplicate', icon: 'tablerCopy', shortcut: 'Ctrl+D' },
  { kind: 'separator' },
  { kind: 'item', label: 'Delete', icon: 'tablerTrash', variant: 'destructive' },
];

const submenuItems: ContextMenuPreviewItem[] = [
  { kind: 'item', label: 'Open', icon: 'tablerExternalLink' },
  {
    kind: 'submenu',
    label: 'Share',
    icon: 'tablerShare',
    children: [
      { kind: 'item', label: 'Copy link', icon: 'tablerLink' },
      { kind: 'item', label: 'Download', icon: 'tablerDownload' },
      { kind: 'item', label: 'Open preview', icon: 'tablerExternalLink' },
    ],
  },
  { kind: 'separator' },
  { kind: 'item', label: 'Delete', icon: 'tablerTrash', variant: 'destructive' },
];

const groupedItems: ContextMenuPreviewItem[] = [
  { kind: 'label', label: 'File' },
  { kind: 'item', label: 'Open', icon: 'tablerFileText' },
  { kind: 'item', label: 'Move to folder', icon: 'tablerFolder' },
  { kind: 'separator' },
  { kind: 'label', label: 'View' },
  { kind: 'checkbox', label: 'Show preview', icon: 'tablerEye', checked: true },
  { kind: 'checkbox', label: 'Show details', checked: false },
];

const radioItems: ContextMenuPreviewItem[] = [
  { kind: 'label', label: 'Density' },
  { kind: 'radio', label: 'Comfortable', checked: true },
  { kind: 'radio', label: 'Compact' },
  { kind: 'radio', label: 'Dense' },
];

const heroConfig: ContextMenuPreviewConfig = {
  items: submenuItems,
};

const basicConfig: ContextMenuPreviewConfig = {
  items: [
    { kind: 'item', label: 'Profile' },
    { kind: 'item', label: 'Billing' },
    { kind: 'item', label: 'Team' },
    { kind: 'item', label: 'Subscription' },
  ],
};

const tokenInspectorConfig: ContextMenuPreviewConfig = {
  className: 'w-full',
  persistentPanel: true,
  triggerLabel: 'Right click the target',
  items: [
    { kind: 'label', label: 'File' },
    { kind: 'item', label: 'Open', icon: 'tablerFileText', shortcut: 'Ctrl+O' },
    { kind: 'item', label: 'Move to folder', icon: 'tablerFolder' },
    { kind: 'separator' },
    { kind: 'label', label: 'View' },
    { kind: 'checkbox', label: 'Show preview', icon: 'tablerEye', checked: true },
    { kind: 'checkbox', label: 'Show details', checked: false },
  ],
};

const customStylingConfig: ContextMenuPreviewConfig = {
  style: `--frame-dropdown-menu-radius: var(--frame-radius-lg);
--frame-dropdown-menu-shadow: 0 24px 60px color-mix(in srgb, var(--frame-primary) 16%, transparent);
--frame-dropdown-menu-active-bg: color-mix(in srgb, var(--frame-primary) 12%, transparent);
--frame-dropdown-menu-active-color: var(--frame-primary);`,
  items: groupedItems,
};

export const CONTEXT_MENU_DOC: ComponentDoc = {
  slug: 'context-menu',
  breadcrumb: 'Components / Context Menu',

  hero: {
    id: 'context-menu-hero',
    title: 'Preview',
    description: 'Right click the target area, or long press on touch devices.',
    preview: {
      component: DocsContextMenuPreviewComponent,
      inputs: {
        config: heroConfig,
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info context-menu',
    },
    manual: {
      steps: [
        {
          title: 'Import the context menu primitives your template needs.',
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
      language: 'html',
      code: basicHtml,
    },
  ],

  composition: `ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuGroup / ContextMenuLabel
    ├── ContextMenuItem
    ├── ContextMenuCheckboxItem
    ├── ContextMenuRadioGroup / ContextMenuRadioItem
    ├── ContextMenuSeparator
    └── ContextMenuSub
        ├── ContextMenuSubTrigger
        └── ContextMenuSubContent`,

  tokenInspector: {
    id: 'context-menu-tokens',
    title: 'Token Inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsContextMenuPreviewComponent,
      inputs: {
        config: tokenInspectorConfig,
      },
      inspectorLayout: 'popover',
      inspectorTargets: [
        {
          id: 'context-menu-panel',
          label: 'Panel',
          selector: '[data-token-target="context-menu-panel-preview"]',
          tokens: [
            '--frame-dropdown-menu-min-width',
            '--frame-dropdown-menu-bg',
            '--frame-dropdown-menu-color',
            '--frame-dropdown-menu-border',
            '--frame-dropdown-menu-radius',
            '--frame-dropdown-menu-shadow',
            '--frame-dropdown-menu-padding',
          ],
        },
        {
          id: 'context-menu-item',
          label: 'Item',
          selector: '[data-token-target="context-menu-item-preview"]',
          tokens: [
            '--frame-dropdown-menu-item-height',
            '--frame-dropdown-menu-active-bg',
            '--frame-dropdown-menu-active-color',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'context-menu-basic',
      title: 'Basic',
      description: 'A simple context menu with a few actions.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: basicConfig,
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'context-menu-submenu',
      title: 'Submenu',
      description: 'Use submenus to nest secondary actions.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: submenuItems },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: submenuHtml },
      ],
    },
    {
      id: 'context-menu-shortcuts',
      title: 'Shortcuts',
      description: 'Add shortcuts to show keyboard hints beside actions.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: baseItems },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: shortcutsHtml },
      ],
    },
    {
      id: 'context-menu-groups',
      title: 'Groups',
      description: 'Group related actions with labels and separators.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: groupedItems },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: groupsHtml },
      ],
    },
    {
      id: 'context-menu-icons',
      title: 'Icons',
      description: 'Combine icons with labels for quick scanning.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: baseItems },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: iconsHtml },
      ],
    },
    {
      id: 'context-menu-checkboxes',
      title: 'Checkboxes',
      description: 'Use checkbox items for independent toggles.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: groupedItems },
        },
      },
      code: [
        { language: 'ts', code: checkboxTs },
        { language: 'html', code: checkboxHtml },
      ],
    },
    {
      id: 'context-menu-radio',
      title: 'Radio',
      description: 'Use radio items for exclusive choices.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: radioItems },
        },
      },
      code: [
        { language: 'ts', code: radioTs },
        { language: 'html', code: radioHtml },
      ],
    },
    {
      id: 'context-menu-destructive',
      title: 'Destructive',
      description: 'Use destructive variants for dangerous actions.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: { items: [{ kind: 'item', label: 'Delete file', icon: 'tablerTrash', variant: 'destructive' }] },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: destructiveHtml },
      ],
    },
    {
      id: 'context-menu-custom-styling',
      title: 'Custom Styling',
      description: 'Context menus reuse dropdown-menu tokens for visual customization.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: customStylingHtml },
        { language: 'css', code: customStylingCss },
      ],
    },
    {
      id: 'context-menu-rtl',
      title: 'RTL',
      description: 'Context menus inherit direction from the trigger tree.',
      preview: {
        component: DocsContextMenuPreviewComponent,
        inputs: {
          config: {
            dir: 'rtl',
            triggerLabel: 'انقر بزر الماوس الأيمن هنا',
            items: [
              { kind: 'item', label: 'فتح', icon: 'tablerExternalLink' },
              { kind: 'item', label: 'نسخ', icon: 'tablerCopy' },
              { kind: 'separator' },
              { kind: 'item', label: 'حذف', icon: 'tablerTrash', variant: 'destructive' },
            ],
          },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokensDescription:
    'Context menu is built on the same menu primitives as Dropdown Menu, so it intentionally inherits the shared `--frame-dropdown-menu-*` token contract instead of defining a duplicate context-menu token namespace.',
  tokens: `
  --frame-dropdown-menu-bg: var(--frame-surface);
  --frame-dropdown-menu-color: var(--frame-surface-foreground);
  --frame-dropdown-menu-border: var(--frame-border);
  --frame-dropdown-menu-radius: var(--frame-radius-md);
  --frame-dropdown-menu-shadow: var(--frame-shadow-md);
  --frame-dropdown-menu-padding: var(--frame-density-panel-padding-sm);
  --frame-dropdown-menu-min-width: 13rem;
  --frame-dropdown-menu-item-height: var(--frame-density-control-height-sm);
  --frame-dropdown-menu-active-bg: var(--frame-accent);
  --frame-dropdown-menu-active-color: var(--frame-accent-foreground);
  `,
};

