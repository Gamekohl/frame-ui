import {
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  Directive,
  ElementRef,
  Injector,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

const OPEN_DELAY = 100;
const CLOSE_DELAY = 200;

/** Site navigation with links and mega menu panels. Only one panel is open at a time. */
@Directive({
  selector: 'nav[frNavigationMenu]',
  exportAs: 'frNavigationMenu',
  host: {
    class: 'frame-navigation-menu',
    '(click)': 'handleClick($event)',
    '(focusout)': 'handleFocusOut($event)',
    '(pointerenter)': 'cancelPending()',
    '(pointerleave)': 'handlePointerLeave()',
  },
})
export class FrNavigationMenu implements OnDestroy {
  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly active = signal<{ trigger: FrNavigationMenuTrigger; panelId: string } | null>(
    null,
  );
  private overlayRef: OverlayRef | null = null;
  private openedByHover = false;
  private pending: ReturnType<typeof setTimeout> | undefined;

  /** Whether panels also open on mouse hover. Click and keyboard always work. */
  readonly openOnHover = input(true, { transform: booleanAttribute });

  close(): void {
    this.cancelPending();

    const trigger = this.active()?.trigger;

    if (!trigger) {
      return;
    }

    // Focus would fall back to the page start when the focused link disappears.
    if (this.overlayRef?.overlayElement.contains(document.activeElement)) {
      trigger.element.focus();
    }

    const overlayRef = this.overlayRef;

    this.active.set(null);
    this.overlayRef = null;
    overlayRef?.dispose();
  }

  ngOnDestroy(): void {
    this.cancelPending();
    this.overlayRef?.dispose();
  }

  /** @internal */
  panelId(trigger: FrNavigationMenuTrigger): string | null {
    const active = this.active();
    return active?.trigger === trigger ? active.panelId : null;
  }

  /** @internal */
  toggle(trigger: FrNavigationMenuTrigger): void {
    // The first click on a panel that hover opened keeps it open.
    if (this.panelId(trigger) && !this.openedByHover) {
      this.close();
    } else {
      this.open(trigger);
      this.openedByHover = false;
    }
  }

  /** @internal */
  hover(trigger: FrNavigationMenuTrigger, event: PointerEvent): void {
    if (this.openOnHover() && event.pointerType !== 'touch') {
      this.cancelPending();
      // The delay lets the pointer cross a neighboring trigger on its way into the panel.
      this.pending = setTimeout(() => {
        this.openedByHover ||= !this.active();
        this.open(trigger);
      }, OPEN_DELAY);
    }
  }

  /** @internal */
  cancelPending(): void {
    clearTimeout(this.pending);
  }

  private open(trigger: FrNavigationMenuTrigger): void {
    this.cancelPending();

    if (this.panelId(trigger)) {
      return;
    }

    this.close();

    const { bottom, top } = trigger.element.getBoundingClientRect();
    const below = innerHeight - bottom;
    const overlayRef = createOverlayRef(this.injector, {
      direction: getComputedStyle(trigger.element).direction === 'rtl' ? 'rtl' : 'ltr',
      disposeOnNavigation: true,
      // A taller panel scrolls instead of covering its trigger. It opens above only near the bottom.
      // 40 is the 8px gap plus the viewport margin on both sides, which CDK subtracts.
      maxHeight: Math.min(640, (below > 320 ? below : Math.max(below, top)) - 40),
      panelClass: ['frame-navigation-menu__panel', 'frame-corner-handles'],
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, trigger.element)
        // Next to its trigger in the DOM, so Tab moves from the trigger straight into the panel.
        .withPopoverLocation('inline')
        .withFlexibleDimensions(false)
        .withViewportMargin(16)
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -8 },
          { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -8 },
        ]),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
      usePopover: true,
    });

    overlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      }
    });
    overlayRef.outsidePointerEvents().subscribe((event) => {
      if (!this.element.contains(event.target as Node)) {
        this.close();
      }
    });
    // The browser's back button disposes the overlay on its own.
    overlayRef.detachments().subscribe(() => {
      this.overlayRef = null;
      this.close();
    });
    overlayRef.attach(new TemplatePortal(trigger.panel(), trigger.viewContainerRef));

    this.overlayRef = overlayRef;
    this.active.set({ trigger, panelId: overlayRef.overlayElement.id });
  }

  protected handleClick(event: Event): void {
    if ((event.target as Element).closest('a')) {
      this.close();
    }
  }

  protected handleFocusOut(event: FocusEvent): void {
    // Without a next element only the window lost focus, or the pointer took over.
    if (event.relatedTarget && !this.element.contains(event.relatedTarget as Node)) {
      this.close();
    }
  }

  protected handlePointerLeave(): void {
    this.cancelPending();

    if (this.openedByHover && this.active()) {
      this.pending = setTimeout(() => this.close(), CLOSE_DELAY);
    }
  }
}

/** Button that opens the given `<ng-template>` as a mega menu panel. */
@Directive({
  selector: 'button[frNavigationMenuTrigger]',
  exportAs: 'frNavigationMenuTrigger',
  host: {
    class: 'frame-navigation-menu__trigger',
    type: 'button',
    '[attr.aria-controls]': 'panelId()',
    '[attr.aria-expanded]': 'isOpen()',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '(click)': 'menu.toggle(this)',
    '(pointerenter)': 'menu.hover(this, $event)',
    '(pointerleave)': 'menu.cancelPending()',
  },
})
export class FrNavigationMenuTrigger implements OnDestroy {
  protected readonly menu = inject(FrNavigationMenu);
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** @internal */
  readonly viewContainerRef = inject(ViewContainerRef);

  readonly panel = input.required<TemplateRef<unknown>>({ alias: 'frNavigationMenuTrigger' });

  protected readonly panelId = computed(() => this.menu.panelId(this));
  readonly isOpen = computed(() => this.panelId() !== null);

  ngOnDestroy(): void {
    if (this.isOpen()) {
      this.menu.close();
    }
  }
}

/** Link in the bar or in a panel. Set `aria-current="page"` to mark the current page. */
@Directive({
  selector: 'a[frNavigationMenuLink]',
  host: {
    class: 'frame-navigation-menu__link',
  },
})
export class FrNavigationMenuLink {}
