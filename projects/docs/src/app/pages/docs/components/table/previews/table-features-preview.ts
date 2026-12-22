import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FrTableModule, FrTableSortState, frSortRows } from '@frame-ui-ng/components/table';

@Component({
  selector: 'docs-table-features-preview',
  host: {
    class: 'block w-full',
  },
  imports: [CurrencyPipe, FrTableModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (mode()) {
      @case ('sorting') {
        <div frTableContainer>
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
              <td frCell frTableNumeric *frCellDef="let deployment">
                {{ deployment.cost | currency }}
              </td>
            </ng-container>

            <tr frHeaderRow *frHeaderRowDef="columns"></tr>
            <tr frRow *frRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      }

      @case ('selection') {
        <p class="table-status">{{ selected().length }} selected</p>
        <div frTableContainer>
          <table
            frTable
            [frTableSelection]="ids"
            [(selected)]="selected"
            [dataSource]="deployments"
          >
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
        </div>
      }

      @case ('resizing') {
        <div frTableContainer>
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
              <td frCell frTableNumeric *frCellDef="let deployment">
                {{ deployment.cost | currency }}
              </td>
            </ng-container>

            <tr frHeaderRow *frHeaderRowDef="columns"></tr>
            <tr frRow *frRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      }
    }
  `,
  styles: `
    .table-status {
      margin: 0 0 0.75rem;
      color: var(--frame-muted-foreground);
      font-size: 0.875rem;
    }
  `,
})
export class DocsTableFeaturesPreviewComponent {
  readonly mode = input.required<'sorting' | 'selection' | 'resizing'>();

  protected readonly columns = ['app', 'region', 'cost'];
  protected readonly selectColumns = ['select', 'app', 'region'];
  protected readonly deployments = [
    { id: 'DEP-2048', app: 'Atlas Studio', region: 'EU Central', cost: 1280 },
    { id: 'DEP-2049', app: 'Northwind Portal', region: 'US East', cost: 860 },
    { id: 'DEP-2050', app: 'Signal Desk', region: 'AP South', cost: 1440 },
    { id: 'DEP-2051', app: 'Beacon API', region: 'EU West', cost: 520 },
  ];
  protected readonly ids = this.deployments.map((deployment) => deployment.id);

  protected readonly sort = signal<FrTableSortState | null>({ column: 'cost', direction: 'desc' });
  protected readonly sorted = computed(() => frSortRows(this.deployments, this.sort()));
  protected readonly selected = signal<readonly string[]>(['DEP-2049']);
  protected readonly appWidth = signal<number | null>(null);
}
