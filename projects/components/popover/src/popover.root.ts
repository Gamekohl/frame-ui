import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { DialogRef } from '@angular/cdk/dialog';
import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectedOverlayPositionChange,
  ConnectedPosition,
} from '@angular/cdk/overlay';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { mirrorCustomProperties } from '@frame-ui-ng/components/utils';

import { FrPopoverContent } from './popover.content';
import { buildPopoverPositions } from './popover.position';
import { FR_POPOVER_CONTROLLER } from './popover.tokens';

const DEFAULT_POSITIONS: ConnectedPosition[] = buildPopoverPositions({
  align: 'center',
  alignOffset: 0,
  side: 'bottom',
  sideOffset: 8,
});

/** Root controller for popover. */
@Component({
  selector: 'frame-popover',
  exportAs: 'frPopover',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, NgTemplateOutlet],
  providers: [
    {
      provide: FR_POPOVER_CONTROLLER,
      useExisting: FrPopoverRoot,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'frame-popover',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
  },
  template: `
    <span cdkOverlayOrigin #origin="cdkOverlayOrigin" class="frame-popover__anchor">
      <ng-content />
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="isOpen()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayPanelClass]="overlayPanelClasses()"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayViewportMargin]="12"
      [cdkConnectedOverlayHasBackdrop]="true"
      [cdkConnectedOverlayBackdropClass]="'frame-popover__backdrop'"
      (backdropClick)="close()"
      (attach)="handleAttach()"
      (detach)="handleDetach()"
      (overlayKeydown)="handleOverlayKeydown($event)"
      (positionChange)="handlePositionChange($event)"
    >
      <ng-container
        [ngTemplateOutlet]="content()?.templateRef ?? null"
        [ngTemplateOutletInjector]="contentInjector"
      />
    </ng-template>
  `,
})
export class FrPopoverRoot {
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly overlay = viewChild(CdkConnectedOverlay);
  private focusTrap: FocusTrap | null = null;
  /** The dialog this popover sits in, if any. */
  readonly dialogRef = inject(DialogRef, { optional: true });
  protected readonly contentInjector = Injector.create({
    providers: [{ provide: FR_POPOVER_CONTROLLER, useValue: this }],
    parent: this.injector,
  });

  readonly defaultOpen = input(false, { transform: booleanAttribute });
  readonly debugVisible = input(false, { transform: booleanAttribute });
  /** Moves focus into the panel on open. Turn off when the trigger must keep it, e.g. a text input. */
  readonly autoFocus = input(true, { transform: booleanAttribute });
  readonly open = model(false);

  readonly content = signal<FrPopoverContent | null>(null);
  readonly overlaySide = signal('bottom');

  private triggerElement: HTMLElement | null = null;

  readonly isOpen = computed(() => this.open() || this.debugVisible());
  readonly positions = computed(() => this.content()?.getPositions() ?? DEFAULT_POSITIONS);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.focusTrap?.destroy());

    afterNextRender(() => {
      if (this.defaultOpen() || this.debugVisible()) {
        this.open.set(true);
      }
    });
  }

  registerTrigger(trigger: HTMLElement): void {
    this.triggerElement = trigger;
  }

  setContent(content: unknown | null): void {
    if (content instanceof FrPopoverContent) {
      content.setController(this);
      this.content.set(content);
      return;
    }

    this.content()?.setController(null);
    this.content.set(null);
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
      return;
    }

    this.openPopover();
  }

  openPopover(): void {
    if (!this.content()) {
      return;
    }

    this.open.set(true);
  }

  close(): void {
    if (this.debugVisible()) {
      return;
    }

    this.open.set(false);
  }

  protected handleAttach(): void {
    this.syncCustomPropertiesToOverlay();

    // Popovers that are open from the start must not pull the focus to themselves.
    if (!this.autoFocus() || this.defaultOpen() || this.debugVisible()) {
      return;
    }

    afterNextRender(
      () => {
        const pane = this.overlay()?.overlayRef?.overlayElement;

        if (pane && this.isOpen()) {
          this.focusTrap = this.focusTrapFactory.create(pane);

          if (!this.focusTrap.focusInitialElement()) {
            pane.querySelector<HTMLElement>('.frame-popover__content')?.focus();
          }
        }
      },
      { injector: this.injector },
    );
  }

  protected handleDetach(): void {
    this.focusTrap?.destroy();
    this.focusTrap = null;
    this.close();

    // Focus was inside the removed panel.
    if (this.document.activeElement === this.document.body) {
      this.triggerElement?.focus();
    }
  }

  handleOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }

  handlePositionChange(event: ConnectedOverlayPositionChange): void {
    const pair = event.connectionPair;

    if (pair.overlayY === 'top') {
      this.overlaySide.set('bottom');
      return;
    }

    if (pair.overlayY === 'bottom') {
      this.overlaySide.set('top');
      return;
    }

    this.overlaySide.set(pair.overlayX === 'start' ? 'right' : 'left');
  }

  overlayPanelClasses(): string[] {
    return ['frame-popover-overlay', `frame-popover-overlay--${this.overlaySide()}`];
  }

  private syncCustomPropertiesToOverlay(): void {
    const pane = this.overlay()?.overlayRef?.overlayElement;

    if (this.triggerElement && pane) {
      mirrorCustomProperties(this.triggerElement, pane, ['--frame-popover-']);
    }
  }
}
