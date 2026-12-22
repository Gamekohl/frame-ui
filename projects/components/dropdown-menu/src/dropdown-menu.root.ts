import { Directive, Injectable, InjectionToken, computed, inject, input } from '@angular/core';

import { FrDropdownMenuTriggerMode } from './dropdown-menu.types';

export interface FrDropdownMenuParent {
  readonly closeDelay: () => number;
  readonly triggerMode: () => FrDropdownMenuTriggerMode;
}

export const FR_DROPDOWN_MENU_PARENT = new InjectionToken<FrDropdownMenuParent>(
  'FrDropdownMenuParent',
);

/** Shared registry for nested dropdown menu state. */
@Injectable()
export class FrDropdownMenuTree {
  private readonly triggers = new Set<{ close(): void }>();
  private closeTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private openedByHover = false;
  private pointerInsideCount = 0;

  register(trigger: { close(): void }): void {
    this.triggers.add(trigger);
  }

  unregister(trigger: { close(): void }): void {
    this.triggers.delete(trigger);
  }

  cancelClose(): void {
    if (this.closeTimeoutId !== null) {
      clearTimeout(this.closeTimeoutId);
      this.closeTimeoutId = null;
    }
  }

  enterInteractiveArea(): void {
    this.pointerInsideCount += 1;
    this.cancelClose();
  }

  leaveInteractiveArea(delay: number): void {
    this.pointerInsideCount = Math.max(0, this.pointerInsideCount - 1);

    // A menu opened by click or keyboard must not vanish because the mouse passed over it.
    if (this.pointerInsideCount === 0 && this.openedByHover) {
      this.scheduleClose(delay);
    }
  }

  markOpenedByHover(): void {
    this.openedByHover = true;
  }

  /** The panel is removed without a `mouseleave` when an item closes it, so start over. */
  reset(): void {
    this.cancelClose();
    this.openedByHover = false;
    this.pointerInsideCount = 0;
  }

  scheduleClose(delay: number): void {
    this.cancelClose();
    this.closeTimeoutId = setTimeout(() => {
      this.closeAll();
    }, delay);
  }

  closeAll(): void {
    this.cancelClose();

    for (const trigger of this.triggers) {
      trigger.close();
    }
  }
}

/** Root controller for dropdown menu interactions. */
@Directive({
  selector: '[frDropdownMenu]',
  providers: [
    FrDropdownMenuTree,
    {
      provide: FR_DROPDOWN_MENU_PARENT,
      useExisting: FrDropdownMenu,
    },
  ],
  host: {
    class: 'frame-dropdown-menu-root',
  },
})
export class FrDropdownMenu implements FrDropdownMenuParent {
  readonly closeDelay = input(140);
  readonly triggerMode = input<FrDropdownMenuTriggerMode>('click');
}

/** Nested submenu controller for dropdown menu. */
@Directive({
  selector: '[frDropdownMenuSub]',
  providers: [
    {
      provide: FR_DROPDOWN_MENU_PARENT,
      useExisting: FrDropdownMenuSub,
    },
  ],
  host: {
    class: 'frame-dropdown-menu-sub',
  },
})
export class FrDropdownMenuSub implements FrDropdownMenuParent {
  private readonly parent = inject(FR_DROPDOWN_MENU_PARENT, { skipSelf: true });

  readonly closeDelayInput = input<number | null>(null, { alias: 'closeDelay' });
  readonly triggerModeInput = input<FrDropdownMenuTriggerMode | null>(null, {
    alias: 'triggerMode',
  });

  readonly closeDelay = computed(() => this.closeDelayInput() ?? this.parent.closeDelay());
  readonly triggerMode = computed(() => this.triggerModeInput() ?? this.parent.triggerMode());
}

