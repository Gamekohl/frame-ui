import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsItemPreviewComponent } from './previews/item-preview';

const importsCode = `import { FrItemModule } from '@frame-ui-ng/components/item';`;
const actionImportsCode = `${importsCode}
import { FrButtonModule } from '@frame-ui-ng/components/button';`;
const avatarImportsCode = `${importsCode}
import { FrAvatarModule } from '@frame-ui-ng/components/avatar';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';`;

const basicHtml = `<div frItem variant="outline">
  <span frItemMedia variant="icon">
    <ng-icon name="tablerFileText" />
  </span>
  <span frItemContent>
    <span frItemTitle>Component documentation</span>
    <span frItemDescription>
      Build rows with media, content, descriptions, and actions.
    </span>
  </span>
  <span frItemActions>
    <button frButton appearance="outline" size="sm" type="button">Open</button>
  </span>
</div>`;

const groupHtml = `<div frItemGroup>
  <div frItem interactive>
    <span frItemMedia variant="icon">
      <ng-icon name="tablerFileText" />
    </span>
    <span frItemContent>
      <span frItemTitle>Documentation</span>
      <span frItemDescription>Read setup guides and API reference.</span>
    </span>
  </div>
  <div frItemSeparator></div>
  <div frItem interactive>
    <span frItemMedia variant="icon">
      <ng-icon name="tablerCode" />
    </span>
    <span frItemContent>
      <span frItemTitle>Examples</span>
      <span frItemDescription>Copy working patterns into your app.</span>
    </span>
  </div>
</div>`;

const linkHtml = `<a frItem interactive variant="outline" href="/docs/components/item">
  <span frItemMedia variant="icon">
    <ng-icon name="tablerArrowRight" />
  </span>
  <span frItemContent>
    <span frItemTitle>Open component docs</span>
    <span frItemDescription>Items can be anchors when the whole row navigates.</span>
  </span>
  <span frItemActions>
    <ng-icon name="tablerChevronRight" size="16" />
  </span>
</a>`;

const variantsHtml = `<div frItem>...</div>
<div frItem variant="outline">...</div>
<div frItem variant="muted">...</div>`;

const sizesHtml = `<div frItem size="default">...</div>
<div frItem size="sm">...</div>
<div frItem size="xs">...</div>`;

const mediaHtml = `<div frItem variant="outline">
  <span frItemMedia variant="icon">
    <ng-icon name="tablerCalendar" />
  </span>
  <span frItemContent>
    <span frItemTitle>Icon media</span>
    <span frItemDescription>Use icons for compact semantic hints.</span>
  </span>
</div>

<div frItem variant="outline">
  <span frItemMedia variant="image">
    <img src="/preview.jpg" alt="Preview" />
  </span>
  <span frItemContent>
    <span frItemTitle>Image media</span>
    <span frItemDescription>Use images for visual previews.</span>
  </span>
</div>`;

const avatarHtml = `<div frItem variant="outline">
  <span frItemMedia variant="avatar">
    <span frAvatar>
      <span frAvatarFallback>JD</span>
    </span>
  </span>
  <span frItemContent>
    <span frItemTitle>Julia Designer</span>
    <span frItemDescription>Product designer, FrameUIs</span>
  </span>
  <span frItemActions>
    <span frBadge variant="secondary">Online</span>
  </span>
</div>`;

const actionsHtml = `<div frItem variant="outline">
  <span frItemMedia variant="icon">
    <ng-icon name="tablerSettings" />
  </span>
  <span frItemContent>
    <span frItemTitle>Notification settings</span>
    <span frItemDescription>Choose how this workspace keeps you updated.</span>
  </span>
  <span frItemActions>
    <button frButton appearance="ghost" size="sm" type="button" aria-label="More options">
      <ng-icon frButtonIcon name="tablerDots" size="18" />
    </button>
  </span>
</div>`;

const customStylingHtml = `<div frItem class="docs-item-featured">
  <span frItemMedia variant="icon">
    <ng-icon name="tablerPalette" />
  </span>
  <span frItemContent>
    <span frItemTitle>Featured item</span>
    <span frItemDescription>Override item tokens locally.</span>
  </span>
</div>`;

const customStylingCss = `.docs-item-featured {
  --frame-item-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-surface));
  --frame-item-border: color-mix(in srgb, var(--frame-primary) 24%, var(--frame-border));
  --frame-item-radius: var(--frame-radius-lg);
}`;

const rtlHtml = `<div dir="rtl">
  <div frItem variant="outline">
    <span frItemMedia variant="icon">
      <ng-icon name="tablerUser" />
    </span>
    <span frItemContent>
      <span frItemTitle>ملف المستخدم</span>
      <span frItemDescription>العناصر تستخدم خصائص منطقية لدعم الاتجاه.</span>
    </span>
    <span frItemActions>
      <button frButton appearance="outline" size="sm" type="button">فتح</button>
    </span>
  </div>
</div>`;

export const ITEM_DOC: ComponentDoc = {
  slug: 'item',
  breadcrumb: 'Components / Item',

  hero: {
    id: 'item-hero',
    title: 'Preview',
    description:
      'A flexible row primitive for building settings rows, navigation rows, object summaries, and grouped lists.',
    preview: {
      component: DocsItemPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info item',
    },
    manual: {
      steps: [
        {
          title: 'Import the item primitives your template needs.',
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
      code: actionImportsCode,
    },
    {
      language: 'html',
      code: basicHtml,
    },
  ],

  composition: `Item
├── ItemMedia
├── ItemContent
│   ├── ItemHeader
│   ├── ItemTitle
│   ├── ItemDescription
│   └── ItemFooter
├── ItemActions
└── ItemGroup
    ├── Item
    └── ItemSeparator`,

  tokenInspector: {
    id: 'item-tokens',
    title: 'Token Inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsItemPreviewComponent,
      inputs: {
        config: {
          mode: 'inspector',
        },
      },
      inspectorTargets: [
        {
          id: 'item-root',
          label: 'Item',
          selector: '[data-token-target="item-root"]',
          tokens: [
            '--frame-item-gap',
            '--frame-item-padding',
            '--frame-item-radius',
            '--frame-item-bg',
            '--frame-item-color',
            '--frame-item-border',
            '--frame-item-hover-bg',
          ],
        },
        {
          id: 'item-group',
          label: 'Group',
          selector: '[data-token-target="item-group"]',
          tokens: [
            '--frame-item-radius',
          ],
        },
        {
          id: 'item-media',
          label: 'Media',
          selector: '[data-token-target="item-media"]',
          tokens: [
            '--frame-item-media-size',
          ],
        },
        {
          id: 'item-separator',
          label: 'Separator',
          selector: '[data-token-target="item-separator"]',
          tokens: [
            '--frame-item-padding',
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
        component: DocsItemPreviewComponent,
        inputs: {
          config: {
            mode: 'basic',
            style: `--frame-item-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-surface));
--frame-item-border: color-mix(in srgb, var(--frame-primary) 24%, var(--frame-border));
--frame-item-radius: var(--frame-radius-lg);`,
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
          code: customStylingHtml,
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
      id: 'item-basic',
      title: 'Basic',
      description: 'Use an item to align media, content, descriptions, and trailing actions.',
      preview: {
        component: DocsItemPreviewComponent,
      },
      code: [
        { language: 'ts', code: actionImportsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'item-group',
      title: 'Group',
      description: 'Wrap related rows in an item group and separate them with item separators.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'group' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: groupHtml },
      ],
    },
    {
      id: 'item-link',
      title: 'Link',
      description:
        'Apply FrItem to an anchor and mark it interactive when the whole row navigates.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'link' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: linkHtml },
      ],
    },
    {
      id: 'item-variants',
      title: 'Variants',
      description: 'Use default, outline, or muted variants depending on row emphasis.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'variants' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: variantsHtml },
      ],
    },
    {
      id: 'item-sizes',
      title: 'Sizes',
      description: 'Use default, sm, or xs sizes for different row densities.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'sizes' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: sizesHtml },
      ],
    },
    {
      id: 'item-media',
      title: 'Media',
      description: 'Use media variants for icons, images, and other leading visuals.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'media' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: mediaHtml },
      ],
    },
    {
      id: 'item-avatar',
      title: 'Avatar',
      description: 'Pair item media with Avatar for people, teams, and account rows.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'avatar' } },
      },
      code: [
        { language: 'ts', code: avatarImportsCode },
        { language: 'html', code: avatarHtml },
      ],
    },
    {
      id: 'item-actions',
      title: 'Actions',
      description: 'Use actions for controls, badges, shortcuts, or row-level metadata.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'actions' } },
      },
      code: [
        { language: 'ts', code: actionImportsCode },
        { language: 'html', code: actionsHtml },
      ],
    },
    {
      id: 'item-rtl',
      title: 'RTL support',
      description:
        'Items use logical spacing, so media and actions adapt when direction changes.',
      preview: {
        component: DocsItemPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: actionImportsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-item-bg: transparent;
  --frame-item-border: transparent;
  --frame-item-color: var(--frame-foreground);
  --frame-item-radius: var(--frame-radius-lg);
  --frame-item-padding: var(--frame-density-panel-padding-md);
  --frame-item-gap: var(--frame-density-gap-lg);
  --frame-item-media-size: 2.5rem;
  --frame-item-hover-bg: var(--frame-accent);
  `,
};

