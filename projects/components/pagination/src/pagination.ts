import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  ChangeDetectionStrategy,
} from '@angular/core';
import { clampNumber } from '@frame-ui-ng/components/utils';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

export type FrPaginationPage = number | 'ellipsis';

/** Pagination navigation container. */
@Directive({
  selector: 'nav[frPagination], [frPagination]',
  exportAs: 'frPagination',
  host: {
    class: 'frame-pagination',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.data-page]': 'page()',
    '[attr.data-total-pages]': 'totalPages()',
  },
})
export class FrPagination {
  readonly ariaLabel = input('pagination', { alias: 'aria-label' });
  readonly boundaryCount = input(1);
  readonly page = model(1);
  readonly siblingCount = input(1);
  readonly totalPages = input(1);

  readonly canPrevious = computed(() => this.page() > 1);
  readonly canNext = computed(() => this.page() < this.normalizedTotalPages());
  readonly pages = computed(() => this.buildPages());

  goToPage(page: number): void {
    this.page.set(clampNumber(page, 1, this.normalizedTotalPages()));
  }

  goToPreviousPage(): void {
    this.goToPage(this.page() - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.page() + 1);
  }

  private normalizedTotalPages(): number {
    return Math.max(1, Math.floor(this.totalPages()));
  }

  private buildPages(): FrPaginationPage[] {
    const totalPages = this.normalizedTotalPages();
    const boundaryCount = Math.max(0, Math.floor(this.boundaryCount()));
    const siblingCount = Math.max(0, Math.floor(this.siblingCount()));
    const currentPage = clampNumber(this.page(), 1, totalPages);
    const pages = new Set<number>();

    for (let page = 1; page <= Math.min(boundaryCount, totalPages); page += 1) {
      pages.add(page);
    }

    for (let page = Math.max(1, totalPages - boundaryCount + 1); page <= totalPages; page += 1) {
      pages.add(page);
    }

    for (let page = currentPage - siblingCount; page <= currentPage + siblingCount; page += 1) {
      if (page >= 1 && page <= totalPages) {
        pages.add(page);
      }
    }

    const sortedPages = Array.from(pages).sort((a, b) => a - b);
    const visiblePages: FrPaginationPage[] = [];

    for (const page of sortedPages) {
      const previousPage = visiblePages.at(-1);

      if (typeof previousPage === 'number' && page - previousPage > 1) {
        visiblePages.push('ellipsis');
      }

      visiblePages.push(page);
    }

    return visiblePages;
  }
}

/** Content slot for pagination. */
@Directive({
  selector: 'ul[frPaginationContent], ol[frPaginationContent], [frPaginationContent]',
  host: {
    class: 'frame-pagination__content',
  },
})
export class FrPaginationContent {}

/** Item slot for pagination. */
@Directive({
  selector: 'li[frPaginationItem], [frPaginationItem]',
  host: {
    class: 'frame-pagination__item',
  },
})
export class FrPaginationItem {}

/** Page link with active and disabled states. */
@Directive({
  selector: 'a[frPaginationLink], button[frPaginationLink]',
  host: {
    class: 'frame-pagination__link',
    '[attr.aria-current]': 'isActive() ? "page" : null',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-active]': 'isActive() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.tabindex]': 'isDisabled() ? "-1" : null',
    '(click)': 'handleClick($event)',
  },
})
export class FrPaginationLink {
  private readonly pagination = inject(FrPagination, { optional: true });

  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly page = input<number | null>(null);

  protected readonly isActive = computed(() => {
    const page = this.page();

    return this.active() || (page !== null && this.pagination?.page() === page);
  });
  protected readonly isDisabled = computed(() => this.disabled());

  protected handleClick(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    const page = this.page();

    if (page === null || !this.pagination) {
      return;
    }

    event.preventDefault();
    this.pagination.goToPage(page);
  }
}

/** Icon slot for pagination. */
@Directive({
  selector: '[frPaginationIcon]',
  host: {
    class: 'frame-pagination__projected-icon',
    'aria-hidden': 'true',
  },
})
export class FrPaginationIcon {}

/** Previous-page pagination control. */
@Component({
  selector: 'a[frPaginationPrevious], button[frPaginationPrevious]',
  host: {
    class: 'frame-pagination__link frame-pagination__previous',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-icon-only]': 'iconOnly() ? "" : null',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.tabindex]': 'isDisabled() ? "-1" : null',
    '(click)': 'handleClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="frame-pagination__control-icon" aria-hidden="true">
      <ng-content select="[frPaginationIcon]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m15 18-6-6 6-6"></path>
        </svg>
      </ng-content>
    </span>
    @if (!iconOnly()) {
      <span class="frame-pagination__control-text">{{ text() }}</span>
    }
  `,
})
export class FrPaginationPrevious {
  private readonly pagination = inject(FrPagination, { optional: true });

  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.goToPreviousPage, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly text = input(inject(FRAME_UI_CONFIG).labels.previous);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.pagination?.canPrevious() === false,
  );

  protected handleClick(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    if (!this.pagination) {
      return;
    }

    event.preventDefault();
    this.pagination.goToPreviousPage();
  }
}

/** Next-page pagination control. */
@Component({
  selector: 'a[frPaginationNext], button[frPaginationNext]',
  host: {
    class: 'frame-pagination__link frame-pagination__next',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-icon-only]': 'iconOnly() ? "" : null',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.tabindex]': 'isDisabled() ? "-1" : null',
    '(click)': 'handleClick($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!iconOnly()) {
      <span class="frame-pagination__control-text">{{ text() }}</span>
    }
    <span class="frame-pagination__control-icon" aria-hidden="true">
      <ng-content select="[frPaginationIcon]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m9 18 6-6-6-6"></path>
        </svg>
      </ng-content>
    </span>
  `,
})
export class FrPaginationNext {
  private readonly pagination = inject(FrPagination, { optional: true });

  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.goToNextPage, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly text = input(inject(FRAME_UI_CONFIG).labels.next);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.pagination?.canNext() === false,
  );

  protected handleClick(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }

    if (!this.pagination) {
      return;
    }

    event.preventDefault();
    this.pagination.goToNextPage();
  }
}

/** Ellipsis slot for pagination. */
@Component({
  selector: '[frPaginationEllipsis], frame-pagination-ellipsis',
  host: {
    class: 'frame-pagination__ellipsis',
    role: 'presentation',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span aria-hidden="true">...</span>
    <span class="frame-pagination__sr-only">{{ label() }}</span>
  `,
})
export class FrPaginationEllipsis {
  readonly label = input(inject(FRAME_UI_CONFIG).labels.morePages);
}
