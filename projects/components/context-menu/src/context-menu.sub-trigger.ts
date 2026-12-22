import { CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { ConnectedPosition } from '@angular/cdk/overlay';
import {
  DestroyRef,
  Directive,
  DoCheck,
  InputSignal,
  OnDestroy,
  booleanAttribute,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FrContextMenuContent } from './context-menu.content';
import { defaultPositions, syncMenuItemDisabled } from '@frame-ui-ng/components/dropdown-menu';
import {
  FR_DROPDOWN_MENU_PARENT,
  FrDropdownMenuTree,
} from '@frame-ui-ng/components/dropdown-menu';
import {
  FrDropdownMenuItemVariant,
  FrDropdownMenuTriggerMode,
} from '@frame-ui-ng/components/dropdown-menu';

/** Trigger control for context menu sub. */
@Directive({
  selector: '[frContextMenuSubTrigger]',
  hostDirectives: [CdkMenuItem, CdkMenuTrigger],
  host: {
    class: 'frame-context-menu__item frame-context-menu__sub-trigger frame-dropdown-menu__item frame-dropdown-menu__sub-trigger',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.data-inset]': 'inset() ? "" : null',
    '[attr.data-state]': 'isOpen() ? "open" : "closed"',
    '[attr.data-variant]': 'variant()',
    '(mouseenter)': 'handleMouseEnter()',
    '(mouseleave)': 'handleMouseLeave()',
  },
})
export class FrContextMenuSubTrigger implements DoCheck, OnDestroy {
  private readonly cdkMenuTrigger = inject(CdkMenuTrigger);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tree = inject(FrDropdownMenuTree);
  private readonly parent = inject(FR_DROPDOWN_MENU_PARENT);

  readonly menuContent: InputSignal<FrContextMenuContent | null> = input<FrContextMenuContent | null>(null, {
    alias: 'frContextMenuSubTrigger',
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly inset = input(false, { transform: booleanAttribute });
  readonly triggerModeInput = input<FrDropdownMenuTriggerMode | null>(null, {
    alias: 'triggerMode',
  });
  readonly variant = input<FrDropdownMenuItemVariant>('default');
  readonly isOpen = signal(false);

  constructor() {
    syncMenuItemDisabled(inject(CdkMenuItem), this.disabled);
    this.tree.register(this);
    queueMicrotask(() => this.syncCdkTrigger());

    this.cdkMenuTrigger.opened.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.tree.cancelClose();
      this.isOpen.set(true);
    });

    this.cdkMenuTrigger.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.menuContent()?.isDebugVisible()) {
        queueMicrotask(() => {
          if (!this.cdkMenuTrigger.isOpen()) {
            this.cdkMenuTrigger.open();
          }
        });
        return;
      }

      this.isOpen.set(false);
    });
  }

  ngDoCheck(): void {
    this.syncCdkTrigger();
  }

  private syncCdkTrigger(): void {
    const content = this.menuContent();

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

  close(): void {
    if (this.menuContent()?.isDebugVisible()) {
      return;
    }

    if (this.cdkMenuTrigger.isOpen()) {
      this.cdkMenuTrigger.close();
    }
  }

  ngOnDestroy(): void {
    this.tree.unregister(this);
  }

  protected handleMouseEnter(): void {
    this.tree.enterInteractiveArea();

    if (this.triggerMode === 'hover' || this.triggerMode === 'both') {
      this.tree.cancelClose();

      if (!this.cdkMenuTrigger.isOpen()) {
        this.cdkMenuTrigger.open();
      }
    }
  }

  protected handleMouseLeave(): void {
    if (this.menuContent()?.isDebugVisible()) {
      return;
    }

    this.tree.leaveInteractiveArea(this.parent.closeDelay());
  }

  private get triggerMode(): FrDropdownMenuTriggerMode {
    return this.triggerModeInput() ?? this.parent.triggerMode();
  }

  private resolvePositions(): ConnectedPosition[] {
    return this.menuContent()?.getPositions(true) ?? defaultPositions(true);
  }
}

