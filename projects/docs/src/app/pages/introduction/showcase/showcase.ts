import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrChartModule } from '@frame-ui-ng/charts';
import { FrBadgeModule, FrBadgeVariant } from '@frame-ui-ng/components/badge';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrProgressModule } from '@frame-ui-ng/components/progress';
import { FrSidebarModule } from '@frame-ui-ng/components/sidebar';
import { FrSwitchModule } from '@frame-ui-ng/components/switch';
import { FrTableModule } from '@frame-ui-ng/components/table';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  tablerBell,
  tablerFolder,
  tablerHome,
  tablerPlus,
  tablerUsers,
} from '@ng-icons/tabler-icons';

import { DocsCodeBlockComponent } from '../../docs/shared/components/docs-code-block/docs-code-block';

const PARTS = [
  {
    id: 'button',
    name: 'Button',
    path: '/docs/components/button',
    code: `<button frButton type="button">
  <ng-icon frButtonIcon name="tablerPlus" />
  <span frButtonLabel>New release</span>
</button>`,
  },
  {
    id: 'table',
    name: 'Table',
    path: '/docs/components/table',
    code: `<table frTable [dataSource]="deployments">
  <ng-container frColumnDef="app">
    <th frHeaderCell *frHeaderCellDef>
      Application
    </th>
    <td frCell *frCellDef="let row">
      {{ row.app }}
    </td>
  </ng-container>
  …
</table>`,
  },
  {
    id: 'badge',
    name: 'Badge',
    path: '/docs/components/badge',
    code: `<span frBadge variant="success">
  Ready
</span>`,
  },
  {
    id: 'chart',
    name: 'Chart',
    path: '/charts/bar',
    code: `<frame-chart
  type="bar"
  xKey="month"
  aria-label="Releases per month"
  [data]="releases"
  [series]="releaseSeries"
/>`,
  },
  {
    id: 'progress',
    name: 'Progress',
    path: '/docs/components/progress',
    code: `<div
  frProgress
  aria-label="Release checks"
  [value]="70"
>
  <div frProgressIndicator></div>
</div>`,
  },
  {
    id: 'switch',
    name: 'Switch',
    path: '/docs/components/switch',
    code: `<label frSwitchField>
  <input frSwitch type="checkbox" checked />
  <span frSwitchContent>
    <span frSwitchLabel>
      Release notifications
    </span>
    <span frSwitchDescription>
      Tell the team when a rollout completes.
    </span>
  </span>
</label>`,
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    path: '/docs/components/sidebar',
    code: `<ul frSidebarMenu>
  @for (item of navigation; track item.label) {
    <li frSidebarMenuItem>
      <button
        frSidebarMenuButton
        [active]="item.active"
      >
        <ng-icon [name]="item.icon" />
        <span>{{ item.label }}</span>
      </button>
    </li>
  }
</ul>`,
  },
] as const;

type PartId = (typeof PARTS)[number]['id'];

@Component({
  selector: 'app-showcase',
  imports: [
    CurrencyPipe,
    DocsCodeBlockComponent,
    FrBadgeModule,
    FrButtonModule,
    FrChartModule,
    FrProgressModule,
    FrSidebarModule,
    FrSwitchModule,
    FrTableModule,
    NgIcon,
    RouterLink,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerBell, tablerFolder, tablerHome, tablerPlus, tablerUsers })],
})
export class ShowcaseComponent {
  protected readonly parts = PARTS;
  protected readonly selected = signal<(typeof PARTS)[number]>(PARTS[1]);

  protected readonly navigation = [
    { label: 'Dashboard', icon: 'tablerHome', active: true, badge: null },
    { label: 'Projects', icon: 'tablerFolder', active: false, badge: '12' },
    { label: 'Members', icon: 'tablerUsers', active: false, badge: null },
    { label: 'Alerts', icon: 'tablerBell', active: false, badge: '3' },
  ];

  protected readonly deployments: {
    app: string;
    status: string;
    variant: FrBadgeVariant;
    region: string;
    cost: number;
  }[] = [
    { app: 'Atlas Studio', status: 'Ready', variant: 'success', region: 'EU Central', cost: 1280 },
    {
      app: 'Northwind Portal',
      status: 'Queued',
      variant: 'secondary',
      region: 'US East',
      cost: 860,
    },
    { app: 'Signal Desk', status: 'Ready', variant: 'success', region: 'AP South', cost: 1440 },
    { app: 'Beacon API', status: 'Failed', variant: 'destructive', region: 'EU West', cost: 520 },
  ];

  protected readonly columns = ['app', 'status', 'region', 'cost'];

  protected readonly releases = [
    { month: 'Jan', count: 42 },
    { month: 'Feb', count: 58 },
    { month: 'Mar', count: 49 },
    { month: 'Apr', count: 71 },
    { month: 'May', count: 64 },
    { month: 'Jun', count: 88 },
  ];
  protected readonly releaseSeries = [{ key: 'count', label: 'Releases' }];

  /** Stops at the innermost part, so a badge inside the table wins over the table. */
  protected point(id: PartId, event: Event): void {
    event.stopPropagation();
    this.selected.set(PARTS.find((part) => part.id === id)!);
  }
}
