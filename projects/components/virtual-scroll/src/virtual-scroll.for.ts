import {
  Directive,
  DoCheck,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  computed,
  inject,
  input,
} from '@angular/core';

import { FrVirtualViewport } from './virtual-scroll.viewport';

export interface FrVirtualForContext<T> {
  $implicit: T;
  count: number;
  even: boolean;
  first: boolean;
  index: number;
  last: boolean;
  odd: boolean;
}

export type FrVirtualTrackBy<T> = (index: number, item: T) => unknown;

/** Structural directive for rendering virtualized ranges. */
@Directive({
  selector: '[frVirtualFor][frVirtualForOf]',
})
export class FrVirtualFor<T> implements DoCheck {
  private readonly templateRef = inject<TemplateRef<FrVirtualForContext<T>>>(TemplateRef);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly viewport = inject(FrVirtualViewport);
  private readonly views: EmbeddedViewRef<FrVirtualForContext<T>>[] = [];

  readonly frVirtualForOf = input.required<readonly T[]>();
  /** Without it rows are recycled by position, which is faster but moves local row state along. */
  readonly frVirtualForTrackBy = input<FrVirtualTrackBy<T> | null>(null);
  private identities: readonly unknown[] = [];
  private lastRenderKey: readonly unknown[] = [];

  private readonly slice = computed(() => {
    const items = this.frVirtualForOf();
    const start = this.viewport.startIndex();
    const end = this.viewport.endIndex();

    return {
      items,
      start,
      visible: items.slice(start, end),
    };
  });

  ngDoCheck(): void {
    const items = this.frVirtualForOf();
    const renderKey = [
      items,
      items.length,
      this.viewport.startIndex(),
      this.viewport.endIndex(),
      this.frVirtualForTrackBy(),
    ];

    this.viewport.setTotalCount(items.length);

    if (renderKey.every((value, index) => value === this.lastRenderKey[index])) {
      return;
    }

    this.lastRenderKey = renderKey;
    this.render();
  }

  static ngTemplateContextGuard<T>(
    _directive: FrVirtualFor<T>,
    _context: unknown,
  ): _context is FrVirtualForContext<T> {
    return true;
  }

  private render(): void {
    const { items, start, visible } = this.slice();
    const trackBy = this.frVirtualForTrackBy();

    if (trackBy) {
      this.matchViews(visible.map((item, offset) => trackBy(start + offset, item)));
    }

    while (this.views.length > visible.length) {
      this.viewport.keepFocus(this.views.pop()!);
      this.viewContainerRef.remove(this.views.length);
    }

    for (let offset = 0; offset < visible.length; offset += 1) {
      const item = visible[offset]!;
      const index = start + offset;
      const view = this.views[offset] ?? this.createView(offset, item, index, items.length);
      const context = view.context;

      context.$implicit = item;
      context.count = items.length;
      context.index = index;
      context.first = index === 0;
      context.last = index === items.length - 1;
      context.even = index % 2 === 0;
      context.odd = !context.even;
      view.detectChanges();
    }
  }

  /** Keeps each row's view with its record, so focus and local state do not move to another row. */
  private matchViews(identities: readonly unknown[]): void {
    const previous = new Map(this.identities.map((identity, index) => [identity, this.views[index]]));
    const kept = new Set(identities);

    for (const [identity, view] of previous) {
      if (view && !kept.has(identity)) {
        this.viewport.keepFocus(view);
        this.viewContainerRef.remove(this.viewContainerRef.indexOf(view));
      }
    }

    const next = identities.map((identity, offset) => {
      const view = previous.get(identity);
      previous.delete(identity);

      if (!view) {
        return this.viewContainerRef.createEmbeddedView(this.templateRef, undefined, offset);
      }

      if (this.viewContainerRef.indexOf(view) !== offset) {
        this.viewContainerRef.move(view, offset);
      }

      return view;
    });

    this.views.splice(0, this.views.length, ...next);
    this.identities = identities;
  }

  private createView(
    offset: number,
    item: T,
    index: number,
    count: number,
  ): EmbeddedViewRef<FrVirtualForContext<T>> {
    const view = this.viewContainerRef.createEmbeddedView(
      this.templateRef,
      {
        $implicit: item,
        count,
        even: index % 2 === 0,
        first: index === 0,
        index,
        last: index === count - 1,
        odd: index % 2 !== 0,
      },
      offset,
    );

    this.views[offset] = view;
    return view;
  }
}

