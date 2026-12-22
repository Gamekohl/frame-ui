import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrTreeModule, FrTreeNode } from '@frame-ui-ng/components/tree';

export type TreePreviewMode = 'basic' | 'custom' | 'lazy';

export type TreePreviewConfig = {
  mode: TreePreviewMode;
};

const FILES: FrTreeNode[] = [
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

@Component({
  selector: 'docs-tree-preview',
  host: {
    class: 'block w-full',
  },
  imports: [FrBadgeModule, FrTreeModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('basic') {
        <div class="tree">
          <frame-tree
            aria-label="Files"
            [nodes]="files"
            [(selected)]="selected"
            [(expanded)]="expanded"
          />
        </div>
      }

      @case ('custom') {
        <div class="tree">
          <frame-tree aria-label="Files with details" [nodes]="files" [expanded]="['src']">
            <ng-template frTreeNode let-node>
              <span>{{ node.label }}</span>
              @if (node.children) {
                <span frBadge variant="secondary">{{ node.children.length }}</span>
              }
            </ng-template>
          </frame-tree>
        </div>
      }

      @case ('lazy') {
        <div class="tree">
          <frame-tree aria-label="Offices" [nodes]="regions()" (expandedChange)="load($event)" />
        </div>
      }
    }
  `,
  styles: `
    .tree {
      width: min(100%, 20rem);
      margin-inline: auto;
    }
  `,
})
export class DocsTreePreviewComponent {
  readonly config = input.required<TreePreviewConfig>();

  protected readonly files = FILES;
  protected readonly selected = signal<string | null>('src/app/app.ts');
  protected readonly expanded = signal<readonly string[]>(['src', 'src/app']);

  protected readonly regions = signal<readonly FrTreeNode[]>([
    { id: 'europe', label: 'Europe', expandable: true },
    { id: 'asia', label: 'Asia', expandable: true },
  ]);

  protected load(expanded: readonly string[]): void {
    const cities: Record<string, string[]> = {
      europe: ['Berlin', 'Lisbon', 'Oslo'],
      asia: ['Osaka', 'Seoul'],
    };

    // Stands in for a request to your server.
    setTimeout(
      () =>
        this.regions.update((regions) =>
          regions.map((region) =>
            expanded.includes(region.id) && !region.children
              ? {
                  ...region,
                  children: cities[region.id].map((city) => ({ id: city, label: city })),
                }
              : region,
          ),
        ),
      400,
    );
  }
}
