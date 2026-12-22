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

import { FrModalContent } from './modal.content';
import { FrModalRef } from './modal.ref';
import { FrModalService } from './modal.service';

/** Trigger control for modal. */
@Directive({
  selector: '[frModalTrigger]',
  host: {
    class: 'frame-modal__trigger',
    '[attr.aria-haspopup]': '"dialog"',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '(click)': 'open()',
  },
})
export class FrModalTrigger {
  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly modal = inject(FrModalService);
  // A menu item is destroyed as soon as it is chosen, and a dialog created in its view would go with it.
  private readonly viewContainerRef = inject(CDK_MENU, { optional: true })
    ? undefined
    : inject(ViewContainerRef);
  private modalRef: FrModalRef | null = null;

  readonly content = input<FrModalContent | TemplateRef<unknown> | null>(null, {
    alias: 'frModalTrigger',
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly opened = output<FrModalRef>();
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

    const templateRef = content instanceof FrModalContent ? content.templateRef : content;
    const config =
      content instanceof FrModalContent
        ? content.buildConfig(this.viewContainerRef)
        : { viewContainerRef: this.viewContainerRef };

    this.modalRef = this.modal.open(templateRef, config);
    this.isOpen.set(true);
    this.opened.emit(this.modalRef);
    queueMicrotask(() => this.syncCustomPropertiesToOverlay());

    this.modalRef.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((result) => {
      this.isOpen.set(false);
      this.modalRef = null;
      this.closed.emit(result);
    });
  }

  private syncCustomPropertiesToOverlay(): void {
    const pane = this.modalRef?.overlayRef.overlayElement;

    if (pane) {
      mirrorCustomProperties(this.elementRef.nativeElement, pane, ['--frame-modal-']);
    }
  }
}
