import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsTooltipPreviewComponent } from './previews/tooltip-preview';

const importsCode = `import { FrTooltipModule } from '@frame-ui-ng/components/tooltip';`;
const buttonImportsCode = `import { FrButtonModule } from '@frame-ui-ng/components/button';
${importsCode}`;

const usageHtml = `<button frButton frTooltip="Helpful details." type="button">
  Hover for context
</button>`;

const arrowHtml = `<button frButton frTooltip="A small arrow points back to the trigger." frTooltipArrow type="button">
  With arrow
</button>`;

const sidesHtml = `<button frButton frTooltip="Top side" frTooltipSide="top" frTooltipArrow type="button">
  Top
</button>`;

const shortcutHtml = `<button frButton appearance="outline" [frTooltip]="tip" frTooltipArrow type="button">
  <ng-icon frButtonIcon name="tablerDeviceFloppy" />
  <span frButtonLabel>Save draft</span>
</button>

<ng-template #tip>
  <div class="shortcut-tooltip">
    <span>Save current draft</span>
    <kbd frTooltipShortcut>Ctrl S</kbd>
  </div>
</ng-template>`;

const disabledHtml = `<span
  class="tooltip-disabled-trigger"
  frTooltip="Upgrade permissions before running this action."
  frTooltipArrow
  tabindex="0"
>
  <button frButton disabled type="button" tabindex="-1">
    Locked action
  </button>
</span>`;

const delayHtml = `<button
  frButton
  frTooltip="Delayed hints avoid flashing."
  [frTooltipOpenDelay]="650"
  [frTooltipCloseDelay]="120"
  frTooltipArrow
  type="button"
>
  Intentional delay
</button>`;

const customCss = `.branded-tooltip {
  --frame-tooltip-bg: linear-gradient(
    135deg,
    color-mix(in srgb, var(--frame-success) 32%, var(--frame-foreground)),
    color-mix(in srgb, var(--frame-info) 28%, var(--frame-foreground))
  );
  --frame-tooltip-color: var(--frame-background);
  --frame-tooltip-radius: var(--frame-radius-full);
  --frame-tooltip-padding: 0.5rem 0.875rem;
  --frame-tooltip-shadow: 0 16px 36px color-mix(in srgb, var(--frame-success) 24%, transparent);
}`;

const rtlHtml = `<div dir="rtl" lang="ar">
  <button frButton frTooltip="تلميح قصير مرتبط بالزر." frTooltipSide="right" frTooltipArrow type="button">
    مساعدة
  </button>
</div>`;

const tokens = `--frame-tooltip-bg: var(--frame-surface);
--frame-tooltip-color: var(--frame-foreground);
--frame-tooltip-border: var(--frame-frame-line-muted, var(--frame-border));
--frame-tooltip-radius: var(--frame-radius-md);
--frame-tooltip-shadow: var(--frame-shadow-md);
--frame-tooltip-padding: calc(var(--frame-density-gap-md) * 0.75) calc(var(--frame-density-gap-md) * 1.25);
--frame-tooltip-max-width: 18rem;
--frame-tooltip-arrow-size: 0.5rem;`;

export const TOOLTIP_DOC: ComponentDoc = {
  slug: 'tooltip',
  breadcrumb: 'Components / Tooltip',

  hero: {
    id: 'tooltip-hero',
    title: 'Preview',
    preview: {
      component: DocsTooltipPreviewComponent,
      inputs: {
        config: { mode: 'basic' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info tooltip',
    },
    manual: {
      steps: [
        {
          title: 'Import the tooltip primitives.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: buttonImportsCode },
    { language: 'html', code: usageHtml },
  ],

  composition: `FrTooltipDirective
└── FrTooltipShortcut`,

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsTooltipPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'panel',
          label: 'Tooltip panel',
          selector: '[data-token-target="tooltip-panel"]',
          tokens: [
            '--frame-tooltip-bg',
            '--frame-tooltip-color',
            '--frame-tooltip-border',
            '--frame-tooltip-radius',
            '--frame-tooltip-shadow',
            '--frame-tooltip-padding',
          ],
        },
        {
          id: 'arrow',
          label: 'Arrow',
          selector: '[data-token-target="tooltip-panel"]',
          tokens: [
            '--frame-tooltip-arrow-size',
            '--frame-tooltip-bg',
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
        component: DocsTooltipPreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        {
          language: 'html',
          code: `<button
  frButton
  class="branded-tooltip"
  frTooltip="Styled with local tooltip tokens."
  frTooltipArrow
  type="button"
>
  Branded hint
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
      description: 'Use a tooltip for concise supplemental information on hover or keyboard focus.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: usageHtml },
      ],
    },
    {
      id: 'arrow',
      title: 'Arrow',
      description: 'Use arrow when the trigger relationship benefits from a stronger visual pointer.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'arrow' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: arrowHtml },
      ],
    },
    {
      id: 'side',
      title: 'Side',
      description: 'Set side to top, right, bottom, or left. The overlay falls back when space is tight.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'sides' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: sidesHtml },
      ],
    },
    {
      id: 'shortcut',
      title: 'With Keyboard Shortcut',
      description: 'Tooltips can include tiny shortcut hints when an action has a matching key command.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'shortcut' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: shortcutHtml },
      ],
    },
    {
      id: 'disabled-button',
      title: 'Disabled Button',
      description: 'Wrap disabled buttons because native disabled controls do not dispatch hover or focus events.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
    {
      id: 'delay',
      title: 'Delay',
      description: 'Tune open and close delays for dense toolbars where accidental hover is common.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'delay' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: delayHtml },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Tooltip positioning works in right-to-left layouts and keeps content direction intact.',
      preview: {
        component: DocsTooltipPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: buttonImportsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
