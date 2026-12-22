import { ConnectedOverlayPositionChange, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  DestroyRef,
  Directive,
  DoCheck,
  ElementRef,
  PLATFORM_ID,
  TemplateRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  numberAttribute,
} from '@angular/core';
import { clampNumber, mirrorCustomProperties, parseCssPixelValue } from '@frame-ui-ng/components/utils';

import { buildTooltipPositions } from './tooltip.position';
import { FR_TOOLTIP_TOKEN_NAMES } from './tooltip.tokens';
import { FrTooltipAlignment, FrTooltipSide } from './tooltip.types';

let nextInlineTooltipId = 0;

/** Tooltip trigger directive with delay and placement options. */
@Directive({
  selector: '[frTooltip]',
  host: {
    class: 'frame-tooltip__trigger',
    // Not `data-state`: toggles, accordions and menu triggers use that for themselves.
    '[attr.data-tooltip-state]': 'isOpen() ? "open" : "closed"',
  },
})
export class FrTooltipDirective implements AfterViewInit, DoCheck {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly overlay = inject(Overlay);
  private readonly platformId = inject(PLATFORM_ID);

  readonly content = input<string | TemplateRef<unknown> | null>(null, { alias: 'frTooltip' });
  readonly align = input<FrTooltipAlignment>('center', { alias: 'frTooltipAlign' });
  readonly alignOffset = input(0, { alias: 'frTooltipAlignOffset' });
  readonly arrow = input(false, { alias: 'frTooltipArrow', transform: booleanAttribute });
  readonly closeDelay = input(0, { alias: 'frTooltipCloseDelay' });
  readonly openDelay = input(0, { alias: 'frTooltipOpenDelay', transform: numberAttribute });
  readonly side = input<FrTooltipSide>('top', { alias: 'frTooltipSide' });
  readonly sideOffset = input(8, { alias: 'frTooltipSideOffset' });

  protected readonly isOpen = signal(false);
  protected readonly tooltipId = `frame-tooltip-inline-${nextInlineTooltipId++}`;

  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private disabledObserver: MutationObserver | null = null;
  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private overlayRef: OverlayRef | null = null;
  private panelRef: ComponentRef<FrTooltipInlinePanel> | null = null;
  private arrowFrameId = -1;
  private currentSide: FrTooltipSide = this.side();
  private pendingArrowSide: FrTooltipSide = this.side();
  private triggerElement = this.elementRef.nativeElement;
  private wrapped = false;
  private wrapper: HTMLElement | null = null;
  private teardownListeners: Array<() => void> = [];
  private lastPanelInputKey = '';

  constructor() {
    // Added to what the element or its field already refers to, and taken out again.
    effect((onCleanup) => {
      if (this.isOpen()) {
        const element = this.elementRef.nativeElement;
        const others = () =>
          (element.getAttribute('aria-describedby') ?? '')
            .split(/\s+/)
            .filter((id) => id && id !== this.tooltipId);

        element.setAttribute('aria-describedby', [...others(), this.tooltipId].join(' '));
        onCleanup(() => {
          const rest = others().join(' ');
          if (rest) {
            element.setAttribute('aria-describedby', rest);
          } else {
            element.removeAttribute('aria-describedby');
          }
        });
      }
    });
    this.destroyRef.onDestroy(() => this.destroy());
  }

  ngDoCheck(): void {
    const content = this.content();

    if (!content) {
      this.close();
      this.lastPanelInputKey = '';
      return;
    }

    const panelInputKey = [content, this.arrow(), this.side(), this.tooltipId].map(String).join('|');

    if (this.panelRef && panelInputKey !== this.lastPanelInputKey) {
      this.updatePanelInputs();
    }

    this.lastPanelInputKey = panelInputKey;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.ensureDisabledHostWrapper();
    this.bindTriggerEvents();
    this.observeDisabledState();
  }

  private bindTriggerEvents(): void {
    const target = this.triggerElement;

    this.teardownListeners.push(this.listen(target, 'mouseenter', () => this.openWithDelay()));
    this.teardownListeners.push(this.listen(target, 'mouseleave', () => this.closeWithDelay()));
    this.teardownListeners.push(this.listen(target, 'focusin', (event) => {
      // Focus returned by a closing modal or menu, or set by a click, should not pop up a hint.
      if ((event.target as Element).matches(':focus-visible')) {
        this.openWithDelay();
      }
    }));
    this.teardownListeners.push(this.listen(target, 'focusout', () => this.closeWithDelay()));
    this.teardownListeners.push(
      this.listen(target, 'keydown', (event) => {
        const keyboardEvent = event as KeyboardEvent;

        if (keyboardEvent.key === 'Escape') {
          keyboardEvent.preventDefault();
          this.close();
        }
      }),
    );
  }

  private ensureDisabledHostWrapper(): void {
    const element = this.elementRef.nativeElement;

    if (!('disabled' in element) || !element.hasAttribute('disabled') || this.wrapped) {
      return;
    }

    const parent = element.parentNode;

    if (!parent) {
      return;
    }

    const wrapper = this.document.createElement('span');
    // Disabled form controls do not emit pointer/focus events, so the wrapper becomes the trigger.
    wrapper.className = 'frame-tooltip__disabled-trigger';
    wrapper.tabIndex = 0;
    parent.insertBefore(wrapper, element);
    wrapper.appendChild(element);
    this.triggerElement = wrapper;
    this.wrapper = wrapper;
    this.wrapped = true;
  }

  private removeDisabledHostWrapper(): void {
    if (!this.wrapper) {
      return;
    }

    this.close();
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.triggerElement = this.elementRef.nativeElement;
    this.wrapper.replaceWith(this.triggerElement);
    this.wrapper = null;
    this.wrapped = false;
  }

  private observeDisabledState(): void {
    const element = this.elementRef.nativeElement;

    if (!('disabled' in element)) {
      return;
    }

    this.disabledObserver = new MutationObserver(() => {
      if (element.hasAttribute('disabled') === this.wrapped) {
        return;
      }

      this.teardownTriggerListeners();
      if (this.wrapped) {
        this.removeDisabledHostWrapper();
      } else {
        this.ensureDisabledHostWrapper();
      }
      this.bindTriggerEvents();
    });
    this.disabledObserver.observe(element, { attributes: true, attributeFilter: ['disabled'] });
  }

  private openWithDelay(): void {
    if (!this.content()) {
      return;
    }

    this.cancelClose();
    this.cancelOpen();

    const delay = Math.max(0, this.openDelay());

    if (delay === 0) {
      this.open();
      return;
    }

    this.openTimer = setTimeout(() => this.open(), delay);
  }

  private closeWithDelay(): void {
    this.cancelOpen();
    this.cancelClose();

    const delay = Math.max(0, this.closeDelay());

    if (delay === 0) {
      this.close();
      return;
    }

    this.closeTimer = setTimeout(() => this.close(), delay);
  }

  private open(): void {
    const content = this.content();

    if (!content) {
      return;
    }

    if (!this.overlayRef) {
      this.overlayRef = this.createOverlay();
    }

    if (!this.overlayRef.hasAttached()) {
      this.panelRef = this.overlayRef.attach(new ComponentPortal(FrTooltipInlinePanel));
      this.updatePanelInputs();
      this.syncCustomPropertiesToOverlay();
      this.scheduleArrowPosition();
    }

    this.isOpen.set(true);
  }

  private close(): void {
    this.cancelOpen();
    this.cancelClose();
    this.overlayRef?.detach();
    this.panelRef = null;
    this.isOpen.set(false);
  }

  private createOverlay(): OverlayRef {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.triggerElement)
      .withPositions(this.positions())
      .withPush(true)
      .withViewportMargin(8);

    positionStrategy.positionChanges.subscribe((event) => this.handlePositionChange(event));

    const overlayRef = this.overlay.create({
      panelClass: ['frame-tooltip-overlay', `frame-tooltip-overlay--${this.side()}`],
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    overlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      }
    });

    return overlayRef;
  }

  private positions() {
    return buildTooltipPositions({
      align: this.align(),
      alignOffset: this.alignOffset(),
      side: this.side(),
      sideOffset: this.sideOffset(),
    });
  }

  private handlePositionChange(event: ConnectedOverlayPositionChange): void {
    const pair = event.connectionPair;
    const side = pair.overlayY === 'top'
      ? 'bottom'
      : pair.overlayY === 'bottom'
        ? 'top'
        : pair.overlayX === 'start'
          ? 'right'
          : 'left';

    this.panelRef?.setInput('side', side);
    this.currentSide = side;
    this.overlayRef?.removePanelClass(['frame-tooltip-overlay--top', 'frame-tooltip-overlay--right', 'frame-tooltip-overlay--bottom', 'frame-tooltip-overlay--left']);
    this.overlayRef?.addPanelClass(`frame-tooltip-overlay--${side}`);
    this.scheduleArrowPosition(side);
  }

  private updatePanelInputs(): void {
    const panelRef = this.panelRef;

    if (!panelRef) {
      return;
    }

    panelRef.setInput('arrow', this.arrow());
    panelRef.setInput('content', this.content() ?? '');
    panelRef.setInput('id', this.tooltipId);
    panelRef.setInput('side', this.side());
    this.currentSide = this.side();
  }

  private syncCustomPropertiesToOverlay(): void {
    const pane = this.overlayRef?.overlayElement;

    if (pane) {
      mirrorCustomProperties(
        this.elementRef.nativeElement,
        pane,
        ['--frame-tooltip-'],
        FR_TOOLTIP_TOKEN_NAMES,
      );
    }
  }

  private scheduleArrowPosition(side = this.currentSide): void {
    this.pendingArrowSide = side;

    if (!this.arrow() || this.arrowFrameId !== -1) {
      return;
    }

    // Coalesce position changes until CDK has applied the latest overlay geometry.
    this.arrowFrameId = requestAnimationFrame(() => {
      this.arrowFrameId = -1;
      this.syncArrowPosition(this.pendingArrowSide);
    });
  }

  private syncArrowPosition(side: FrTooltipSide): void {
    const panel = this.overlayRef?.overlayElement.querySelector<HTMLElement>('.frame-tooltip__content');

    if (!panel) {
      return;
    }

    const panelRect = panel.getBoundingClientRect();
    const triggerRect = this.triggerElement.getBoundingClientRect();

    if (!panelRect.width || !panelRect.height || !triggerRect.width || !triggerRect.height) {
      return;
    }

    const arrowSize = parseCssPixelValue(
      getComputedStyle(panel).getPropertyValue('--frame-tooltip-arrow-size'),
      8,
    );
    const edgeInset = arrowSize / 2;

    if (side === 'top' || side === 'bottom') {
      const triggerCenter = triggerRect.left + triggerRect.width / 2 - panelRect.left;
      const arrowX = clampNumber(triggerCenter - arrowSize / 2, edgeInset, panelRect.width - arrowSize - edgeInset);
      panel.style.setProperty('--frame-tooltip-arrow-x', `${Math.round(arrowX * 100) / 100}px`);
      return;
    }

    const triggerCenter = triggerRect.top + triggerRect.height / 2 - panelRect.top;
    const arrowY = clampNumber(triggerCenter - arrowSize / 2, edgeInset, panelRect.height - arrowSize - edgeInset);
    panel.style.setProperty('--frame-tooltip-arrow-y', `${Math.round(arrowY * 100) / 100}px`);
  }

  private listen(target: HTMLElement, eventName: string, listener: EventListener): () => void {
    target.addEventListener(eventName, listener);
    return () => target.removeEventListener(eventName, listener);
  }

  private cancelOpen(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
  }

  private cancelClose(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  private destroy(): void {
    this.close();
    if (this.arrowFrameId !== -1) {
      cancelAnimationFrame(this.arrowFrameId);
      this.arrowFrameId = -1;
    }
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.disabledObserver?.disconnect();
    this.disabledObserver = null;

    this.teardownTriggerListeners();
    this.wrapper?.remove();
  }

  private teardownTriggerListeners(): void {
    for (const teardown of this.teardownListeners) {
      teardown();
    }

    this.teardownListeners = [];
  }
}

/** Shortcut slot for tooltip. */
@Directive({
  selector: '[frTooltipShortcut]',
  host: {
    class: 'frame-tooltip__shortcut',
  },
})
export class FrTooltipShortcut {}

/** Inline overlay panel that renders tooltip text or template content. */
@Component({
  selector: 'frame-tooltip-inline-panel',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
      <div
        class="frame-tooltip__content frame-corner-handles"
        role="tooltip"
      [id]="id()"
      [attr.data-side]="side()"
      [attr.data-arrow]="arrow() ? '' : null"
    >
      @if (templateContent(); as template) {
        <ng-container [ngTemplateOutlet]="template" />
      } @else {
        {{ textContent() }}
      }
    </div>
  `,
})
class FrTooltipInlinePanel {
  readonly arrow = input(false, { transform: booleanAttribute });
  readonly content = input<string | TemplateRef<unknown>>('');
  readonly id = input.required<string>();
  readonly side = input('top');

  protected readonly templateContent = computed(() => {
    const content = this.content();
    return content instanceof TemplateRef ? content : null;
  });
  protected readonly textContent = computed(() => {
    const content = this.content();
    return content instanceof TemplateRef ? '' : content;
  });
}

