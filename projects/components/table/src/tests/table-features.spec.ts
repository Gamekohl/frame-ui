import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FrTableModule, FrTableSortState, frSortRows } from '../../public-api';

const ROWS = [
  { id: 1, name: 'Item 10', amount: 5 },
  { id: 2, name: 'item 9', amount: null },
  { id: 3, name: 'Äpfel', amount: 20 },
];

@Component({
  imports: [FrTableModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table
      frTable
      frTableSort
      [(sort)]="sort"
      [frTableSelection]="keys()"
      [(selected)]="selected"
      [dataSource]="rows()"
    >
      <ng-container frColumnDef="select">
        <th frHeaderCell *frHeaderCellDef><input type="checkbox" frTableSelectAll /></th>
        <td frCell *frCellDef="let row">
          <input type="checkbox" [frTableSelectRow]="row.id" [aria-label]="'Select ' + row.name" />
        </td>
      </ng-container>
      <ng-container frColumnDef="name">
        <th frHeaderCell frSortHeader="name" *frHeaderCellDef>
          Name <span frColumnResize [(width)]="width"></span>
        </th>
        <td frCell *frCellDef="let row">{{ row.name }}</td>
      </ng-container>
      <tr frHeaderRow *frHeaderRowDef="columns"></tr>
      <tr frRow *frRowDef="let row; columns: columns"></tr>
    </table>
  `,
})
class TableHostComponent {
  readonly columns = ['select', 'name'];
  readonly visible = signal(ROWS);
  readonly sort = signal<FrTableSortState | null>(null);
  readonly selected = signal<readonly number[]>([99]);
  readonly width = signal<number | null>(null);
  readonly rows = computed(() => frSortRows(this.visible(), this.sort()));
  readonly keys = computed(() => this.visible().map((row) => row.id));
}

describe('Table sorting, selection, and column widths', () => {
  function create() {
    const fixture = TestBed.createComponent(TableHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const query = <T extends HTMLElement>(selector: string) => element.querySelector(selector) as T;

    return { fixture, host: fixture.componentInstance, element, query };
  }

  it('sorts ascending, descending, and back', () => {
    const { fixture, element, query } = create();
    const button = query('.frame-table__sort');
    const names = () =>
      [...element.querySelectorAll('td:nth-child(2)')].map((cell) => cell.textContent);
    const header = query('th[frSortHeader]');

    expect(header.getAttribute('aria-sort')).toBe('none');
    // The handle is a control of its own and must not sit inside the button.
    expect(button.querySelector('[frColumnResize]')).toBeNull();

    button.click();
    fixture.detectChanges();
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Äpfel', 'item 9', 'Item 10']);

    button.click();
    fixture.detectChanges();
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Item 10', 'item 9', 'Äpfel']);

    button.click();
    fixture.detectChanges();
    expect(header.getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Item 10', 'item 9', 'Äpfel']);
  });

  it('keeps empty values last and leaves the input alone', () => {
    const ids = (direction: 'asc' | 'desc') =>
      frSortRows(ROWS, { column: 'amount', direction }).map((row) => row.id);

    expect(ids('asc')).toEqual([1, 3, 2]);
    expect(ids('desc')).toEqual([3, 1, 2]);
    expect(ROWS.map((row) => row.id)).toEqual([1, 2, 3]);
  });

  it('selects rows and all rows on screen without losing others', () => {
    const { fixture, host, element, query } = create();
    const all = query<HTMLInputElement>('[frTableSelectAll]');
    const boxes = element.querySelectorAll<HTMLInputElement>('.frame-table__select-row');

    expect(all.getAttribute('aria-label')).toBe('Select all rows');
    expect(boxes[0].getAttribute('aria-label')).toBe('Select Item 10');

    boxes[0].click();
    fixture.detectChanges();
    expect(host.selected()).toEqual([99, 1]);
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);

    all.click();
    fixture.detectChanges();
    expect(host.selected()).toEqual([99, 1, 2, 3]);
    expect(all.indeterminate).toBe(false);
    expect([...boxes].every((box) => box.checked)).toBe(true);

    all.click();
    fixture.detectChanges();
    expect(host.selected()).toEqual([99]);

    host.visible.set([]);
    fixture.detectChanges();
    expect(all.disabled).toBe(true);
  });

  it('resizes a column by keyboard and pointer within its limits', () => {
    const measure = vi
      .spyOn(HTMLTableCellElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLTableCellElement) {
        return { width: Number.parseFloat(this.style.width) || 100 } as DOMRect;
      });
    const { fixture, host, query } = create();
    const handle = query('[frColumnResize]');
    // Only a real pointer can be captured, not the one of a simulated event.
    handle.setPointerCapture = () => undefined;
    const table = query<HTMLTableElement>('table');
    const drag = (type: string, clientX: number, target: EventTarget = window) =>
      target.dispatchEvent(new MouseEvent(type, { clientX, bubbles: true, cancelable: true }));

    expect(handle.getAttribute('aria-valuenow')).toBe('100');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(host.width()).toBe(116);
    expect(query('th:nth-child(2)').style.width).toBe('116px');
    expect(table.style.width).toBe('216px');

    drag('pointerdown', 200, handle);
    drag('pointermove', 180);
    fixture.detectChanges();
    expect(host.width()).toBe(96);
    drag('pointermove', 0);
    fixture.detectChanges();
    expect(host.width()).toBe(64);
    expect(table.style.width).toBe('164px');
    drag('pointerup', 0);
    drag('pointermove', 500);
    expect(host.width()).toBe(64);

    measure.mockRestore();
  });
});
