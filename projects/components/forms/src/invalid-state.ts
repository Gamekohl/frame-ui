import { Directive, DoCheck, ElementRef, effect, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Tells screen readers about the invalid state of a native control as soon as it is visible.
 * An `aria-invalid` you set yourself is never replaced.
 */
@Directive()
export class FrInvalidState implements DoCheck {
  private readonly control = inject(NgControl, { self: true, optional: true });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private announced = false;

  constructor() {
    // Signal forms change without a check of the view around them, the other forms with one.
    effect(() => this.sync());
  }

  ngDoCheck(): void {
    this.sync();
  }

  private sync(): void {
    const control = this.control;
    const invalid = !!control?.invalid && !!(control.touched || control.dirty);

    if (invalid && !this.element.hasAttribute('aria-invalid')) {
      this.element.setAttribute('aria-invalid', 'true');
      this.announced = true;
    } else if (!invalid && this.announced) {
      this.element.removeAttribute('aria-invalid');
      this.announced = false;
    }
  }
}
