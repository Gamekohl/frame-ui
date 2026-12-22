import { CDK_MENU } from '@angular/cdk/menu';
import {
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { mirrorCustomProperties } from '@frame-ui-ng/components/utils';

import { FrSheetContent } from './sheet.content';
import { FrSheetRef, FrSheetService } from './sheet.service';

/** Trigger control for sheet. */
@Directive({
  selector: '[frSheetTrigger]',
  host: {
    class: 'frame-sheet__trigger',
    '[attr.aria-haspopup]': '"dialog"',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '(click)': 'open()',
  },
})
export class FrSheetTrigger {
  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sheet = inject(FrSheetService);
  // A menu item is destroyed as soon as it is chosen, and a dialog created in its view would go with it.
  private readonly viewContainerRef = inject(CDK_MENU, { optional: true })
    ? undefined
    : inject(ViewContainerRef);
  private sheetRef: FrSheetRef | null = null;

  readonly content = input<FrSheetContent | TemplateRef<unknown> | null>(null, {
    alias: 'frSheetTrigger',
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly opened = output<FrSheetRef>();
  readonly closed = output<unknown>();
  readonly isOpen = signal(false);

  open(): void {
    if (this.disabled() || this.isOpen()) {
      return;
    }

    const content = this.content();

    if (!content) {
      return;
    }

    const templateRef = content instanceof FrSheetContent ? content.templateRef : content;
    const config =
      content instanceof FrSheetContent
        ? content.buildConfig(this.viewContainerRef)
        : { viewContainerRef: this.viewContainerRef };

    this.sheetRef = this.sheet.open(templateRef, config);
    this.isOpen.set(true);
    this.opened.emit(this.sheetRef);
    queueMicrotask(() => this.syncCustomPropertiesToOverlay());

    this.sheetRef.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((result) => {
      this.isOpen.set(false);
      this.sheetRef = null;
      this.closed.emit(result);
    });
  }

  private syncCustomPropertiesToOverlay(): void {
    const pane = this.sheetRef?.overlayRef.overlayElement;

    if (pane) {
      mirrorCustomProperties(this.elementRef.nativeElement, pane, ['--frame-sheet-']);
    }
  }
}
