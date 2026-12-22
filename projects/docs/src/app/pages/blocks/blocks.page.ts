import { httpResource } from '@angular/common/http';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FrTabsModule } from '@frame-ui-ng/components/tabs';
import { FrToggle } from '@frame-ui-ng/components/toggle';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { combineLatest } from 'rxjs';
import { tablerDeviceMobile } from '@ng-icons/tabler-icons';

import { DocsCodeBlockComponent } from '../docs/shared/components/docs-code-block/docs-code-block';
import { revealActive } from '../../shared/reveal-active';
import { BLOCK_CATEGORIES } from './blocks.models';

type ViewMode = 'code' | 'preview';

@Component({
  selector: 'docs-blocks-page',
  imports: [DocsCodeBlockComponent, FrTabsModule, FrToggle, NgIcon, RouterLink],
  templateUrl: './blocks.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerDeviceMobile })],
})
export class BlocksPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);

  protected readonly categories = BLOCK_CATEGORIES;
  private readonly selectedCategoryId = signal(BLOCK_CATEGORIES[0].id);
  protected readonly selectedBlock = signal(BLOCK_CATEGORIES[0].blocks[0]);
  protected readonly viewMode = signal<ViewMode>('preview');
  protected readonly phoneWidth = signal(false);

  /** The files the CLI installs, copied next to the page by the build (see `assets` in angular.json). */
  protected readonly code = httpResource.text(() =>
    this.viewMode() === 'code'
      ? `/content/blocks/${this.selectedCategoryId()}/${this.selectedBlock().id}.ts`
      : undefined,
  );
  /** Built once: a new object would reload the iframe. */
  protected readonly previewUrls: Record<string, SafeResourceUrl>;

  constructor() {
    const sanitizer = inject(DomSanitizer);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    this.previewUrls = Object.fromEntries(
      this.categories
        .flatMap((category) => category.blocks)
        .map(({ id }) => [id, sanitizer.bypassSecurityTrustResourceUrl(`/block-preview/${id}`)]),
    );

    combineLatest([this.route.paramMap, this.route.fragment])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([paramMap, fragment]) => {
        const categoryId = paramMap.get('category') ?? BLOCK_CATEGORIES[0].id;
        const category =
          this.categories.find((entry) => entry.id === categoryId) ?? this.categories[0];
        const block = category.blocks.find((entry) => entry.id === fragment) ?? category.blocks[0];

        this.selectedCategoryId.set(category.id);
        this.selectedBlock.set(block);
        this.viewMode.set('preview');
      });

    afterRenderEffect(() => {
      this.selectedBlock();
      revealActive(host.querySelector('.docs-tabs .is-active'));
    });
  }
}
