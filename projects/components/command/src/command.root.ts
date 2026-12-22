import {
  Directive,
  DoCheck,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FR_POPOVER_CONTROLLER } from '@frame-ui-ng/components/popover';
import { DialogRef } from '@angular/cdk/dialog';

import { FR_COMMAND } from './command.tokens';
import type { FrCommandItem } from './command.item';

export type FrCommandFilter = (
  query: string,
  label: string,
  keywords: readonly string[],
) => boolean;

const DEFAULT_FILTER: FrCommandFilter = (query, label, keywords) => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  return [label, ...keywords].some((value) => value.toLowerCase().includes(normalizedQuery));
};

/** Command menu root that coordinates filtering and selection. */
@Directive({
  selector: '[frCommand], frame-command',
  exportAs: 'frCommand',
  standalone: true,
  providers: [{ provide: FR_COMMAND, useExisting: FrCommand }],
  host: {
    class: 'frame-command frame-corner-handles',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-state]': 'visibleCount() > 0 ? "results" : "empty"',
    '(keydown)': 'handleKeydown($event)',
  },
})
export class FrCommand implements DoCheck {
  private readonly dialogRef = inject<DialogRef<unknown>>(DialogRef, { optional: true });
  private readonly popover = inject(FR_POPOVER_CONTROLLER, { optional: true });
  private readonly items = new Set<FrCommandItem>();
  private readonly itemsVersion = signal(0);
  private lastFilter: FrCommandFilter | null = null;
  private lastHighlightedIndex = 0;
  private lastItemsVersion = -1;
  private lastQuery = '';

  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly filter = input<FrCommandFilter>(DEFAULT_FILTER);
  readonly loop = input(true, { transform: booleanAttribute });
  readonly value = model<unknown>(null);

  readonly itemSelected = output<unknown>();
  readonly queryChange = output<string>();

  readonly query = signal('');
  readonly highlightedIndex = signal(0);
  readonly selectedValue = computed(() => this.value());

  ngDoCheck(): void {
    const filter = this.filter();
    const highlightedIndex = this.highlightedIndex();
    const itemsVersion = this.itemsVersion();
    const query = this.query();

    if (query !== this.lastQuery || itemsVersion !== this.lastItemsVersion || filter !== this.lastFilter) {
      this.normalizeHighlight();
    }

    if (highlightedIndex !== this.lastHighlightedIndex || itemsVersion !== this.lastItemsVersion) {
      this.scrollHighlightedItemIntoView();
    }

    this.lastFilter = filter;
    this.lastHighlightedIndex = this.highlightedIndex();
    this.lastItemsVersion = itemsVersion;
    this.lastQuery = query;
  }

  registerItem(item: FrCommandItem): void {
    this.items.add(item);
    this.bumpItems();
  }

  unregisterItem(item: FrCommandItem): void {
    this.items.delete(item);
    this.bumpItems();
  }

  refreshItems(): void {
    this.bumpItems();
  }

  /** Cached because every item reads it to resolve its highlight state. */
  readonly visibleItems = computed(() => {
    this.itemsVersion();
    return Array.from(this.items).filter((item) => item.isVisible() && !item.disabled());
  });

  visibleCount(): number {
    return this.visibleItems().length;
  }

  filteredItemVisible(label: string, keywords: readonly string[]): boolean {
    return this.filter()(this.query(), label, keywords);
  }

  isHighlighted(item: FrCommandItem): boolean {
    return this.visibleItems()[this.highlightedIndex()] === item;
  }

  isItemSelected(value: unknown): boolean {
    return Object.is(this.value(), value);
  }

  setQuery(query: string): void {
    this.query.set(query);
    this.queryChange.emit(query);
    this.highlightedIndex.set(0);
  }

  moveHighlight(delta: number): void {
    const count = this.visibleCount();

    if (count === 0) {
      this.highlightedIndex.set(0);
      return;
    }

    const next = this.highlightedIndex() + delta;

    if (this.loop()) {
      this.highlightedIndex.set((next + count) % count);
      return;
    }

    this.highlightedIndex.set(Math.max(0, Math.min(next, count - 1)));
  }

  highlightFirst(): void {
    this.highlightedIndex.set(0);
  }

  highlightLast(): void {
    this.highlightedIndex.set(Math.max(0, this.visibleCount() - 1));
  }

  selectHighlighted(): void {
    this.visibleItems()[this.highlightedIndex()]?.select();
  }

  selectItem(item: FrCommandItem): void {
    const value = item.value();

    this.value.set(value);
    this.itemSelected.emit(value);

    if (this.closeOnSelect()) {
      this.close(value);
    }
  }

  /** Closes the nearest popover or dialog around the menu. */
  close(value?: unknown): void {
    // A dialog that differs from the popover's own was opened from inside that popover.
    if (this.popover && this.popover.dialogRef === this.dialogRef) {
      this.popover.close();
      return;
    }

    this.dialogRef?.close(value);
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveHighlight(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveHighlight(-1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.highlightFirst();
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.highlightLast();
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      this.selectHighlighted();
      return;
    }
  }

  private normalizeHighlight(): void {
    const count = this.visibleCount();

    if (count === 0) {
      this.highlightedIndex.set(0);
      return;
    }

    if (this.highlightedIndex() >= count) {
      this.highlightedIndex.set(count - 1);
    }
  }

  private bumpItems(): void {
    this.itemsVersion.update((value) => value + 1);
  }

  private scrollHighlightedItemIntoView(): void {
    this.visibleItems()[this.highlightedIndex()]?.scrollIntoView();
  }
}

