import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { FrNumberInput } from '../../public-api';

@Component({
  imports: [FrNumberInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <frame-number-input
      aria-label="Seats"
      [formControl]="control"
      [min]="0"
      [max]="10"
      [step]="0.1"
    />
  `,
})
class NumberInputHostComponent {
  readonly control = new FormControl<number | null>(0.2, Validators.required);
}

describe('NumberInput', () => {
  function create() {
    const fixture = TestBed.createComponent(NumberInputHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const field = element.querySelector('input')!;
    const [less, more] = element.querySelectorAll('button');
    const type = (value: string, event = 'input') => {
      field.value = value;
      field.dispatchEvent(new Event(event));
      fixture.detectChanges();
    };

    return {
      fixture,
      control: fixture.componentInstance.control,
      element,
      field,
      less,
      more,
      type,
    };
  }

  it('shows the form value and steps without rounding errors', () => {
    const { fixture, control, field, less, more } = create();

    expect(field.value).toBe('0.2');
    more.click();
    expect(control.value).toBe(0.3);
    less.click();
    less.click();
    less.click();
    fixture.detectChanges();
    expect(control.value).toBe(0);
    expect(less.disabled).toBe(true);
    expect(more.disabled).toBe(false);
  });

  it('limits the number only when the user is done typing', () => {
    const { control, field, type } = create();

    type('50');
    expect(control.value).toBe(50);
    type('50', 'change');
    expect(control.value).toBe(10);
    expect(field.value).toBe('10');
  });

  it('uses null for an empty field and shows the invalid state after blur', () => {
    const { fixture, control, element, field, type } = create();

    type('');
    expect(control.value).toBeNull();
    field.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(control.touched).toBe(true);
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('frame-number-input')!.hasAttribute('data-invalid')).toBe(true);
  });

  it('follows writes and the disabled state of the form', () => {
    const { fixture, control, field, more } = create();

    control.setValue(4);
    fixture.detectChanges();
    expect(field.value).toBe('4');
    control.disable();
    fixture.detectChanges();
    expect(field.disabled).toBe(true);
    expect(more.disabled).toBe(true);
  });
});
