import { Directive, computed, inject, input, model } from '@angular/core';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

/** Row selection for a table. Takes the keys of the rows on screen, for example their ids. */
@Directive({
  selector: '[frTableSelection]',
  exportAs: 'frTableSelection',
})
export class FrTableSelection<K = unknown> {
  readonly rowKeys = input.required<readonly K[]>({ alias: 'frTableSelection' });
  /** Selected keys. Rows that are filtered out or on another page stay selected. */
  readonly selected = model<readonly K[]>([]);

  private readonly selectedSet = computed(() => new Set(this.selected()));
  private readonly visibleCount = computed(
    () => this.rowKeys().filter((key) => this.isSelected(key)).length,
  );

  readonly allSelected = computed(
    () => this.rowKeys().length > 0 && this.visibleCount() === this.rowKeys().length,
  );
  readonly someSelected = computed(() => this.visibleCount() > 0 && !this.allSelected());

  isSelected(key: K): boolean {
    return this.selectedSet().has(key);
  }

  toggle(key: K): void {
    this.selected.update((keys) =>
      this.isSelected(key) ? keys.filter((item) => item !== key) : [...keys, key],
    );
  }

  /** Selects all rows on screen, or clears them when all are selected. */
  toggleAll(): void {
    const visible = new Set(this.rowKeys());
    const others = this.selected().filter((key) => !visible.has(key));

    this.selected.set(this.allSelected() ? others : [...others, ...visible]);
  }

  clear(): void {
    this.selected.set([]);
  }
}

/** Checkbox that selects all rows on screen. */
@Directive({
  selector: 'input[type=checkbox][frTableSelectAll]',
  host: {
    class: 'frame-checkbox',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-checked]': 'selection.someSelected() ? "mixed" : null',
    '[attr.data-indeterminate]': 'selection.someSelected() ? "" : null',
    '[indeterminate]': 'selection.someSelected()',
    '[checked]': 'selection.allSelected()',
    '[disabled]': 'selection.rowKeys().length === 0',
    '(change)': 'selection.toggleAll()',
  },
})
export class FrTableSelectAll {
  protected readonly selection = inject(FrTableSelection);

  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.selectAllRows, { alias: 'aria-label' });
}

/** Checkbox that selects the row with the given key. */
@Directive({
  selector: 'input[type=checkbox][frTableSelectRow]',
  host: {
    class: 'frame-checkbox frame-table__select-row',
    '[attr.aria-label]': 'ariaLabel()',
    '[checked]': 'selection.isSelected(key())',
    '(change)': 'selection.toggle(key())',
  },
})
export class FrTableSelectRow {
  protected readonly selection = inject(FrTableSelection);

  readonly key = input.required<unknown>({ alias: 'frTableSelectRow' });
  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.selectRow, { alias: 'aria-label' });
}
