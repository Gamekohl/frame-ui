import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsChipPreviewComponent } from './previews/chip-preview';

const importsCode = `import { FrChipModule } from '@frame-ui-ng/components/chip';`;

const usageHtml = `<span frChip>Design</span>`;

const basicHtml = `<div class="chips">
  <span frChip>Design</span>
  <span frChip>Engineering</span>
</div>`;

const removableTs = `import { signal } from '@angular/core';
import { FrChipModule } from '@frame-ui-ng/components/chip';

filters = signal(['Design', 'Engineering', 'Berlin']);

remove(filter: string): void {
  this.filters.update((filters) => filters.filter((item) => item !== filter));
}`;

const removableHtml = `<div class="chips">
  @for (filter of filters(); track filter) {
    <span frChip removable (removed)="remove(filter)">{{ filter }}</span>
  } @empty {
    <span>No filters</span>
  }
</div>`;

const disabledHtml = `<span frChip removable disabled>Read only</span>`;

const tokens = `--frame-chip-height: 1.75rem;
--frame-chip-bg: var(--frame-muted);
--frame-chip-color: var(--frame-foreground);
--frame-chip-border: var(--frame-border-strong);
--frame-chip-radius: var(--frame-radius-sm);`;

export const CHIP_DOC: ComponentDoc = {
  slug: 'chip',
  breadcrumb: 'Components / Chip',

  hero: {
    id: 'chip-hero',
    title: 'Preview',
    preview: {
      component: DocsChipPreviewComponent,
      inputs: { config: { mode: 'removable' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info chip',
    },
    manual: {
      steps: [
        {
          title: 'Import the chip module.',
          code: { language: 'ts', code: importsCode },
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
    preview: {
      component: DocsChipPreviewComponent,
      inputs: { config: { mode: 'removable' } },
      inspectorTargets: [
        {
          id: 'chip',
          label: 'Chip',
          selector: '.frame-chip',
          tokens: [
            '--frame-chip-height',
            '--frame-chip-bg',
            '--frame-chip-color',
            '--frame-chip-border',
            '--frame-chip-radius',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'A chip without a button only shows a value.',
      preview: {
        component: DocsChipPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'removable',
      title: 'Removable',
      description:
        'The chip tells you that it should go. Take it out of your own list, and it disappears.',
      preview: {
        component: DocsChipPreviewComponent,
        inputs: { config: { mode: 'removable' } },
      },
      code: [
        { language: 'ts', code: removableTs },
        { language: 'html', code: removableHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'A disabled chip keeps its button, but it cannot be used.',
      preview: {
        component: DocsChipPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
