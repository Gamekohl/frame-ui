import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  inject,
  input,
} from '@angular/core';
import { FrSpinner } from '@frame-ui-ng/components/spinner';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

import { FrToastService } from './toast.service';
import { FR_TOAST_POSITIONS, FrToastPosition, FrToastRecord } from './toast.types';

/** Viewport container for rendered toasts. */
@Component({
  selector: 'frame-toast-viewport',
  exportAs: 'frToastViewport',
  host: {
    class: 'frame-toast-viewport',
    '[attr.data-strategy]': 'strategy()',
    '[attr.popover]': 'strategy() === "fixed" ? "manual" : null',
    '[attr.aria-live]': 'politeness()',
    '[attr.aria-label]': 'label()',
    '(mouseenter)': 'toast.pause()',
    '(focusin)': 'toast.pause()',
    '(mouseleave)': 'resumeWhenLeft()',
    '(focusout)': 'resumeWhenLeft()',
  },
  imports: [NgTemplateOutlet, FrSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (position of positions; track position) {
      @let positionToasts = groupedToasts().get(position) ?? [];

      @if (positionToasts.length > 0) {
        <section
          class="frame-toast__group"
          [attr.data-position]="position"
          [style.--frame-toast-count]="positionToasts.length"
        >
          @for (toast of positionToasts; track toast.id; let toastIndex = $index) {
              <article
                class="frame-toast"
                [attr.data-variant]="toast.variant"
              [attr.data-loading]="toast.loading"
              [attr.data-dismissible]="toast.dismissible"
              [attr.data-has-description]="toast.description ? 'true' : 'false'"
              [attr.data-has-action]="toast.action ? 'true' : 'false'"
              [attr.data-state]="toast.state"
              [style.--frame-toast-index]="toastIndex"
              data-token-target="toast-root"
            >
              @if (toast.loading) {
                <span
                  frSpinner
                  class="frame-toast__loader"
                  decorative
                  size="sm"
                  data-token-target="toast-loader"
                ></span>
              } @else {
                <span class="frame-toast__status" aria-hidden="true" data-token-target="toast-status"></span>
              }

              <div class="frame-toast__content" data-token-target="toast-content">
                <h2 class="frame-toast__title" data-token-target="toast-title">{{ toast.title }}</h2>

                @if (toast.description) {
                  <p class="frame-toast__description" data-token-target="toast-description">
                    {{ toast.description }}
                  </p>
                }
              </div>

              @if (toast.action) {
                <button
                  class="frame-toast__action"
                  type="button"
                  [attr.aria-label]="toast.action.altText ?? toast.action.label"
                  (click)="runAction(toast)"
                  data-token-target="toast-action"
                >
                  {{ toast.action.label }}
                </button>
              }

              @if (toast.dismissible) {
                <button
                  class="frame-toast__close"
                  type="button"
                  [attr.aria-label]="dismissLabel"
                  (click)="dismiss(toast.id)"
                  data-token-target="toast-close"
                >
                  @if (closeIcon(); as iconTemplate) {
                    <ng-container [ngTemplateOutlet]="iconTemplate" />
                  } @else {
                    <span aria-hidden="true">x</span>
                  }
                </button>
              }
            </article>
          }
        </section>
      }
    }
  `,
})
export class FrToastViewport {
  protected readonly toast = inject(FrToastService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly strategy = input<'fixed' | 'inline'>('fixed');
  readonly label = input(inject(FRAME_UI_CONFIG).labels.notifications);
  readonly politeness = input<'polite' | 'assertive' | 'off'>('polite');
  readonly closeIcon = input<TemplateRef<unknown> | null>(null);

  protected readonly dismissLabel = inject(FRAME_UI_CONFIG).labels.dismissNotification;
  protected readonly positions = FR_TOAST_POSITIONS;
  protected readonly groupedToasts = computed(() => {
    const groups = new Map<FrToastPosition, FrToastRecord[]>();

    for (const toast of this.toast.toasts()) {
      const toasts = groups.get(toast.position) ?? [];
      toasts.push(toast);
      groups.set(toast.position, toasts);
    }

    return groups;
  });

  constructor() {
    const host = this.host;

    // Modals live in the browser's top layer, which no z-index can beat, so toasts join it on top.
    afterRenderEffect(() => {
      const count = this.toast.toasts().length;

      // Removing the toast under the pointer or focus fires no leave event.
      this.resumeWhenLeft();

      if (this.strategy() !== 'fixed' || typeof host.showPopover !== 'function') {
        return;
      }

      const isOpen = host.matches(':popover-open');

      if (isOpen && (count === 0 || document.querySelector('.cdk-overlay-popover:popover-open'))) {
        host.hidePopover();
      }

      if (count > 0 && !host.matches(':popover-open')) {
        host.showPopover();
      }
    });
  }

  protected resumeWhenLeft(): void {
    if (!this.host.matches(':hover') && !this.host.contains(this.host.ownerDocument.activeElement)) {
      this.toast.resume();
    }
  }

  protected dismiss(id: string): void {
    this.toast.dismiss(id);
  }

  protected runAction(toast: FrToastRecord): void {
    toast.action?.handler?.();
    this.toast.dismiss(toast.id);
  }
}

