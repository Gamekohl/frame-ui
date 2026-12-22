import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsKbdPreviewComponent } from './previews/kbd-preview';

const importsCode = `import { FrKbdModule } from '@frame-ui-ng/components/kbd';`;

const usageHtml = `<kbd frKbd>Esc</kbd>`;

const basicHtml = `<p>Press <kbd frKbd>Esc</kbd> to close the dialog.</p>`;

const combinationHtml = `<span class="keys">
  <kbd frKbd>Ctrl</kbd>
  <kbd frKbd>Shift</kbd>
  <kbd frKbd>P</kbd>
</span>`;

const tokens = `--frame-kbd-bg: var(--frame-muted);
--frame-kbd-color: var(--frame-foreground);
--frame-kbd-border: var(--frame-border-strong);`;

export const KBD_DOC: ComponentDoc = {
  slug: 'kbd',
  breadcrumb: 'Components / Kbd',

  hero: {
    id: 'kbd-hero',
    title: 'Preview',
    preview: {
      component: DocsKbdPreviewComponent,
      inputs: { config: { mode: 'combination' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info kbd',
    },
    manual: {
      steps: [
        {
          title: 'Import the kbd module.',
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
      component: DocsKbdPreviewComponent,
      inputs: { config: { mode: 'combination' } },
      inspectorTargets: [
        {
          id: 'kbd',
          label: 'Key',
          selector: '.frame-kbd',
          tokens: ['--frame-kbd-bg', '--frame-kbd-color', '--frame-kbd-border'],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Put the directive on the native kbd element.',
      preview: {
        component: DocsKbdPreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'combination',
      title: 'Key combination',
      description: 'Use one element per key.',
      preview: {
        component: DocsKbdPreviewComponent,
        inputs: { config: { mode: 'combination' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: combinationHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
