import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsResizablePreviewComponent } from './previews/resizable-preview';

const importsCode = `import { FrResizableModule } from '@frame-ui-ng/components/resizable';`;

const basicHtml = `<div frResizablePanelGroup aria-label="Inbox split view">
  <section frResizablePanel [defaultSize]="32" [minSize]="20">Inbox</section>
  <div frResizableHandle></div>
  <section frResizablePanel [defaultSize]="68" [minSize]="30">Message preview</section>
</div>`;

const verticalHtml = `<div frResizablePanelGroup orientation="vertical" aria-label="Report editor">
  <section frResizablePanel [defaultSize]="28" [minSize]="18">Toolbar</section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="72" [minSize]="35">Report body</section>
</div>`;

const handleHtml = `<div frResizablePanelGroup aria-label="Visible handle split view">
  <section frResizablePanel [defaultSize]="35" [minSize]="20">Filters</section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="65" [minSize]="35">Results</section>
</div>`;

const nestedHtml = `<div frResizablePanelGroup aria-label="Nested workspace">
  <section frResizablePanel [defaultSize]="28" [minSize]="18">Project list</section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="72" [minSize]="35" data-no-padding>
    <div frResizablePanelGroup orientation="vertical" aria-label="Nested editor panels">
      <section frResizablePanel [defaultSize]="62" [minSize]="35">Editor</section>
      <div frResizableHandle withHandle></div>
      <section frResizablePanel [defaultSize]="38" [minSize]="20">Activity log</section>
    </div>
  </section>
</div>`;

const customCss = `.review-resizable {
  --frame-resizable-radius: var(--frame-radius-lg);
  --frame-resizable-border: color-mix(in srgb, var(--frame-primary) 22%, var(--frame-border));
  --frame-resizable-bg: linear-gradient(135deg, var(--frame-surface), color-mix(in srgb, var(--frame-primary) 8%, var(--frame-surface)));
  --frame-resizable-handle-size: 0.75rem;
  --frame-resizable-handle-active-bg: color-mix(in srgb, var(--frame-primary) 34%, transparent);
}`;

const tokens = `--frame-resizable-bg: var(--frame-surface);
--frame-resizable-border: var(--frame-border);
--frame-resizable-radius: var(--frame-radius-lg);
--frame-resizable-handle-size: 0.625rem;
--frame-resizable-handle-active-bg: color-mix(in srgb, var(--frame-primary) 24%, transparent);`;

export const RESIZABLE_DOC: ComponentDoc = {
  slug: 'resizable',
  breadcrumb: 'Components / Resizable',

  hero: {
    id: 'resizable-hero',
    title: 'Preview',
    preview: {
      component: DocsResizablePreviewComponent,
      inputs: {
        config: { mode: 'hero' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info resizable',
    },
    manual: {
      steps: [
        {
          title: 'Import the resizable panel group, panel, and handle primitives.',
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
      code: importsCode,
    },
    {
      language: 'html',
      code: basicHtml,
    },
  ],

  composition: `FrResizablePanelGroup
├── FrResizablePanel
├── FrResizableHandle
└── FrResizablePanel`,

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsResizablePreviewComponent,
      containerClass: 'block',
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Panel group',
          selector: '[data-token-target="resizable-root"]',
          tokens: [
            '--frame-resizable-border',
            '--frame-resizable-radius',
            '--frame-resizable-bg',
          ],
        },
        {
          id: 'handle',
          label: 'Resize handle',
          selector: '[data-token-target="resizable-handle"]',
          tokens: [
            '--frame-resizable-handle-size',
            '--frame-resizable-handle-active-bg',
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
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<div frResizablePanelGroup class="review-resizable" aria-label="Custom resizable view">
  <section frResizablePanel [defaultSize]="38" [minSize]="24">Queue</section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="62" [minSize]="32">Review board</section>
</div>`,
        },
        {
          language: 'css',
          code: customCss,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Use a horizontal panel group for common master-detail and sidebar layouts.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'basic' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: basicHtml,
        },
      ],
    },
    {
      id: 'vertical',
      title: 'Vertical',
      description: 'Switch orientation when users need to resize stacked regions such as toolbars, editors, and logs.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'vertical' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: verticalHtml,
        },
      ],
    },
    {
      id: 'handle',
      title: 'Handle',
      description: 'Add withHandle to show a visible drag affordance while keeping the full handle area easy to target.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'handle' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: handleHtml,
        },
      ],
    },
    {
      id: 'nested',
      title: 'Nested',
      description: 'Nest panel groups to combine sidebar resizing with independently resizable editor regions.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'nested' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: nestedHtml,
        },
      ],
    },
    {
      id: 'constraints',
      title: 'Panel constraints',
      description: 'Use minSize and maxSize to constrain panels. If minSize is omitted, a panel can collapse to 0% and expand again from the handle.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'constraints' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<div frResizablePanelGroup aria-label="Constrained split view">
  <!-- No minSize: this panel can collapse completely and expand again. -->
  <section frResizablePanel [defaultSize]="24">
    Optional navigation
  </section>
  <div frResizableHandle withHandle></div>

  <section frResizablePanel [defaultSize]="30" [minSize]="18" [maxSize]="45" collapsible [collapsedSize]="8">
    Pinned filters
  </section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="46" [minSize]="40">
    Content
  </section>
</div>`,
        },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Horizontal resizing accounts for RTL direction so keyboard and pointer movement feel natural.',
      preview: {
        component: DocsResizablePreviewComponent,
        inputs: {
          config: { mode: 'rtl' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<div dir="rtl" frResizablePanelGroup aria-label="واجهة قابلة لتغيير الحجم">
  <section frResizablePanel [defaultSize]="34" [minSize]="20">القائمة</section>
  <div frResizableHandle withHandle></div>
  <section frResizablePanel [defaultSize]="66" [minSize]="30">المحتوى</section>
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};

