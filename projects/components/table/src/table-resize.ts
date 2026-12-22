import {
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';
import { clampNumber } from '@frame-ui-ng/components/utils';

const KEYBOARD_STEP = 16;

/** Drag handle at the end of a header cell that changes the column width. */
@Directive({
  selector: '[frColumnResize]',
  exportAs: 'frColumnResize',
  host: {
    class: 'frame-table__resize',
    role: 'separator',
    tabindex: '0',
    'aria-orientation': 'vertical',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-valuemin]': 'minWidth()',
    '[attr.aria-valuemax]': 'maxWidth()',
    '[attr.aria-valuenow]': 'width() ?? measured()',
    '(pointerdown)': 'startResize($event)',
    '(keydown)': 'resizeFromKeyboard($event)',
  },
})
export class FrColumnResize {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly measured = signal(0);
  private endResize: (() => void) | null = null;
  private table: HTMLTableElement | null = null;

  /** Column width in pixels. Null until it is changed or set. */
  readonly width = model<number | null>(null);
  readonly minWidth = input(64, { transform: numberAttribute });
  readonly maxWidth = input(960, { transform: numberAttribute });
  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.resizeColumn, { alias: 'aria-label' });

  constructor() {
    afterRenderEffect(() => {
      const width = this.width();

      if (width === null) {
        this.measured.set(Math.round(this.cell()?.getBoundingClientRect().width ?? 0));
      } else {
        this.applyWidth(width);
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.endResize?.();
      this.releaseWidths();
    });
  }

  protected startResize(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    const view = this.element.ownerDocument.defaultView!;
    const startWidth = this.currentWidth();
    const direction = getComputedStyle(this.element).direction === 'rtl' ? -1 : 1;
    const move = (next: PointerEvent) =>
      this.setWidth(startWidth + (next.clientX - event.clientX) * direction);
    const end = () => {
      this.endResize = null;
      this.element.removeAttribute('data-dragging');
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', end);
      view.removeEventListener('pointercancel', end);
    };

    this.endResize?.();
    this.endResize = end;
    this.element.setPointerCapture?.(event.pointerId);
    this.element.setAttribute('data-dragging', '');
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
  }

  protected resizeFromKeyboard(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }

    event.preventDefault();
    const grows =
      (event.key === 'ArrowRight') === (getComputedStyle(this.element).direction !== 'rtl');
    this.setWidth(this.currentWidth() + (grows ? KEYBOARD_STEP : -KEYBOARD_STEP));
  }

  private setWidth(width: number): void {
    this.width.set(Math.round(clampNumber(width, this.minWidth(), this.maxWidth())));
  }

  private currentWidth(): number {
    return this.cell()?.getBoundingClientRect().width ?? 0;
  }

  private cell(): HTMLTableCellElement | null {
    return this.element.closest('th');
  }

  private applyWidth(width: number): void {
    const cell = this.cell();
    const table = cell?.closest('table');

    if (!cell || !table) {
      return;
    }

    this.table = table;

    this.fixWidths(table, cell);

    if (table.hasAttribute('data-fixed-columns')) {
      const others = Number.parseFloat(table.style.width) - Number.parseFloat(cell.style.width);
      table.style.width = `${others + width}px`;
      cell.style.width = `${width}px`;
    }
  }

  /** Browsers share out the space again on every change, unless all columns have a fixed width. */
  private fixWidths(table: HTMLTableElement, cell: HTMLTableCellElement): void {
    const row = cell.parentElement as HTMLTableRowElement;

    if (table.hasAttribute('data-fixed-columns')) {
      return;
    }

    const widths = Array.from(row.cells, (item) => item.getBoundingClientRect().width);
    const total = widths.reduce((sum, width) => sum + width, 0);

    // Nothing to measure while the table is hidden.
    if (total === 0) {
      return;
    }

    widths.forEach((width, index) => (row.cells[index].style.width = `${width}px`));
    table.style.width = `${total}px`;
    table.setAttribute('data-fixed-columns', '');
  }

  /** The table renders new header cells when its columns change, so the measured widths are outdated. */
  private releaseWidths(): void {
    this.table?.style.removeProperty('width');
    this.table?.removeAttribute('data-fixed-columns');
  }
}
