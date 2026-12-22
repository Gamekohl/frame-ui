import { CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { ConnectedPosition } from '@angular/cdk/overlay';
import {
  DestroyRef,
  Directive,
  DoCheck,
  ElementRef,
  InputSignal,
  OnDestroy,
  booleanAttribute,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { mirrorCustomProperties } from '@frame-ui-ng/components/utils';

import { syncMenuItemDisabled } from './dropdown-menu.item-state';
import { FrDropdownMenuContent } from './dropdown-menu.content';
import { defaultPositions } from './dropdown-menu.position';
import { FR_DROPDOWN_MENU_PARENT, FrDropdownMenuTree } from './dropdown-menu.root';
import { FrDropdownMenuItemVariant, FrDropdownMenuTriggerMode } from './dropdown-menu.types';

/** Shared trigger behavior for root and nested dropdown menus. */
@Directive({
  host: {
    '(mouseenter)': 'handleMouseEnter()',
    '(mouseleave)': 'handleMouseLeave()',
  },
})
abstract class FrDropdownMenuTriggerBase implements DoCheck, OnDestroy {
  protected readonly cdkMenuTrigger = inject(CdkMenuTrigger);
  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tree = inject(FrDropdownMenuTree);
  private readonly parent = inject(FR_DROPDOWN_MENU_PARENT);
  readonly isOpen = signal(false);
  private menuContentOverride: FrDropdownMenuContent | null | undefined;

  constructor() {
    this.tree.register(this);
    queueMicrotask(() => this.syncCdkTrigger());

    this.cdkMenuTrigger.opened.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.tree.cancelClose();
      this.isOpen.set(true);
      queueMicrotask(() => {
        this.syncCustomPropertiesToOverlay();
      });
    });

    this.cdkMenuTrigger.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.currentMenuContent()?.isDebugVisible()) {
        queueMicrotask(() => {
          if (!this.cdkMenuTrigger.isOpen()) {
            this.cdkMenuTrigger.open();
          }
        });
        return;
      }

      this.isOpen.set(false);

      if (!this.isSubmenuTrigger) {
        this.tree.reset();
      }
    });
  }

  protected abstract readonly menuContent: () => FrDropdownMenuContent | null;
  protected abstract readonly isSubmenuTrigger: boolean;
  protected abstract readonly triggerModeInput: InputSignal<FrDropdownMenuTriggerMode | null>;

  ngDoCheck(): void {
    this.syncCdkTrigger();
  }

  protected get triggerMode(): FrDropdownMenuTriggerMode {
    return this.triggerModeInput() ?? this.parent.triggerMode();
  }

  protected get closeDelay(): number {
    return this.parent.closeDelay();
  }

  protected resolvePositions(): ConnectedPosition[] {
    return (
      this.currentMenuContent()?.getPositions(this.isSubmenuTrigger) ??
      defaultPositions(this.isSubmenuTrigger)
    );
  }

  private syncCdkTrigger(): void {
    const content = this.currentMenuContent();

    this.cdkMenuTrigger.menuTemplateRef = content?.templateRef ?? null;
    this.cdkMenuTrigger.menuPosition = this.resolvePositions();

    if (content?.isDebugVisible() && !this.cdkMenuTrigger.isOpen()) {
      queueMicrotask(() => {
        if (!this.cdkMenuTrigger.isOpen()) {
          this.cdkMenuTrigger.open();
        }
      });
    }
  }

  private currentMenuContent(): FrDropdownMenuContent | null {
    return this.menuContentOverride !== undefined ? this.menuContentOverride : this.menuContent();
  }

  protected openFromHover(): void {
    if (this.triggerMode === 'hover' || this.triggerMode === 'both') {
      this.tree.cancelClose();

      if (!this.cdkMenuTrigger.isOpen()) {
        // A submenu must not make a root menu opened by click close on mouse leave.
        if (!this.isSubmenuTrigger) {
          this.tree.markOpenedByHover();
        }

        this.cdkMenuTrigger.open();
      }
    }
  }

  protected handleMouseEnter(): void {
    this.tree.enterInteractiveArea();
    this.openFromHover();
  }

  protected handleMouseLeave(): void {
    if (this.currentMenuContent()?.isDebugVisible()) {
      return;
    }

    this.tree.leaveInteractiveArea(this.closeDelay);
  }

  close(): void {
    if (this.currentMenuContent()?.isDebugVisible()) {
      return;
    }

    if (this.cdkMenuTrigger.isOpen()) {
      this.cdkMenuTrigger.close();
    }
  }

  open(): void {
    this.syncCdkTrigger();

    if (!this.cdkMenuTrigger.isOpen()) {
      this.cdkMenuTrigger.open();
    }
  }

  setMenuContentOverride(content: FrDropdownMenuContent | null): void {
    this.menuContentOverride = content;
    this.syncCdkTrigger();
  }

  ngOnDestroy(): void {
    this.tree.unregister(this);
  }

  private syncCustomPropertiesToOverlay(): void {
    const { overlayRef } = this.cdkMenuTrigger as unknown as {
      overlayRef?: { overlayElement?: HTMLElement | null };
    };

    if (overlayRef?.overlayElement) {
      mirrorCustomProperties(this.elementRef.nativeElement, overlayRef.overlayElement, [
        '--frame-dropdown-menu-',
      ]);
    }
  }
}

/** Trigger control for dropdown menu. */
@Directive({
  selector: '[frDropdownMenuTrigger]',
  exportAs: 'frDropdownMenuTrigger',
  // The `frDropdownMenu` wrapper is only needed for its options.
  providers: [
    {
      provide: FrDropdownMenuTree,
      useFactory: () =>
        inject(FrDropdownMenuTree, { optional: true, skipSelf: true }) ?? new FrDropdownMenuTree(),
    },
    {
      provide: FR_DROPDOWN_MENU_PARENT,
      useFactory: () =>
        inject(FR_DROPDOWN_MENU_PARENT, { optional: true, skipSelf: true }) ?? {
          closeDelay: () => 140,
          triggerMode: () => 'click',
        },
    },
  ],
  hostDirectives: [
    { directive: CdkMenuTrigger, outputs: ['cdkMenuOpened: opened', 'cdkMenuClosed: closed'] },
  ],
  host: {
    class: 'frame-dropdown-menu__trigger',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
  },
})
export class FrDropdownMenuTrigger extends FrDropdownMenuTriggerBase {
  readonly menuContent = input<FrDropdownMenuContent | null>(null, {
    alias: 'frDropdownMenuTrigger',
  });
  readonly triggerModeInput = input<FrDropdownMenuTriggerMode | null>(null, {
    alias: 'triggerMode',
  });
  protected readonly isSubmenuTrigger = false;
}

/** Trigger control for dropdown menu sub. */
@Directive({
  selector: '[frDropdownMenuSubTrigger]',
  hostDirectives: [CdkMenuItem, CdkMenuTrigger],
  host: {
    class: 'frame-dropdown-menu__item frame-dropdown-menu__sub-trigger',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.data-inset]': 'inset() ? "" : null',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '[attr.data-variant]': 'variant()',
  },
})
export class FrDropdownMenuSubTrigger extends FrDropdownMenuTriggerBase {
  readonly menuContent = input<FrDropdownMenuContent | null>(null, {
    alias: 'frDropdownMenuSubTrigger',
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly inset = input(false, { transform: booleanAttribute });
  readonly triggerModeInput = input<FrDropdownMenuTriggerMode | null>(null, {
    alias: 'triggerMode',
  });
  readonly variant = input<FrDropdownMenuItemVariant>('default');
  protected readonly isSubmenuTrigger = true;

  constructor() {
    super();
    syncMenuItemDisabled(inject(CdkMenuItem), this.disabled);
  }
}
