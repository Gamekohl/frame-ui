import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsTreePreviewComponent } from './previews/tree-preview';

const importsCode = `import { FrTreeModule } from '@frame-ui-ng/components/tree';`;

const usageHtml = `<frame-tree aria-label="Files" [nodes]="files" [(selected)]="selected" [(expanded)]="expanded" />`;

const basicTs = `import { signal } from '@angular/core';
import { FrTreeModule, FrTreeNode } from '@frame-ui-ng/components/tree';

files: FrTreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'src/app',
        label: 'app',
        children: [
          { id: 'src/app/app.ts', label: 'app.ts' },
          { id: 'src/app/app.routes.ts', label: 'app.routes.ts' },
        ],
      },
      { id: 'src/main.ts', label: 'main.ts' },
    ],
  },
  { id: 'angular.json', label: 'angular.json' },
  { id: 'dist', label: 'dist', disabled: true },
];

selected = signal<string | null>('src/app/app.ts');
expanded = signal<readonly string[]>(['src', 'src/app']);`;

const basicHtml = `<div class="tree">
  <frame-tree aria-label="Files" [nodes]="files" [(selected)]="selected" [(expanded)]="expanded" />
</div>`;

const customTs = `import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrTreeModule } from '@frame-ui-ng/components/tree';`;

const customHtml = `<div class="tree">
  <frame-tree aria-label="Files with details" [nodes]="files" [expanded]="['src']">
    <ng-template frTreeNode let-node>
      <span>{{ node.label }}</span>
      @if (node.children) {
        <span frBadge variant="secondary">{{ node.children.length }}</span>
      }
    </ng-template>
  </frame-tree>
</div>`;

const lazyTs = `regions = signal<readonly FrTreeNode[]>([
  { id: 'europe', label: 'Europe', expandable: true },
  { id: 'asia', label: 'Asia', expandable: true },
]);

async load(expanded: readonly string[]): Promise<void> {
  // Request the children of the open nodes and put them into regions.
}`;

const lazyHtml = `<div class="tree">
  <frame-tree aria-label="Offices" [nodes]="regions()" (expandedChange)="load($event)" />
</div>`;

const tokens = `--frame-tree-row-height: var(--frame-density-control-height-sm);
--frame-tree-indent: 1.25rem;
--frame-tree-font-size: 0.875rem;
--frame-tree-color: var(--frame-foreground);
--frame-tree-hover-bg: var(--frame-accent);
--frame-tree-selected-bg: var(--frame-muted);`;

export const TREE_DOC: ComponentDoc = {
  slug: 'tree',
  breadcrumb: 'Components / Tree',

  hero: {
    id: 'tree-hero',
    title: 'Preview',
    preview: {
      component: DocsTreePreviewComponent,
      inputs: { config: { mode: 'basic' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info tree',
    },
    manual: {
      steps: [
        {
          title: 'Import the tree module.',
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
      component: DocsTreePreviewComponent,
      inputs: { config: { mode: 'basic' } },
      inspectorTargets: [
        {
          id: 'tree',
          label: 'Tree',
          selector: '.frame-tree',
          tokens: [
            '--frame-tree-row-height',
            '--frame-tree-indent',
            '--frame-tree-font-size',
            '--frame-tree-color',
            '--frame-tree-hover-bg',
            '--frame-tree-selected-bg',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'Pass the nodes as data. Every node needs an id that is unique in the whole tree.',
      preview: {
        component: DocsTreePreviewComponent,
        inputs: { config: { mode: 'basic' } },
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'custom',
      title: 'Custom nodes',
      description: 'A template gets the node, its level, and whether it is open.',
      preview: {
        component: DocsTreePreviewComponent,
        inputs: { config: { mode: 'custom' } },
      },
      code: [
        { language: 'ts', code: customTs },
        { language: 'html', code: customHtml },
      ],
    },
    {
      id: 'lazy',
      title: 'Load on demand',
      description:
        'Mark a node as expandable to show its arrow before the children are there. Load them when it opens.',
      preview: {
        component: DocsTreePreviewComponent,
        inputs: { config: { mode: 'lazy' } },
      },
      code: [
        { language: 'ts', code: lazyTs },
        { language: 'html', code: lazyHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
