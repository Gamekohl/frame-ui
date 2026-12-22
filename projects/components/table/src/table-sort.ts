import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
} from '@angular/core';

export type FrTableSortState = {
  readonly column: string;
  readonly direction: 'asc' | 'desc';
};

/** Holds which column a table is sorted by. The rows stay yours: sort them with `frSortRows` or on the server. */
@Directive({
  selector: '[frTableSort]',
  exportAs: 'frTableSort',
})
export class FrTableSort {
  readonly sort = model<FrTableSortState | null>(null);

  /** Ascending, descending, then back to the original order. */
  toggle(column: string): void {
    const sort = this.sort();

    if (sort?.column !== column) {
      this.sort.set({ column, direction: 'asc' });
    } else {
      this.sort.set(sort.direction === 'asc' ? { column, direction: 'desc' } : null);
    }
  }
}

/** Header cell that sorts its column. Belongs inside a table with `frTableSort`. */
@Component({
  selector: 'th[frSortHeader]',
  host: {
    class: 'frame-table__sort-head',
    '[attr.aria-sort]': 'ariaSort()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button class="frame-table__sort" type="button" (click)="table.toggle(column())">
      <ng-content />
      <svg
        class="frame-table__sort-icon"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 5v14"></path>
        <path d="m6 11 6-6 6 6"></path>
      </svg>
    </button>
    <ng-content select="[frColumnResize]" />
  `,
})
export class FrSortHeader {
  protected readonly table = inject(FrTableSort);

  readonly column = input.required<string>({ alias: 'frSortHeader' });

  protected readonly ariaSort = computed(() => {
    const sort = this.table.sort();

    return sort?.column !== this.column()
      ? 'none'
      : sort.direction === 'asc'
        ? 'ascending'
        : 'descending';
  });
}

/** Sorted copy of the rows. Empty values come last in both directions. */
export function frSortRows<T>(
  rows: readonly T[],
  sort: FrTableSortState | null,
  value: (row: T, column: string) => unknown = (row, column) =>
    (row as Record<string, unknown>)[column],
): T[] {
  if (!sort) {
    return [...rows];
  }

  const direction = sort.direction === 'asc' ? 1 : -1;
  const isEmpty = (item: unknown) => item === null || item === undefined || item === '';

  return rows
    .map((row) => ({ row, key: value(row, sort.column) }))
    .sort((a, b) =>
      isEmpty(a.key) || isEmpty(b.key)
        ? Number(isEmpty(a.key)) - Number(isEmpty(b.key))
        : direction * compare(a.key, b.key),
    )
    .map(({ row }) => row);
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'string' || typeof b === 'string') {
    return String(a).localeCompare(String(b), undefined, { numeric: true });
  }

  return Number(a) - Number(b);
}
