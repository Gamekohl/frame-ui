import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsTableFeaturesPreviewComponent } from './previews/table-features-preview';
import { DocsTablePreviewComponent } from './previews/table-preview';

const importsCode = `import { CurrencyPipe } from '@angular/common';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrTableModule } from '@frame-ui-ng/components/table';`;

const basicTs = `${importsCode}

columns = ['id', 'app', 'status', 'region', 'cost'];

deployments = [
  { id: 'DEP-2048', app: 'Atlas Studio', owner: 'Mira', status: 'Ready', region: 'EU Central', cost: 1280 },
  { id: 'DEP-2049', app: 'Northwind Portal', owner: 'Rhea', status: 'Queued', region: 'US East', cost: 860 },
  { id: 'DEP-2050', app: 'Signal Desk', owner: 'Nora', status: 'Ready', region: 'AP South', cost: 1440 },
];

badgeVariant(status: string): 'success' | 'secondary' | 'destructive' {
  if (status === 'Failed') {
    return 'destructive';
  }

  return status === 'Queued' ? 'secondary' : 'success';
}

totalCost(): number {
  return this.deployments.reduce((total, deployment) => total + deployment.cost, 0);
}`;

const basicHtml = `<div frTableContainer>
  <table frTable variant="outline" [dataSource]="deployments">
    <caption frTableCaption>Deployment activity from the current workspace.</caption>

    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="status">
      <th frHeaderCell *frHeaderCellDef>Status</th>
      <td frCell *frCellDef="let deployment">
        <span frBadge [variant]="badgeVariant(deployment.status)">{{ deployment.status }}</span>
      </td>
    </ng-container>

    <ng-container frColumnDef="region">
      <th frHeaderCell *frHeaderCellDef>Region</th>
      <td frCell frTableMuted *frCellDef="let deployment">{{ deployment.region }}</td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Monthly</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="columns"></tr>
    <tr frRow *frRowDef="let row; columns: columns"></tr>
  </table>
</div>`;

const footerHtml = `<div frTableContainer>
  <table frTable variant="outline" [dataSource]="deployments">
    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
      <td frFooterCell *frFooterCellDef>Total</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
      <td frFooterCell *frFooterCellDef></td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Monthly</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
      <td frFooterCell frTableNumeric *frFooterCellDef>{{ totalCost() | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app', 'cost']"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app', 'cost']"></tr>
    <tr frFooterRow *frFooterRowDef="['id', 'app', 'cost']"></tr>
  </table>
</div>`;

const actionsHtml = `<div frTableContainer>
  <table frTable variant="outline" [dataSource]="deployments">
    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="actions">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Actions</th>
      <td frCell frTableNumeric *frCellDef="let deployment">
        <button frButton appearance="ghost" size="sm" type="button">Review</button>
      </td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app', 'actions']"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app', 'actions']"></tr>
  </table>
</div>`;

const dynamicTs = `import { computed, signal } from '@angular/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
${basicTs}

showOwner = signal(true);

dynamicColumns = computed(() =>
  this.showOwner() ? ['id', 'app', 'owner', 'region'] : ['id', 'app', 'region'],
);`;

const dynamicHtml = `<button frButton appearance="outline" size="sm" type="button" (click)="showOwner.update((value) => !value)">
  {{ showOwner() ? 'Hide owner' : 'Show owner' }}
</button>

<table frTable variant="outline" [dataSource]="deployments">
  <ng-container frColumnDef="id">
    <th frHeaderCell *frHeaderCellDef>Deploy</th>
    <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
  </ng-container>

  <ng-container frColumnDef="app">
    <th frHeaderCell *frHeaderCellDef>Application</th>
    <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
  </ng-container>

  <ng-container frColumnDef="owner">
    <th frHeaderCell *frHeaderCellDef>Owner</th>
    <td frCell *frCellDef="let deployment">{{ deployment.owner }}</td>
  </ng-container>

  <ng-container frColumnDef="region">
    <th frHeaderCell *frHeaderCellDef>Region</th>
    <td frCell *frCellDef="let deployment">{{ deployment.region }}</td>
  </ng-container>

  <tr frHeaderRow *frHeaderRowDef="dynamicColumns()"></tr>
  <tr frRow *frRowDef="let row; columns: dynamicColumns()"></tr>
</table>`;

const emptyHtml = `<div frTableContainer>
  <table frTable variant="outline" [dataSource]="[]">
    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app']"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app']"></tr>

    <ng-template frNoDataRow>
      <tr>
        <td frCell colspan="2">No deployments match the current filters.</td>
      </tr>
    </ng-template>
  </table>
</div>`;

const stickyColumnsHtml = `<div frTableContainer>
  <table frTable variant="outline" fixedLayout [dataSource]="deployments" style="min-inline-size: 56rem;">
    <ng-container frColumnDef="id" [sticky]="true">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="owner">
      <th frHeaderCell *frHeaderCellDef>Owner</th>
      <td frCell *frCellDef="let deployment">{{ deployment.owner }}</td>
    </ng-container>

    <ng-container frColumnDef="region">
      <th frHeaderCell *frHeaderCellDef>Region</th>
      <td frCell *frCellDef="let deployment">{{ deployment.region }}</td>
    </ng-container>

    <ng-container frColumnDef="status">
      <th frHeaderCell *frHeaderCellDef>Status</th>
      <td frCell *frCellDef="let deployment">
        <span frBadge [variant]="badgeVariant(deployment.status)">{{ deployment.status }}</span>
      </td>
    </ng-container>

    <ng-container frColumnDef="cost" [stickyEnd]="true">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Cost</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app', 'owner', 'region', 'status', 'cost']"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app', 'owner', 'region', 'status', 'cost']"></tr>
  </table>
</div>`;

const stickyHeaderHtml = `<div frTableContainer style="max-block-size: 18rem;">
  <table frTable variant="outline" fixedLayout [dataSource]="deployments">
    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>Deploy</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="owner">
      <th frHeaderCell *frHeaderCellDef>Owner</th>
      <td frCell *frCellDef="let deployment">{{ deployment.owner }}</td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Cost</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app', 'owner', 'cost']; sticky: true"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app', 'owner', 'cost']"></tr>
  </table>
</div>`;

const virtualTs = `${importsCode}
import { FrVirtualScrollModule } from '@frame-ui-ng/components/virtual-scroll';

largeDeployments = Array.from({ length: 240 }, (_, index) => ({
  id: \`DEP-\${3000 + index}\`,
  app: ['Atlas Studio', 'Signal Desk', 'Beacon API'][index % 3],
  owner: ['Mira', 'Rhea', 'Nora'][index % 3],
  region: ['EU Central', 'US East', 'AP South'][index % 3],
  cost: 720 + (index % 12) * 35,
}));

trackDeployment = (_index: number, deployment: { id: string }) => deployment.id;`;

const virtualHtml = `<div frTableVirtual style="--frame-table-virtual-columns: 8rem 14rem 8rem 9rem 7rem;">
  <div frTableVirtualHeader>
    <div frTableVirtualCell>Deploy</div>
    <div frTableVirtualCell>Application</div>
    <div frTableVirtualCell>Owner</div>
    <div frTableVirtualCell>Region</div>
    <div frTableVirtualCell frTableNumeric>Cost</div>
  </div>

  <div frVirtualViewport [height]="'18rem'" [itemSize]="48" [overscan]="6">
    <div frVirtualContent>
      <div
        frTableVirtualRow
        *frVirtualFor="let deployment of largeDeployments; trackBy: trackDeployment"
      >
        <div frTableVirtualCell>{{ deployment.id }}</div>
        <div frTableVirtualCell>{{ deployment.app }}</div>
        <div frTableVirtualCell>{{ deployment.owner }}</div>
        <div frTableVirtualCell>{{ deployment.region }}</div>
        <div frTableVirtualCell frTableNumeric>{{ deployment.cost | currency }}</div>
      </div>
    </div>
  </div>
</div>`;

const customCss = `.workspace-table {
  --frame-table-radius: var(--frame-radius-lg);
  --frame-table-header-bg: color-mix(in srgb, var(--frame-primary) 12%, var(--frame-surface));
  --frame-table-hover-bg: color-mix(in srgb, var(--frame-primary) 10%, transparent);
}`;

const rtlHtml = `<div dir="rtl">
  <table frTable variant="outline" [dataSource]="deployments">
    <ng-container frColumnDef="id">
      <th frHeaderCell *frHeaderCellDef>النشر</th>
      <td frCell *frCellDef="let deployment">{{ deployment.id }}</td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>التطبيق</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>التكلفة</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="['id', 'app', 'cost']"></tr>
    <tr frRow *frRowDef="let row; columns: ['id', 'app', 'cost']"></tr>
  </table>
</div>`;

const sortingTs = `import { computed, signal } from '@angular/core';
import { FrTableModule, FrTableSortState, frSortRows } from '@frame-ui-ng/components/table';

columns = ['app', 'region', 'cost'];
sort = signal<FrTableSortState | null>({ column: 'cost', direction: 'desc' });

// For data on a server, send sort() with the request instead.
sorted = computed(() => frSortRows(this.deployments, this.sort()));`;

const sortingHtml = `<div frTableContainer>
  <table frTable frTableSort [(sort)]="sort" [dataSource]="sorted()">
    <ng-container frColumnDef="app">
      <th frHeaderCell frSortHeader="app" *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="region">
      <th frHeaderCell frSortHeader="region" *frHeaderCellDef>Region</th>
      <td frCell *frCellDef="let deployment">{{ deployment.region }}</td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric frSortHeader="cost" *frHeaderCellDef>Monthly</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="columns"></tr>
    <tr frRow *frRowDef="let row; columns: columns"></tr>
  </table>
</div>`;

const selectionTs = `selectColumns = ['select', 'app', 'region'];

// The rows on screen. Selected rows on other pages stay selected.
ids = this.deployments.map((deployment) => deployment.id);
selected = signal<readonly string[]>(['DEP-2049']);`;

const selectionHtml = `<p class="table-status">{{ selected().length }} selected</p>
<div frTableContainer>
  <table frTable [frTableSelection]="ids" [(selected)]="selected" [dataSource]="deployments">
    <ng-container frColumnDef="select">
      <th frHeaderCell *frHeaderCellDef><input type="checkbox" frTableSelectAll /></th>
      <td frCell *frCellDef="let deployment">
        <input
          type="checkbox"
          [frTableSelectRow]="deployment.id"
          [aria-label]="'Select ' + deployment.app"
        />
      </td>
    </ng-container>

    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>Application</th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="region">
      <th frHeaderCell *frHeaderCellDef>Region</th>
      <td frCell *frCellDef="let deployment">{{ deployment.region }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="selectColumns"></tr>
    <tr frRow *frRowDef="let row; columns: selectColumns"></tr>
  </table>
</div>`;

const resizingTs = `// Width in pixels, null until the user changes it. Store it to keep it.
appWidth = signal<number | null>(null);`;

const resizingHtml = `<div frTableContainer>
  <table frTable [dataSource]="deployments">
    <ng-container frColumnDef="app">
      <th frHeaderCell *frHeaderCellDef>
        Application
        <span frColumnResize aria-label="Resize application" [(width)]="appWidth"></span>
      </th>
      <td frCell *frCellDef="let deployment">{{ deployment.app }}</td>
    </ng-container>

    <ng-container frColumnDef="region">
      <th frHeaderCell *frHeaderCellDef>
        Region
        <span frColumnResize aria-label="Resize region" [minWidth]="96"></span>
      </th>
      <td frCell *frCellDef="let deployment">{{ deployment.region }}</td>
    </ng-container>

    <ng-container frColumnDef="cost">
      <th frHeaderCell frTableNumeric *frHeaderCellDef>Monthly</th>
      <td frCell frTableNumeric *frCellDef="let deployment">{{ deployment.cost | currency }}</td>
    </ng-container>

    <tr frHeaderRow *frHeaderRowDef="columns"></tr>
    <tr frRow *frRowDef="let row; columns: columns"></tr>
  </table>
</div>`;

const tokens = `--frame-table-bg: var(--frame-surface);
--frame-table-color: var(--frame-foreground);
--frame-table-border: var(--frame-border);
--frame-table-radius: var(--frame-radius-lg);
--frame-table-header-bg: var(--frame-table-bg, var(--frame-surface));
--frame-table-hover-bg: color-mix(in srgb, var(--frame-accent) 72%, var(--frame-table-bg, var(--frame-surface)));
--frame-table-selected-bg: var(--frame-muted);
--frame-table-striped-bg: color-mix(in srgb, var(--frame-muted) 36%, var(--frame-table-bg, var(--frame-surface)));
--frame-table-cell-padding-y: var(--frame-density-gap-lg);
--frame-table-cell-padding-x: var(--frame-density-gap-xl);`;

export const TABLE_DOC: ComponentDoc = {
  slug: 'table',
  breadcrumb: 'Components / Table',

  hero: {
    id: 'table-hero',
    title: 'Preview',
    preview: {
      component: DocsTablePreviewComponent,
      inputs: {
        config: { mode: 'basic' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info table',
    },
    manual: {
      steps: [
        {
          title: 'Import the table primitives.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
        {
          title: 'Import virtual scrolling when rendering large table-like lists.',
          code: {
            language: 'ts',
            code: `import { FrVirtualScrollModule } from '@frame-ui-ng/components/virtual-scroll';`,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: basicTs,
    },
    {
      language: 'html',
      code: basicHtml,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsTablePreviewComponent,
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'container',
          label: 'Container',
          selector: '[data-token-target="table-container"]',
          tokens: [
            '--frame-table-radius',
          ],
        },
        {
          id: 'root',
          label: 'Table root',
          selector: '[data-token-target="table-root"]',
          tokens: [
            '--frame-table-bg',
            '--frame-table-color',
            '--frame-table-border',
          ],
        },
        {
          id: 'header',
          label: 'Header',
          selector: '[data-token-target="table-root"] .frame-table__header',
          tokens: [
            '--frame-table-header-bg',
          ],
        },
        {
          id: 'row',
          label: 'Body row',
          selector: '[data-token-target="table-row"]',
          tokens: [
            '--frame-table-hover-bg',
            '--frame-table-selected-bg',
            '--frame-table-striped-bg',
          ],
        },
        {
          id: 'cell',
          label: 'Data cell',
          selector: '[data-token-target="table-cell"]',
          tokens: [
            '--frame-table-cell-padding-y',
            '--frame-table-cell-padding-x',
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
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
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
      description: 'Use CDK column and row definitions for semantic tables with FrameUI styling.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'basic' },
        },
      },
      code: [
        {
          language: 'ts',
          code: basicTs,
        },
        {
          language: 'html',
          code: basicHtml,
        },
      ],
    },
    {
      id: 'sorting',
      title: 'Sorting',
      description: 'Click a header for ascending, descending, and the original order. Works with rows in the browser or on your server.',
      preview: {
        component: DocsTableFeaturesPreviewComponent,
        inputs: { mode: 'sorting' },
      },
      code: [
        { language: 'ts', code: sortingTs },
        { language: 'html', code: sortingHtml },
      ],
    },
    {
      id: 'selection',
      title: 'Row selection',
      description: 'Checkboxes for single rows and for all rows on screen. The selection is a plain list of your row keys.',
      preview: {
        component: DocsTableFeaturesPreviewComponent,
        inputs: { mode: 'selection' },
      },
      code: [
        { language: 'ts', code: selectionTs },
        { language: 'html', code: selectionHtml },
      ],
    },
    {
      id: 'resizing',
      title: 'Resizable columns',
      description: 'Drag the line at the end of a header, or focus it and use the arrow keys.',
      preview: {
        component: DocsTableFeaturesPreviewComponent,
        inputs: { mode: 'resizing' },
      },
      code: [
        { language: 'ts', code: resizingTs },
        { language: 'html', code: resizingHtml },
      ],
    },
    {
      id: 'footer',
      title: 'Footer',
      description: 'Add footer cell definitions when the table needs totals, summaries, or closing metadata.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'footer' },
        },
      },
      code: [
        {
          language: 'ts',
          code: basicTs,
        },
        {
          language: 'html',
          code: footerHtml,
        },
      ],
    },
    {
      id: 'actions',
      title: 'Actions',
      description: 'Place buttons or menus in a trailing action column while keeping the row structure accessible.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'actions' },
        },
      },
      code: [
        {
          language: 'ts',
          code: `import { FrButtonModule } from '@frame-ui-ng/components/button';
${basicTs}`,
        },
        {
          language: 'html',
          code: actionsHtml,
        },
      ],
    },
    {
      id: 'dynamic-columns',
      title: 'Dynamic Columns',
      description: 'Drive the row definition from a signal or computed value when columns can be toggled.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'dynamic' },
        },
      },
      code: [
        {
          language: 'ts',
          code: dynamicTs,
        },
        {
          language: 'html',
          code: dynamicHtml,
        },
      ],
    },
    {
      id: 'empty-state',
      title: 'Empty State',
      description: 'Use FrNoDataRow for empty results without special-casing the whole table template.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'empty' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: emptyHtml,
        },
      ],
    },
    {
      id: 'sticky',
      title: 'Sticky Columns',
      description: 'Use CDK sticky column inputs for wide tables that need pinned leading or trailing context.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'sticky' },
        },
      },
      code: [
        {
          language: 'ts',
          code: basicTs,
        },
        {
          language: 'html',
          code: stickyColumnsHtml,
        },
      ],
    },
    {
      id: 'sticky-header',
      title: 'Sticky Header',
      description: 'Use row-definition sticky microsyntax when the header should remain visible inside a scrollable table container.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'sticky-header' },
        },
      },
      code: [
        {
          language: 'ts',
          code: basicTs,
        },
        {
          language: 'html',
          code: stickyHeaderHtml,
        },
      ],
    },
    {
      id: 'virtual-scroll',
      title: 'Virtual Scroll',
      description: 'Compose table virtual primitives with FrVirtualScroll for large datasets with fixed row heights.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'virtual' },
        },
      },
      code: [
        {
          language: 'ts',
          code: virtualTs,
        },
        {
          language: 'html',
          code: virtualHtml,
        },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Logical spacing and numeric alignment helpers continue to work in right-to-left layouts.',
      preview: {
        component: DocsTablePreviewComponent,
        inputs: {
          config: { mode: 'rtl' },
        },
      },
      code: [
        {
          language: 'ts',
          code: basicTs,
        },
        {
          language: 'html',
          code: rtlHtml,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
