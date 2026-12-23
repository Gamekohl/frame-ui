import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DocsTocItem } from './docs-toc.types';

@Component({
  selector: 'docs-toc',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: none;
    }

    @media (min-width: 1280px) {
      :host {
        display: block;
        position: sticky;
        inset-block-start: calc(var(--docs-header-height) + 2rem);
        align-self: start;
        max-block-size: calc(100dvh - var(--docs-header-height) - 4rem);
        overflow-y: auto;
        font-size: 0.9375rem;
        scrollbar-width: none;
      }
    }
  `,
  template: `
    <nav class="docs-nav docs-toc docs-marker" aria-label="On this page">
      <div>
        <h2>On this page</h2>
        @for (item of flattenedItems(); track item.id) {
          <a
            [routerLink]="[]"
            [fragment]="item.id"
            [class.is-active]="activeId() === item.id"
            [class.pl-8!]="item.level === 2"
            (click)="setActive(item.id)"
            >{{ item.title }}</a
          >
        }
      </div>
    </nav>
  `,
})
export class DocsTocComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly items = input.required<DocsTocItem[]>();

  readonly activeId = signal<string | null>(null);

  readonly flattenedItems = computed(() => {
    return this.items().flatMap((item) => [item, ...(item.children ?? [])]);
  });

  private observer: IntersectionObserver | null = null;

  /** A clicked link, or the section in the URL, stays active while the page scrolls to it, until the user moves on. */
  private pinned = false;

  constructor() {
    effect((onCleanup) => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const ids = this.flattenedItems().map((item) => item.id);

      if (!ids.length) {
        return;
      }

      const timeoutId = window.setTimeout(() => {
        this.observeHeadings(ids);
      });

      onCleanup(() => {
        window.clearTimeout(timeoutId);
        this.observer?.disconnect();
        this.observer = null;
      });
    });

    this.destroyRef.onDestroy(() => {
      this.observer?.disconnect();
    });

    if (isPlatformBrowser(this.platformId)) {
      const listeners = new AbortController();

      // Not `scrollend`: a section near the page end never reaches the top, so it would lose the marker.
      for (const type of ['wheel', 'pointerdown', 'keydown', 'popstate']) {
        window.addEventListener(type, () => (this.pinned = false), {
          capture: true,
          passive: true,
          signal: listeners.signal,
        });
      }

      this.destroyRef.onDestroy(() => listeners.abort());
    }
  }

  setActive(id: string): void {
    this.activeId.set(id);
    this.pinned = true;
  }

  private observeHeadings(ids: string[]): void {
    this.observer?.disconnect();

    const elements = ids
      .map((id) => this.document.getElementById(id))
      .filter((element): element is HTMLElement => !!element);

    if (!elements.length) {
      return;
    }

    const linked = elements.find(({ id }) => this.document.location.hash === `#${id}`);

    if (linked) {
      this.setActive(linked.id);
    } else {
      this.activeId.set(elements[0].id);
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        if (this.pinned) {
          return;
        }

        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        const firstVisibleEntry = visibleEntries[0];

        if (firstVisibleEntry?.target.id) {
          this.activeId.set(firstVisibleEntry.target.id);
        }
      },
      {
        root: null,
        rootMargin: '-96px 0px -65% 0px',
        threshold: [0, 1],
      },
    );

    for (const element of elements) {
      this.observer.observe(element);
    }
  }
}
