import { DOCUMENT, isPlatformBrowser, NgComponentOutlet } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  PLATFORM_ID,
  resource,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FrBadge } from '@frame-ui-ng/components';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerSearch } from '@ng-icons/tabler-icons';
import { runViewTransition } from '../../../shared/view-transition';
import { COMPONENT_DOCS } from '../component-docs';
import { ComponentCatalogEntry } from '../shared/models/component-catalog-entry.model';
import { DocsExample } from '../shared/models/component-doc.model';
import { ComponentsCatalogService } from '../shared/services/components-catalog.service';

@Component({
  selector: 'app-all-components',
  imports: [FrBadge, NgComponentOutlet, NgIcon, RouterLink],
  templateUrl: './all-components.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './all-components.css',
  viewProviders: [provideIcons({ tablerSearch })],
})
export class AllComponents {
  private readonly app = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly components = toSignal(inject(ComponentsCatalogService).entries$, { initialValue: [] });

  protected readonly query = signal('');
  protected readonly categories = computed(() => {
    const query = this.query().trim().toLowerCase();
    const groups = new Map<string, ComponentCatalogEntry[]>();

    for (const item of this.components()) {
      if (item.name.toLowerCase().includes(query)) {
        groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
      }
    }

    return Array.from(groups, ([name, items]) => ({ name, items }));
  });

  private readonly pointed = signal('button');
  protected readonly shown = computed(() => {
    const items = this.categories().flatMap((category) => category.items);

    return items.find((item) => item.slug === this.pointed()) ?? items[0];
  });

  private readonly loadedPreview = resource({
    params: () => (this.isBrowser ? this.shown()?.slug : undefined),
    loader: async ({ params: slug, abortSignal }) => {
      // Skip what the pointer only passes over.
      await new Promise((resolve) => setTimeout(resolve, 90));
      abortSignal.throwIfAborted();

      return (await COMPONENT_DOCS[slug]()).hero?.preview;
    },
  });

  /** The preview from the top of the component page. It stays until the next one has loaded. */
  protected readonly preview = linkedSignal<DocsExample['preview'], DocsExample['preview']>({
    source: () => (this.loadedPreview.hasValue() ? this.loadedPreview.value() : undefined),
    computation: (preview, previous) => preview ?? previous?.value,
  });

  protected point(event: Event): void {
    const slug = (event.target as Element).closest<HTMLElement>('[data-slug]')?.dataset['slug'];

    if (slug) this.pointed.set(slug);
  }

  protected filter(value: string): void {
    runViewTransition(this.document, 'filter', () => {
      this.query.set(value);
      this.app.tick();
    });
  }
}
