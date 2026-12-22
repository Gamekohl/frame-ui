import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { FrCalendarDateRange } from '@frame-ui-ng/components/calendar';
import { FrDatePicker, FrDatePickerPreset } from '../date-picker';

@Component({
  imports: [FrDatePicker],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-date-picker [month]="month" (valueChange)="value = $event" />`,
})
class DatePickerHostComponent {
  month = new Date(2026, 5, 1);
  value: Date | FrCalendarDateRange | null = null;
}

@Component({
  imports: [FrDatePicker, ReactiveFormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-date-picker [formControl]="control" [month]="month" />`,
})
class FormsDatePickerHostComponent {
  month = new Date(2026, 5, 1);
  control = new FormControl<Date | null>(new Date(2026, 5, 10));
}

@Component({
  imports: [FrDatePicker, ReactiveFormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-date-picker mode="range" [formControl]="control" [month]="month" />`,
})
class RangeDatePickerHostComponent {
  month = new Date(2026, 0, 1);
  control = new FormControl<FrCalendarDateRange>({ from: null, to: null });
}

@Component({
  imports: [FrDatePicker, ReactiveFormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-date-picker editable [formControl]="control" [month]="month" />`,
})
class EditableDatePickerHostComponent {
  month = new Date(2026, 5, 1);
  control = new FormControl<Date | null>(null);
}

@Component({
  imports: [FrDatePicker, ReactiveFormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<frame-date-picker [formControl]="control" [month]="month" [presets]="presets" />`,
})
class PresetsDatePickerHostComponent {
  month = new Date(2026, 5, 1);
  control = new FormControl<Date | null>(new Date(2026, 5, 10));
  presets: FrDatePickerPreset[] = [
    { label: 'Today', value: new Date(2026, 5, 10) },
    { label: 'Tomorrow', value: new Date(2026, 5, 11) },
  ];
}

describe('FrDatePicker', () => {
  it('opens a calendar overlay and emits selected dates', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const overlay = document.querySelector('.frame-date-picker__content') as HTMLElement;
    const buttons = Array.from(
      overlay.querySelectorAll('.frame-calendar__day'),
    ) as HTMLButtonElement[];
    const tenth = buttons.find((button) => button.textContent?.trim() === '10')!;

    tenth.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value).toEqual(new Date(2026, 5, 10));
  });

  it('shows month and year selects by default', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const overlay = document.querySelector('.frame-date-picker__content') as HTMLElement;
    const selects = Array.from(
      overlay.querySelectorAll('.frame-calendar__select'),
    ) as HTMLSelectElement[];

    expect(selects.length).toBe(2);
    expect(selects[0].selectedOptions[0].text).toBe('Jun');
    expect(selects[1].selectedOptions[0].text).toBe('2026');
  });

  it('focuses the calendar day grid when opened for arrow key navigation', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const firstTabStop = document.querySelector(
      '.frame-calendar__day[tabindex="0"]',
    ) as HTMLButtonElement;
    expect(document.activeElement).toBe(firstTabStop);

    firstTabStop.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const nextTabStop = document.querySelector(
      '.frame-calendar__day[tabindex="0"]',
    ) as HTMLButtonElement;
    expect(document.activeElement).toBe(nextTabStop);
    expect(nextTabStop).not.toBe(firstTabStop);
  });

  it('works with reactive forms', async () => {
    const fixture = TestBed.createComponent(FormsDatePickerHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    expect(trigger.textContent).toContain('Jun 10, 2026');

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const overlay = document.querySelector('.frame-date-picker__content') as HTMLElement;
    const buttons = Array.from(
      overlay.querySelectorAll('.frame-calendar__day'),
    ) as HTMLButtonElement[];
    const eleventh = buttons.find((button) => button.textContent?.trim() === '11')!;

    eleventh.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toEqual(new Date(2026, 5, 11));
  });

  it('supports range values with reactive forms', async () => {
    const fixture = TestBed.createComponent(RangeDatePickerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const overlay = document.querySelector('.frame-date-picker__content') as HTMLElement;
    const buttons = Array.from(
      overlay.querySelectorAll('.frame-calendar__day'),
    ) as HTMLButtonElement[];
    const fifth = buttons.find((button) =>
      button.getAttribute('aria-label')?.includes('January 5, 2026'),
    )!;
    const ninth = buttons.find((button) =>
      button.getAttribute('aria-label')?.includes('January 9, 2026'),
    )!;

    fifth.click();
    fixture.detectChanges();
    ninth.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toEqual({
      from: new Date(2026, 0, 5),
      to: new Date(2026, 0, 9),
    });
  });

  it('parses editable input values', () => {
    const fixture = TestBed.createComponent(EditableDatePickerHostComponent);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector(
      '.frame-date-picker__input',
    ) as HTMLInputElement;
    input.value = '2026-06-12';
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toEqual(new Date(2026, 5, 12));
  });

  it('ignores an open preset after the form control is disabled', async () => {
    const fixture = TestBed.createComponent(PresetsDatePickerHostComponent);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('.frame-date-picker__trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const picker = fixture.debugElement.children[0].componentInstance as FrDatePicker;
    picker.setDisabledState(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const buttons = document.querySelectorAll<HTMLButtonElement>('.frame-date-picker__preset');
    buttons[1].click();

    expect(fixture.componentInstance.control.value).toEqual(new Date(2026, 5, 10));
    expect(buttons[1].disabled).toBe(true);
  });

  it('renders presets as footer actions after the calendar', async () => {
    const fixture = TestBed.createComponent(PresetsDatePickerHostComponent);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector(
      '.frame-date-picker__trigger',
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const overlay = document.querySelector('.frame-date-picker__content') as HTMLElement;
    const calendar = overlay.querySelector('.frame-calendar') as HTMLElement;
    const presets = overlay.querySelector('.frame-date-picker__presets') as HTMLElement;

    expect(
      presets.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
  });

  it('emits openChange once per transition', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    fixture.detectChanges();

    const picker = fixture.debugElement.query(By.directive(FrDatePicker))
      .componentInstance as FrDatePicker;
    const openChange = vi.fn();
    picker.openChange.subscribe(openChange);

    picker.open();
    picker.open();
    fixture.detectChanges();
    await fixture.whenStable();
    picker.close();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(openChange.mock.calls).toEqual([[true], [false]]);
  });

  it('allows typing spaces into the editable input', () => {
    const fixture = TestBed.createComponent(EditableDatePickerHostComponent);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('.frame-date-picker__input') as HTMLElement;
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    input.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it.each([
    ['de-DE', '01.02.2026', [2026, 1, 1]],
    ['de-DE', '24.12.26', [2026, 11, 24]],
    ['de-DE', '24. Dezember 2026', [2026, 11, 24]],
    ['de-DE', '24. Dez. 2026', [2026, 11, 24]],
    ['de-DE', '2026-02-01', [2026, 1, 1]],
    ['de-DE', '31.02.2026', null],
    ['de-DE', '12.2026', null],
    ['en-GB', '01/02/2026', [2026, 1, 1]],
    ['en-US', '01/02/2026', [2026, 0, 2]],
    ['en-US', 'Dec 24, 2026', [2026, 11, 24]],
    ['fr-FR', '24 déc. 2026', [2026, 11, 24]],
    ['ja-JP', '2026/12/24', [2026, 11, 24]],
    ['zh-CN', '2026年12月24日', [2026, 11, 24]],
  ] as const)('reads typed dates the way %s writes them: %s', (locale, text, expected) => {
    const fixture = TestBed.createComponent(FrDatePicker);
    fixture.componentRef.setInput('locale', locale);
    fixture.detectChanges();

    fixture.componentInstance.commitInput(text);

    const [year, month, day] = expected ?? [];
    expect(fixture.componentInstance.value()).toEqual(expected ? new Date(year!, month!, day!) : null);
  });

  it('reads back what it displays, for every month', () => {
    for (const locale of ['de-DE', 'en-US', 'en-GB', 'fr-FR', 'es-ES', 'pl-PL', 'ru-RU', 'pt-BR', 'nl-NL', 'ja-JP']) {
      const fixture = TestBed.createComponent(FrDatePicker);
      fixture.componentRef.setInput('locale', locale);

      for (let month = 0; month < 12; month++) {
        const date = new Date(2026, month, 9);
        fixture.componentInstance.value.set(date);
        const text = fixture.componentInstance.displayValue();
        fixture.componentInstance.value.set(null);
        fixture.componentInstance.commitInput(text);

        expect(fixture.componentInstance.value(), `${locale}: ${text}`).toEqual(date);
      }
    }
  });
});
