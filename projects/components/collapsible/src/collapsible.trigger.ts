import { Directive, booleanAttribute, computed, effect, inject, input } from '@angular/core';

import { FR_COLLAPSIBLE } from './collapsible.tokens';

/** Trigger control for collapsible. */
@Directive({
  selector: 'button[frCollapsibleTrigger]',
  standalone: true,
  host: {
    class: 'frame-collapsible__trigger',
    '[attr.aria-controls]': 'collapsible.contentId()',
    '[attr.aria-expanded]': 'collapsible.open() ? "true" : "false"',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-state]': 'collapsible.open() ? "open" : "closed"',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.id]': 'collapsible.triggerId()',
    type: 'button',
    '(click)': 'collapsible.toggle()',
  },
})
export class FrCollapsibleTrigger {
  protected readonly collapsible = inject(FR_COLLAPSIBLE);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  protected readonly isDisabled = computed(() => this.disabled() || this.collapsible.disabled());

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) this.collapsible.triggerId.set(id);
    });
  }
}
