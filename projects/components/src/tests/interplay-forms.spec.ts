import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, max, maxLength, required } from '@angular/forms/signals';

import {
  FrCheckboxModule,
  FrComboboxModule,
  FrDatePickerModule,
  FrFieldModule,
  FrFileUploadModule,
  FrInputModule,
  FrInputOtpModule,
  FrModalModule,
  FrNumberInputModule,
  FrRadioGroupModule,
  FrSelectModule,
  FrSliderModule,
  FrSwitchModule,
  FrTextareaModule,
  FrToggleModule,
} from '../public-api';

const SELECT_MENU = `
  <ng-template #menu="frSelectContent" frSelectContent>
    <div frSelectPanel>
      <button frSelectItem [value]="1">One</button>
      <button frSelectItem [value]="2">Two</button>
    </div>
  </ng-template>
`;

@Component({
  imports: [
    ReactiveFormsModule,
    FrComboboxModule,
    FrDatePickerModule,
    FrFieldModule,
    FrInputModule,
    FrInputOtpModule,
    FrSelectModule,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="group">
      <div frField id="name-field">
        <label frFieldLabel>Name</label>
        <input frInput formControlName="name" />
        <p frFieldDescription>Shown to others.</p>
        @if (group.controls.name.touched) {
          <p frFieldError>Name is required.</p>
        }
      </div>
      <div frField id="plan-field">
        <label frFieldLabel>Plan</label>
        <button [frSelect]="menu" formControlName="plan">
          <frame-select-value placeholder="Pick"></frame-select-value>
        </button>
      </div>
      <div frField id="due-field">
        <label frFieldLabel>Due</label>
        <frame-date-picker formControlName="due" />
      </div>
      <frame-input-otp formControlName="code" />
      <frame-combobox formControlName="owner">
        <input frComboboxInput />
      </frame-combobox>
    </form>
    ${SELECT_MENU}
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({
    name: new FormControl('', Validators.required),
    plan: new FormControl<number | null>(null, Validators.required),
    due: new FormControl<Date | null>(null, Validators.required),
    code: new FormControl('', Validators.required),
    owner: new FormControl<string | null>(null, Validators.required),
  });
}

@Component({
  imports: [
    FormField,
    FrDatePickerModule,
    FrFileUploadModule,
    FrInputOtpModule,
    FrNumberInputModule,
    FrSelectModule,
    FrSliderModule,
    FrToggleModule,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <frame-slider [formField]="form.volume" />
    <button frToggle [formField]="form.bold">B</button>
    <button [frSelect]="menu" [formField]="form.plan">
      <frame-select-value></frame-select-value>
    </button>
    <frame-date-picker [formField]="form.due" />
    <frame-input-otp [formField]="form.code" />
    <frame-number-input [formField]="form.seats" />
    <frame-file-upload [formField]="form.files" />
    ${SELECT_MENU}
  `,
})
class SignalFormHost {
  readonly model = signal({
    volume: 40,
    bold: true,
    plan: null as number | null,
    due: null as Date | null,
    code: '12a45678',
    seats: 3 as number | null,
    files: [] as readonly File[],
  });
  readonly form = form(this.model, (path) => {
    required(path.plan);
    required(path.due);
    maxLength(path.code, 8);
    max(path.seats, 5);
  });
}

@Component({
  imports: [
    FormField,
    ReactiveFormsModule,
    FrCheckboxModule,
    FrInputModule,
    FrSwitchModule,
    FrTextareaModule,
  ],
  // Signals must be enough to update the attribute, without a check of this view.
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input frInput class="native" [formControl]="control" />
    <textarea frTextarea class="native" [formControl]="control"></textarea>
    <input frCheckbox class="native" type="checkbox" [formControl]="control" />
    <input frSwitch class="native" type="checkbox" [formControl]="control" />
    <input frInput id="signal" [formField]="form.name" />
    <input frInput id="own" aria-invalid="false" [formControl]="control" />
    <input frInput id="plain" aria-invalid="true" />
  `,
})
class NativeHost {
  readonly control = new FormControl<unknown>(null, Validators.required);
  readonly form = form(signal({ name: '' }), (path) => required(path.name));
}

@Component({
  imports: [ReactiveFormsModule, FrSliderModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-slider [formControl]="control" [max]="max()" />`,
})
class SliderHost {
  readonly max = signal(50);
  readonly control = new FormControl(80);
}

@Component({
  imports: [FrRadioGroupModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div frRadioGroup [disabled]="disabled()">
      <input frRadioGroupItem type="radio" value="a" />
      <input frRadioGroupItem type="radio" value="b" disabled />
    </div>
  `,
})
class RadioHost {
  readonly disabled = signal(true);
}

@Component({
  imports: [FrModalModule, FrSelectModule, FrComboboxModule, FrDatePickerModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <button class="open" [frModalTrigger]="modal">Open</button>
    <ng-template #modal="frModalContent" frModalContent>
      <div frModalPanel>
        <h2 frModalTitle>Edit product</h2>
        <button class="select" [frSelect]="menu"><frame-select-value></frame-select-value></button>
        <frame-combobox>
          <input class="combobox" frComboboxInput />
          <ng-template frComboboxContent><div class="combobox-panel">Options</div></ng-template>
        </frame-combobox>
        <frame-date-picker editable [(value)]="date" />
      </div>
    </ng-template>
    ${SELECT_MENU}
  `,
})
class ModalHost {
  readonly date = signal<Date | { from: Date | null; to: Date | null } | null>(
    new Date(2026, 5, 10),
  );
}

async function render<T>(host: new () => T): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(host);
  await settle(fixture);
  return fixture;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
}

function press(element: Element, key: string, keyCode = 0): void {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }));
}

describe('form controls working together', () => {
  afterEach(() => document.querySelector('.cdk-overlay-container')?.remove());

  it('shows every custom control as invalid after markAllAsTouched()', async () => {
    const fixture = await render(ReactiveHost);
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('[aria-invalid="true"]').length).toBe(0);

    fixture.componentInstance.group.markAllAsTouched();
    await settle(fixture);

    expect(root.querySelector('.frame-select__trigger')!.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.frame-date-picker__trigger')!.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.frame-input-otp__native')!.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.frame-combobox__input')!.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('#name-field')!.hasAttribute('data-invalid')).toBe(true);

    fixture.componentInstance.group.reset();
    await settle(fixture);
    expect(root.querySelectorAll('[aria-invalid="true"], [data-invalid]').length).toBe(0);
  });

  it('tells screen readers when a native control is shown as invalid', async () => {
    const fixture = TestBed.createComponent(NativeHost);
    const { control, form } = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const invalid = (selector: string) =>
      [...root.querySelectorAll(selector)].map((element) => element.getAttribute('aria-invalid'));
    await fixture.whenStable();
    expect(invalid('.native, #signal')).toEqual([null, null, null, null, null]);

    control.markAsTouched();
    form.name().markAsTouched();
    await fixture.whenStable();
    expect(invalid('.native, #signal')).toEqual(['true', 'true', 'true', 'true', 'true']);

    control.setValue(true);
    form.name().value.set('Ada');
    await fixture.whenStable();
    expect(invalid('.native, #signal')).toEqual([null, null, null, null, null]);
    expect(invalid('#own, #plain')).toEqual(['false', 'true']);
  });

  it('connects a field label, description and error with the control inside', async () => {
    const fixture = await render(ReactiveHost);
    const field: HTMLElement = fixture.nativeElement.querySelector('#name-field');
    const input = field.querySelector('input')!;

    expect(field.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBe(
      field.querySelector('.frame-field-description')!.id,
    );

    fixture.componentInstance.group.markAllAsTouched();
    await settle(fixture);
    expect(input.getAttribute('aria-describedby')).toContain(
      field.querySelector('.frame-field-error')!.id,
    );

    const due: HTMLElement = fixture.nativeElement.querySelector('#due-field');
    const names = due.querySelector('button')!.getAttribute('aria-labelledby')!.split(' ');
    expect(names.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual([
      'Due',
      'Pick a date',
    ]);
  });

  it('follows the disabled state of the control', async () => {
    const fixture = await render(ReactiveHost);
    fixture.componentInstance.group.controls.plan.disable();
    await settle(fixture);

    const field: HTMLElement = fixture.nativeElement.querySelector('#plan-field');
    expect(field.hasAttribute('data-disabled')).toBe(true);
  });

  it('reads signal form values and stays neutral until touched', async () => {
    const fixture = await render(SignalFormHost);
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector<HTMLInputElement>('.frame-slider__native')!.value).toBe('40');
    expect(root.querySelector('.frame-toggle')!.getAttribute('data-state')).toBe('on');
    expect(root.querySelector<HTMLInputElement>('.frame-input-otp__native')!.value).toBe('1245678');
    expect(root.querySelectorAll('[aria-invalid="true"]').length).toBe(0);

    const seats = root.querySelector<HTMLInputElement>('.frame-number-input__field')!;
    expect(seats.value).toBe('3');
    expect(seats.max).toBe('5');
    seats.value = '4';
    seats.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.model().seats).toBe(4);

    fixture.componentInstance.form().markAsTouched();
    fixture.componentInstance.form.plan().markAsTouched();
    fixture.componentInstance.form.due().markAsTouched();
    await settle(fixture);
    expect(root.querySelector('.frame-select__trigger')!.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.frame-date-picker__trigger')!.getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps the slider value when the bounds arrive later', async () => {
    const fixture = await render(SliderHost);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('50');

    fixture.componentInstance.max.set(200);
    await settle(fixture);
    expect(input.value).toBe('80');
  });

  it('disables the items of a disabled radio group and restores them', async () => {
    const fixture = await render(RadioHost);
    const items: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));
    expect(items.map((item) => item.disabled)).toEqual([true, true]);

    fixture.componentInstance.disabled.set(false);
    await settle(fixture);
    expect(items.map((item) => item.disabled)).toEqual([false, true]);
  });

  it('closes only the open control on Escape inside a modal', async () => {
    const fixture = await render(ModalHost);
    fixture.nativeElement.querySelector('.open').click();
    await settle(fixture);
    const panel = () => document.querySelector('.frame-modal__panel');

    const select = document.querySelector<HTMLButtonElement>('.select')!;
    select.click();
    await settle(fixture);
    const listbox = document.querySelector('[role="listbox"]')!;
    expect(select.getAttribute('role')).toBe('combobox');
    expect(select.getAttribute('aria-haspopup')).toBe('listbox');
    expect(listbox.querySelectorAll('[role="option"]').length).toBe(2);
    press(listbox, 'Escape', 27);
    await settle(fixture);
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(panel()!.hasAttribute('data-closing')).toBe(false);

    const combobox = document.querySelector<HTMLInputElement>('.combobox')!;
    combobox.focus();
    await settle(fixture);
    expect(document.querySelector('.combobox-panel')).not.toBeNull();
    press(combobox, 'Escape', 27);
    await settle(fixture);
    expect(document.querySelector('.combobox-panel')).toBeNull();
    expect(panel()!.hasAttribute('data-closing')).toBe(false);

    combobox.blur();
    combobox.focus();
    await settle(fixture);
    press(combobox, 'Tab', 9);
    await settle(fixture);
    expect(document.querySelector('.combobox-panel')).toBeNull();
  });

  it('names a modal after its title', async () => {
    const fixture = await render(ModalHost);
    fixture.nativeElement.querySelector('.open').click();
    await settle(fixture);

    const labelledBy = document
      .querySelector('cdk-dialog-container')!
      .getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelledBy)?.textContent).toBe('Edit product');
  });

  it('keeps focus in the editable date picker and returns it after choosing a day', async () => {
    const fixture = await render(ModalHost);
    fixture.nativeElement.querySelector('.open').click();
    await settle(fixture);
    const input = document.querySelector<HTMLInputElement>('.frame-date-picker__input')!;

    input.focus();
    input.click();
    await settle(fixture);
    expect(document.querySelector('.frame-calendar')).not.toBeNull();
    expect(document.activeElement).toBe(input);

    press(input, 'ArrowDown');
    expect(document.activeElement?.classList.contains('frame-calendar__day')).toBe(true);
    (document.activeElement as HTMLElement).click();
    await settle(fixture);
    expect(document.querySelector('.frame-calendar')).toBeNull();
    expect(document.activeElement).toBe(input);
    expect(fixture.componentInstance.date()).toEqual(new Date(2026, 5, 10));
  });
});
