import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { combineLatest } from 'rxjs';
import {
  tablerDeviceDesktop,
  tablerDeviceMobile,
  tablerLayoutDashboard,
  tablerLock,
} from '@ng-icons/tabler-icons';
import { FrCornerHandles } from '@frame-ui-ng/components';
import { FrTabsModule } from '@frame-ui-ng/components/tabs';

import { DocsCodeBlockComponent } from '../docs/shared/components/docs-code-block/docs-code-block';
import { BLOCK_CATEGORIES, type BlockDefinition } from './blocks.models';

type ViewMode = 'code' | 'preview';
type DeviceMode = 'desktop' | 'mobile';

@Component({
  selector: 'docs-blocks-page',
  imports: [
    DocsCodeBlockComponent,
    FrCornerHandles,
    FrTabsModule,
    NgIcon,
    RouterLink,
  ],
  templateUrl: './blocks.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({
      tablerDeviceDesktop,
      tablerDeviceMobile,
      tablerLayoutDashboard,
      tablerLock,
    }),
  ],
})
export class BlocksPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);

  protected readonly categories = BLOCK_CATEGORIES;
  protected readonly selectedCategoryId = signal(BLOCK_CATEGORIES[0].id);
  protected readonly selectedId = signal(BLOCK_CATEGORIES[0].blocks[0].id);
  protected readonly viewMode = signal<ViewMode>('preview');
  protected readonly deviceMode = signal<DeviceMode>('desktop');

  protected readonly selectedCategory = computed(() => {
    return this.categories.find((category) => category.id === this.selectedCategoryId()) ?? this.categories[0];
  });

  protected readonly selectedBlock = computed(() => {
    return this.selectedCategory().blocks.find((block) => block.id === this.selectedId()) ?? null;
  });

  /** The files the CLI installs, copied next to the page by the build (see `assets` in angular.json). */
  protected readonly code = httpResource.text(() =>
    this.viewMode() === 'code'
      ? `/content/blocks/${this.selectedCategoryId()}/${this.selectedId()}.ts`
      : undefined,
  );
  /** Built once: a new object would reload the iframe. */
  protected readonly previewUrls: Record<string, SafeResourceUrl>;

  constructor() {
    const sanitizer = inject(DomSanitizer);

    this.previewUrls = Object.fromEntries(
      this.categories
        .flatMap((category) => category.blocks)
        .map(({ id }) => [id, sanitizer.bypassSecurityTrustResourceUrl(`/block-preview/${id}`)]),
    );

    combineLatest([this.route.paramMap, this.route.fragment])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([paramMap, fragment]) => {
        const categoryId = paramMap.get('category') ?? BLOCK_CATEGORIES[0].id;
        const category = this.categories.find((entry) => entry.id === categoryId) ?? this.categories[0];
        const block = category.blocks.find((entry) => entry.id === fragment) ?? category.blocks[0];

        this.selectedCategoryId.set(category.id);
        this.viewMode.set('preview');

        if (block) {
          this.selectedId.set(block.id);
        }
      });
  }

  protected selectBlock(block: BlockDefinition): void {
    this.selectedId.set(block.id);
    this.viewMode.set('preview');
  }

  protected setViewMode(block: BlockDefinition, mode: string | null): void {
    if (mode !== 'preview' && mode !== 'code') {
      return;
    }

    this.selectedId.set(block.id);
    this.viewMode.set(mode);
  }

  protected setDeviceMode(block: BlockDefinition, mode: string | null): void {
    if (mode !== 'desktop' && mode !== 'mobile') {
      return;
    }

    this.selectedId.set(block.id);
    this.deviceMode.set(mode);
  }
}
