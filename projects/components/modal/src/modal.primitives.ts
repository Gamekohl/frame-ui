import { CdkDialogContainer, DialogRef } from '@angular/cdk/dialog';
import {
  Component,
  Directive,
  booleanAttribute,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';

import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

import { FR_MODAL_PANEL_LAYOUT } from './modal.tokens';

let nextTitleId = 0;

/** Close control for modal. */
@Directive({
  selector: '[frModalClose]',
  host: {
    class: 'frame-modal__close-control',
    '(click)': 'close()',
  },
})
export class FrModalClose {
  private readonly dialogRef = inject<DialogRef<unknown, unknown>>(DialogRef, { optional: true });
  readonly result = input<unknown>(undefined, { alias: 'frModalClose' });

  close(): void {
    this.dialogRef?.close(this.result());
  }
}

/** Panel slot for modal. */
@Component({
  selector: '[frModalPanel], frame-modal-panel',
  host: {
    class: 'frame-modal__panel frame-corner-handles',
    '[attr.data-scrollable]': 'scrollable() ? "" : null',
    '[attr.data-sticky-footer]': 'stickyFooter() ? "" : null',
    '[attr.data-size]': 'size()',
    '[style.height]': 'panelLayout?.height ?? null',
    '[style.max-height]': 'panelLayout?.maxHeight ?? null',
    '[style.max-width]': 'panelLayout?.maxWidth ?? null',
    '[style.min-height]': 'panelLayout?.minHeight ?? null',
    '[style.min-width]': 'panelLayout?.minWidth ?? null',
    '[style.width]': 'panelLayout?.width ?? null',
  },
  template: `
    <ng-content />
    @if (showCloseButton()) {
      <button class="frame-modal__close" frModalClose type="button" [attr.aria-label]="closeLabel">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M18 6 6 18"></path>
          <path d="m6 6 12 12"></path>
        </svg>
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FrModalClose],
})
export class FrModalPanel {
  protected readonly panelLayout = inject(FR_MODAL_PANEL_LAYOUT, { optional: true });

  protected readonly closeLabel = inject(FRAME_UI_CONFIG).labels.closeDialog;

  readonly scrollable = input(false, { transform: booleanAttribute });
  readonly showCloseButton = input(true, { transform: booleanAttribute });
  readonly size = input<'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');
  readonly stickyFooter = input(false, { transform: booleanAttribute });
}

/** Header slot for modal. */
@Directive({
  selector: '[frModalHeader], frame-modal-header',
  host: {
    class: 'frame-modal__header',
  },
})
export class FrModalHeader {}

/** Body slot for modal. */
@Directive({
  selector: '[frModalBody], frame-modal-body',
  host: {
    class: 'frame-modal__body',
  },
})
export class FrModalBody {}

/** Footer slot for modal. */
@Directive({
  selector: '[frModalFooter], frame-modal-footer',
  host: {
    class: 'frame-modal__footer',
  },
})
export class FrModalFooter {}

/** Title slot for modal. */
@Directive({
  selector: '[frModalTitle], frame-modal-title',
  host: {
    class: 'frame-modal__title',
    '[id]': 'id()',
  },
})
export class FrModalTitle {
  readonly id = input(`frame-modal-title-${nextTitleId++}`);

  constructor() {
    const container = inject(DialogRef, { optional: true })?.containerInstance as
      | Partial<CdkDialogContainer>
      | undefined;

    // Gives the dialog its accessible name; deferred because the container is already being rendered.
    queueMicrotask(() => container?._addAriaLabelledBy?.(this.id()));
  }
}

/** Description slot for modal. */
@Directive({
  selector: '[frModalDescription], frame-modal-description',
  host: {
    class: 'frame-modal__description',
  },
})
export class FrModalDescription {}
