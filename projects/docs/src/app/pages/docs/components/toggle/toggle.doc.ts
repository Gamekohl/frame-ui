import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsTogglePreviewComponent } from './previews/toggle-preview';

const importsCode = `import { FrToggleModule } from '@frame-ui-ng/components/toggle';`;
const formImportsCode = `import { FormControl, ReactiveFormsModule } from '@angular/forms';
${importsCode}`;

const basicHtml = `<button frToggle aria-label="Save item">
  <ng-icon frToggleIcon name="tablerBookmark" />
</button>`;

const usageHtml = `<button frToggle>
  <span frToggleLabel>Toggle</span>
</button>`;

const outlineHtml = `<button frToggle variant="outline" aria-label="Bold text">
  <ng-icon frToggleIcon name="tablerBold" />
</button>

<button frToggle variant="outline" defaultPressed aria-label="Italic text">
  <ng-icon frToggleIcon name="tablerItalic" />
</button>`;

const textHtml = `<button frToggle variant="outline">
  <ng-icon frToggleIcon name="tablerStar" />
  <span frToggleLabel>Favorite</span>
</button>`;

const sizeHtml = `<button frToggle size="sm" aria-label="Compact favorite">
  <ng-icon frToggleIcon name="tablerStar" />
</button>

<button frToggle aria-label="Default favorite">
  <ng-icon frToggleIcon name="tablerStar" />
</button>

<button frToggle size="lg" aria-label="Large favorite">
  <ng-icon frToggleIcon name="tablerStar" />
</button>`;

const disabledHtml = `<button frToggle disabled aria-label="Muted notifications">
  <ng-icon frToggleIcon name="tablerBell" />
</button>

<button frToggle defaultPressed disabled>
  <ng-icon frToggleIcon name="tablerEye" />
  <span frToggleLabel>Visible</span>
</button>`;

const controlledTs = `import { signal } from '@angular/core';
${importsCode}

readonly previewEnabled = signal(true);`;

const controlledHtml = `<button
  frToggle
  [pressed]="previewEnabled()"
  (pressedChange)="previewEnabled.set($event)"
>
  <ng-icon frToggleIcon name="tablerEye" />
  <span frToggleLabel>
    {{ previewEnabled() ? 'Preview on' : 'Preview off' }}
  </span>
</button>`;

const formsTs = `${formImportsCode}

readonly notificationsControl = new FormControl(true, {
  nonNullable: true,
});`;

const formsHtml = `<button frToggle [formControl]="notificationsControl">
  <ng-icon frToggleIcon name="tablerBell" />
  <span frToggleLabel>Product updates</span>
</button>`;

const customCss = `.favorite-toggle {
  --frame-toggle-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-background));
  --frame-toggle-color: var(--frame-primary);
  --frame-toggle-hover-bg: color-mix(in srgb, var(--frame-primary) 16%, var(--frame-background));
  --frame-toggle-pressed-bg: var(--frame-primary);
  --frame-toggle-pressed-color: var(--frame-primary-foreground);
}`;

const rtlHtml = `<div dir="rtl" lang="ar">
  <button frToggle variant="outline">
    <ng-icon frToggleIcon name="tablerBookmark" />
    <span frToggleLabel>حفظ</span>
  </button>
</div>`;

const tokens = `--frame-toggle-height: var(--frame-density-control-height-md);
--frame-toggle-padding-x: var(--frame-density-control-padding-x-sm);
--frame-toggle-radius: var(--frame-radius-md);
--frame-toggle-bg: transparent;
--frame-toggle-color: var(--frame-foreground);
--frame-toggle-border: transparent;
--frame-toggle-hover-bg: var(--frame-muted);
--frame-toggle-pressed-bg: var(--frame-accent);
--frame-toggle-pressed-color: var(--frame-accent-foreground);`;

export const TOGGLE_DOC: ComponentDoc = {
  slug: 'toggle',
  breadcrumb: 'Components / Toggle',

  hero: {
    id: 'toggle-hero',
    title: 'Preview',
    preview: {
      component: DocsTogglePreviewComponent,
      inputs: {
        config: { mode: 'basic' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info toggle',
    },
    manual: {
      steps: [
        {
          title: 'Import the toggle primitive.',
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

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsTogglePreviewComponent,
      containerClass: 'block',
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Toggle root',
          selector: '[data-token-target="toggle-root"]',
          tokens: [
            '--frame-toggle-height',
            '--frame-toggle-padding-x',
            '--frame-toggle-radius',
            '--frame-toggle-bg',
            '--frame-toggle-color',
            '--frame-toggle-hover-bg',
          ],
        },
        {
          id: 'pressed',
          label: 'Pressed state',
          selector: '[data-token-target="toggle-pressed"]',
          tokens: [
            '--frame-toggle-pressed-bg',
            '--frame-toggle-pressed-color',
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
        component: DocsTogglePreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
        { language: 'ts', code: importsCode },
        {
          language: 'html',
          code: `<button frToggle defaultPressed class="favorite-toggle">
  <ng-icon frToggleIcon name="tablerStar" />
  <span frToggleLabel>Starred</span>
</button>`,
        },
        { language: 'css', code: customCss },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Use a toggle for a single independent on/off action such as saving, starring, or muting.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'outline',
      title: 'Outline',
      description: 'Use the outline variant when the toggle sits beside other bordered controls.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'outline' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: outlineHtml },
      ],
    },
    {
      id: 'with-text',
      title: 'With Text',
      description: 'Project a label when the icon alone would be too ambiguous for the action.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'text' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: textHtml },
      ],
    },
    {
      id: 'size',
      title: 'Size',
      description: 'Choose small, default, or large sizing to match dense toolbars or larger action rows.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'size' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: sizeHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'Disabled toggles preserve their current state while blocking pointer and form interaction.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
    {
      id: 'controlled',
      title: 'Controlled',
      description: 'Bind pressed and pressedChange when parent state should own the selected value.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'controlled' } },
      },
      code: [
        { language: 'ts', code: controlledTs },
        { language: 'html', code: controlledHtml },
      ],
    },
    {
      id: 'forms',
      title: 'Reactive Forms',
      description: 'Because FrToggle implements ControlValueAccessor, it can bind directly to a boolean FormControl.',
      preview: {
        component: DocsTogglePreviewComponent,
        inputs: { config: { mode: 'forms' } },
      },
      code: [
        { language: 'ts', code: formsTs },
        { language: 'html', code: formsHtml },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Toggle spacing is logical, so icon and label rhythm follows the document direction.',
      preview: {
        component: DocsTogglePreviewComponent,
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
