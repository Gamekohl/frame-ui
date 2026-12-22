import { Directive, booleanAttribute, computed, effect, inject, input } from '@angular/core';

import { ACCORDION_ITEM } from './accordion.tokens';

/** Trigger control for accordion items. */
@Directive({
  selector: 'button[frameAccordionTrigger]',
  standalone: true,
  host: {
    class: 'frame-accordion__trigger',
    '[attr.aria-controls]': 'item.contentId()',
    '[attr.aria-expanded]': 'item.open() ? "true" : "false"',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-state]': 'item.open() ? "open" : "closed"',
    '[attr.disabled]': 'isDisabled() ? "" : null',
    '[attr.id]': 'item.triggerId()',
    'type': 'button',
    '(click)': 'item.toggle()',
  },
})
export class FrAccordionTrigger {
  protected readonly item = inject(ACCORDION_ITEM);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  protected readonly isDisabled = computed(() => this.disabled() || this.item.disabled());

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) this.item.triggerId.set(id);
    });
  }
}

/** Optional icon slot for accordion triggers. */
@Directive({
  selector: '[frameAccordionIcon]',
  standalone: true,
  host: {
    class: 'frame-accordion__icon',
    'aria-hidden': 'true',
  },
})
export class FrAccordionIcon {}
