import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectedOverlayPositionChange,
  ConnectedPosition,
} from '@angular/cdk/overlay';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  TemplateRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

import {
  FrCalendar,
  FrCalendarCaptionLayout,
  FrCalendarCellContext,
  FrCalendarDateRange,
  FrCalendarDisabledMatcher,
  FrCalendarMode,
} from '@frame-ui-ng/components/calendar';
import { FrControlValueAccessor, provideDsValueAccessor } from '@frame-ui-ng/components/forms';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

export type FrDatePickerValue = Date | FrCalendarDateRange | null;

export type FrDatePickerPreset = {
  label: string;
  value: FrDatePickerValue | (() => FrDatePickerValue);
};

export type FrDatePickerFormatter = (value: FrDatePickerValue, locale: string) => string;
export type FrDatePickerParser = (value: string, locale: string) => FrDatePickerValue | undefined;

let nextDialogId = 0;

const POSITIONS: ConnectedPosition[] = [
  {
    originX: 'start',
    originY: 'bottom',
    overlayX: 'start',
    overlayY: 'top',
    offsetY: 8,
  },
  {
    originX: 'start',
    originY: 'top',
    overlayX: 'start',
    overlayY: 'bottom',
    offsetY: -8,
  },
];

/** Date picker control backed by the calendar primitive. */
@Component({
  selector: 'frame-date-picker',
  exportAs: 'frDatePicker',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, FrCalendar, NgTemplateOutlet],
  providers: [provideDsValueAccessor(FrDatePicker)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'frame-date-picker',
    '[attr.data-open]': 'isOpen() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-mode]': 'mode()',
    '[attr.dir]': 'dir()',
  },
  template: `
    <span cdkOverlayOrigin #origin="cdkOverlayOrigin" class="frame-date-picker__anchor">
      @if (editable()) {
        <span class="frame-date-picker__input-wrap">
          <span class="frame-date-picker__icon" aria-hidden="true">
            @if (icon(); as customIcon) {
              {{ customIcon }}
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 2v4"></path>
                <path d="M16 2v4"></path>
                <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                <path d="M3 10h18"></path>
              </svg>
            }
          </span>
          <input
            #trigger
            class="frame-date-picker__input"
            type="text"
            [attr.id]="inputId()"
            [attr.aria-describedby]="ariaDescribedby()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledby]="ariaLabelledby()"
            [disabled]="disabled()"
            [readOnly]="readonlyInput()"
            [placeholder]="placeholder()"
            [value]="inputValue()"
            [attr.aria-expanded]="isOpen()"
            [attr.aria-invalid]="invalid() ? 'true' : null"
            role="combobox"
            [attr.aria-controls]="isOpen() ? dialogId : null"
            aria-haspopup="dialog"
            (click)="open()"
            (input)="handleInput($any($event.target).value)"
            (change)="commitInput($any($event.target).value)"
            (keydown)="handleTriggerKeydown($event)"
            (blur)="markAsTouched()"
          />
        </span>
      } @else {
        <button
          #trigger
          class="frame-date-picker__trigger"
          type="button"
          [attr.id]="inputId()"
          [attr.aria-describedby]="ariaDescribedby()"
          [attr.aria-label]="ariaLabel() ? ariaLabel() + ', ' + (displayValue() || placeholder()) : null"
          [attr.aria-labelledby]="ariaLabelledby()"
          [disabled]="disabled()"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          aria-haspopup="dialog"
          (click)="toggle()"
          (keydown)="handleTriggerKeydown($event)"
        >
          <span class="frame-date-picker__icon" aria-hidden="true">
            @if (icon(); as customIcon) {
              {{ customIcon }}
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 2v4"></path>
                <path d="M16 2v4"></path>
                <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                <path d="M3 10h18"></path>
              </svg>
            }
          </span>
          <span class="frame-date-picker__trigger-label" [attr.data-placeholder]="hasValue() ? null : ''">
            {{ displayValue() || placeholder() }}
          </span>
        </button>
      }
    </span>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="isOpen()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayPanelClass]="overlayPanelClasses()"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayViewportMargin]="12"
      (overlayOutsideClick)="close()"
      (attach)="handleAttach()"
      (detach)="handleDetach()"
      (positionChange)="handlePositionChange($event)"
    >
      <div
        class="frame-date-picker__content frame-corner-handles"
        role="dialog"
        [id]="dialogId"
        [attr.aria-label]="dialogLabel()"
      >
        <ng-container [ngTemplateOutlet]="headerTemplate() ?? null" />

        <frame-calendar
          [mode]="mode()"
          [captionLayout]="captionLayout()"
          [numberOfMonths]="numberOfMonths()"
          [firstDayOfWeek]="firstDayOfWeek()"
          [locale]="locale()"
          [timeZone]="timeZone()"
          [dir]="dir()"
          [fromYear]="fromYear()"
          [toYear]="toYear()"
          [showOutsideDays]="showOutsideDays()"
          [showWeekNumber]="showWeekNumber()"
          [disabled]="disabled()"
          [disabledDates]="disabledDates()"
          [dateLabels]="dateLabels()"
          [disabledMatcher]="disabledMatcher()"
          [cellTemplate]="cellTemplate()"
          [previousMonthTemplate]="previousMonthTemplate()"
          [nextMonthTemplate]="nextMonthTemplate()"
          [previousMonthLabel]="previousMonthLabel()"
          [nextMonthLabel]="nextMonthLabel()"
          [month]="month()"
          [selected]="calendarValue()"
          (selectedChange)="selectCalendarValue($any($event))"
          (monthChange)="monthChange.emit($event)"
        />

        @if (showTime() && mode() === 'single') {
          <label class="frame-date-picker__time">
            <span class="frame-date-picker__time-label">{{ timeLabel() }}</span>
            <input
              class="frame-date-picker__time-input"
              type="time"
              [disabled]="disabled() || !singleDate()"
              [value]="timeValue()"
              (change)="setTime($any($event.target).value)"
            />
          </label>
        }

        @if (presets().length) {
          <div class="frame-date-picker__presets" role="group" [attr.aria-label]="presetsLabel">
            @for (preset of presets(); track preset.label) {
              <button class="frame-date-picker__preset" type="button" [disabled]="disabled()" (click)="selectPreset(preset)">
                {{ preset.label }}
              </button>
            }
          </div>
        }

        <ng-container [ngTemplateOutlet]="footerTemplate() ?? null" />
      </div>
    </ng-template>
  `,
})
export class FrDatePicker extends FrControlValueAccessor<FrDatePickerValue> {
  readonly mode = input<FrCalendarMode>('single');
  readonly captionLayout = input<FrCalendarCaptionLayout>('dropdown');
  readonly numberOfMonths = input(1);
  /** 0 is Sunday. Follows the locale by default. */
  readonly firstDayOfWeek = input<number | null>(null);
  readonly locale = input(inject(LOCALE_ID));
  readonly timeZone = input<string | undefined>(undefined);
  readonly dir = input<'ltr' | 'rtl'>('ltr');
  readonly fromYear = input(new Date().getFullYear() - 100);
  readonly toYear = input(new Date().getFullYear() + 20);
  readonly showOutsideDays = input(true, { transform: booleanAttribute });
  readonly showWeekNumber = input(false, { transform: booleanAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });
  readonly editable = input(false, { transform: booleanAttribute });
  readonly readonlyInput = input(false, { transform: booleanAttribute });
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  readonly debugVisible = input(false, { transform: booleanAttribute });
  readonly showTime = input(false, { transform: booleanAttribute });
  readonly placeholder = input(inject(FRAME_UI_CONFIG).labels.datePlaceholder);
  readonly dialogLabel = input(inject(FRAME_UI_CONFIG).labels.chooseDate);
  readonly icon = input<string | null>(null);
  readonly disabledDates = input<Date[]>([]);
  readonly dateLabels = input<Record<string, string>>({});
  readonly disabledMatcher = input<FrCalendarDisabledMatcher | null>(null);
  readonly cellTemplate = input<TemplateRef<FrCalendarCellContext> | null>(null);
  readonly previousMonthTemplate = input<TemplateRef<unknown> | null>(null);
  readonly nextMonthTemplate = input<TemplateRef<unknown> | null>(null);
  readonly previousMonthLabel = input(inject(FRAME_UI_CONFIG).labels.previousMonth);
  readonly nextMonthLabel = input(inject(FRAME_UI_CONFIG).labels.nextMonth);
  readonly headerTemplate = input<TemplateRef<unknown> | null>(null);
  readonly footerTemplate = input<TemplateRef<unknown> | null>(null);
  readonly month = input<Date | null | undefined>(undefined);
  readonly presets = input<FrDatePickerPreset[]>([]);
  readonly formatter = input<FrDatePickerFormatter>(defaultFormatter);
  readonly parser = input<FrDatePickerParser>(defaultParser);
  readonly timeLabel = input(inject(FRAME_UI_CONFIG).labels.time);
  protected readonly dialogId = `frame-date-picker-dialog-${nextDialogId++}`;

  /** Id for the inner button or input, so a `<label for>` can point at it. */
  readonly inputId = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  readonly openChange = output<boolean>();
  readonly monthChange = output<Date>();

  readonly calendar = viewChild(FrCalendar);
  private readonly document = inject(DOCUMENT);
  private readonly overlay = viewChild(CdkConnectedOverlay);
  private readonly trigger = viewChild<ElementRef<HTMLElement>>('trigger');
  private focusCalendarOnAttach = false;
  protected readonly presetsLabel = inject(FRAME_UI_CONFIG).labels.datePresets;
  readonly positions = POSITIONS;
  readonly isOpen = signal(false);
  readonly overlaySide = signal<'bottom' | 'top'>('bottom');
  readonly value = model<FrDatePickerValue>(null);
  readonly inputDraft = signal<string | null>(null);

  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  readonly invalid = computed(() => this.showInvalid(this.invalidInput()));
  readonly hasValue = computed(() => hasValue(this.calendarValue(), this.mode()));
  readonly displayValue = computed(() => this.formatter()(this.calendarValue(), this.locale()));
  readonly inputValue = computed(() => this.inputDraft() ?? this.displayValue());
  readonly calendarValue = computed(() => normalizeValue(this.value(), this.mode()));
  readonly singleDate = computed(() => {
    const value = this.calendarValue();
    return value instanceof Date ? value : null;
  });
  readonly timeValue = computed(() => {
    const date = this.singleDate();
    return date ? `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}` : '';
  });

  constructor() {
    super();
    queueMicrotask(() => {
      if (this.debugVisible()) {
        this.open();
      }
    });
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.disabled() || this.isOpen()) {
      return;
    }

    this.isOpen.set(true);
    this.openChange.emit(true);
  }

  close(): void {
    if (this.debugVisible() || !this.isOpen()) {
      return;
    }

    const focusInside = this.overlay()?.overlayRef?.overlayElement?.contains(
      this.document.activeElement,
    );

    this.isOpen.set(false);
    this.openChange.emit(false);
    this.inputDraft.set(null);
    this.markAsTouched();

    if (focusInside) {
      this.trigger()?.nativeElement.focus();
    }
  }

  clear(): void {
    this.commitValue(this.mode() === 'range' ? { from: null, to: null } : null);
  }

  selectPreset(preset: FrDatePickerPreset): void {
    if (this.disabled()) {
      return;
    }

    const next = typeof preset.value === 'function' ? preset.value() : preset.value;
    this.commitValue(normalizeValue(next, this.mode()));

    if (this.closeOnSelect() && isCompleteValue(this.calendarValue(), this.mode())) {
      this.close();
    }
  }

  selectCalendarValue(value: FrDatePickerValue): void {
    const previous = this.singleDate();
    // Preserve the existing time when a calendar click only changes the date portion.
    const next = this.showTime() && value instanceof Date && previous ? mergeTime(value, previous) : value;

    this.commitValue(normalizeValue(next, this.mode()));

    if (this.closeOnSelect() && isCompleteValue(this.calendarValue(), this.mode())) {
      this.close();
    }
  }

  setTime(value: string): void {
    const date = this.singleDate();

    if (!date || !value) {
      return;
    }

    const [hours, minutes] = value.split(':').map(Number);
    const next = new Date(date);
    next.setHours(hours || 0, minutes || 0, 0, 0);
    this.commitValue(next);
  }

  handleInput(value: string): void {
    this.inputDraft.set(value);

    if (!value.trim()) {
      this.commitValue(this.mode() === 'range' ? { from: null, to: null } : null);
    }
  }

  commitInput(value: string): void {
    const parsed = this.parser()(value, this.locale());

    if (parsed !== undefined) {
      this.commitValue(normalizeValue(parsed, this.mode()));
    }

    this.inputDraft.set(null);
  }

  handleTriggerKeydown(event: KeyboardEvent): void {
    if (this.editable()) {
      // Space types and Enter commits the text through the native change event.
      if (event.key === ' ' || event.key === 'Enter') {
        return;
      }

      if (event.key === 'Tab' && this.isOpen()) {
        const draft = this.inputDraft();

        if (draft !== null) {
          this.commitInput(draft);
        }

        this.close();
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();

        if (this.isOpen()) {
          this.focusCalendar();
        } else {
          this.focusCalendarOnAttach = true;
          this.open();
        }

        return;
      }
    }

    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.open();
    }

    if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      // The Escape is used up here; a surrounding modal must stay open.
      event.stopPropagation();
      this.close();
    }
  }

  handlePositionChange(event: ConnectedOverlayPositionChange): void {
    this.overlaySide.set(event.connectionPair.overlayY === 'bottom' ? 'top' : 'bottom');
  }

  protected handleAttach(): void {
    // Moving focus would interrupt typing in the editable input.
    if (!this.editable() || this.focusCalendarOnAttach) {
      this.focusCalendar();
    }

    this.focusCalendarOnAttach = false;
  }

  protected handleDetach(): void {
    // Still open means the overlay closed itself on Escape, so the focused day is already gone.
    if (this.isOpen() && !this.debugVisible()) {
      this.close();
      this.trigger()?.nativeElement.focus();
    }
  }

  focusCalendar(): void {
    this.calendar()?.focusActiveDate();
  }

  overlayPanelClasses(): string[] {
    return ['frame-date-picker-overlay', `frame-date-picker-overlay--${this.overlaySide()}`];
  }

  protected setViewValue(value: FrDatePickerValue): void {
    this.value.set(value);
    this.inputDraft.set(null);
  }

  private commitValue(value: FrDatePickerValue): void {
    this.value.set(value);
    this.inputDraft.set(null);
    this.notifyValueChange(value);
    this.markAsTouched();
  }
}

function normalizeValue(value: FrDatePickerValue | undefined, mode: FrCalendarMode): FrDatePickerValue {
  if (!value) {
    return mode === 'range' ? { from: null, to: null } : null;
  }

  // Normalize across modes so form writes, presets, and calendar selections share one shape.
  if (mode === 'range') {
    if (isRange(value)) {
      return {
        from: value.from ? cloneDateWithTime(value.from) : null,
        to: value.to ? cloneDateWithTime(value.to) : null,
      };
    }

    return { from: cloneDateWithTime(value), to: null };
  }

  return value instanceof Date ? cloneDateWithTime(value) : value.from ? cloneDateWithTime(value.from) : null;
}

function defaultFormatter(value: FrDatePickerValue, locale: string): string {
  if (!value) {
    return '';
  }

  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

  if (value instanceof Date) {
    return formatter.format(value);
  }

  if (value.from && value.to) {
    return `${formatter.format(value.from)} - ${formatter.format(value.to)}`;
  }

  return value.from ? formatter.format(value.from) : '';
}

/** Reads ISO dates, numbers in the order of the locale, and month names. */
function defaultParser(value: string, locale: string): FrDatePickerValue | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const numbers: string[] = trimmed.match(/\d+/g) ?? [];
  const words: string[] = trimmed.toLocaleLowerCase(locale).match(/\p{L}+/gu) ?? [];
  const month = monthNames(locale).findIndex((names) => names.some((name) => words.includes(name)));

  if (month >= 0 && numbers.length === 2) {
    const [day, year] = numbers[0].length === 4 ? [numbers[1], numbers[0]] : numbers;
    return createDate(year, month + 1, day);
  }

  if (month < 0 && numbers.length === 3) {
    const order = numbers[0].length === 4 ? ['year', 'month', 'day'] : dateOrder(locale);
    const part = (type: string) => numbers[order.indexOf(type)];

    return createDate(part('year'), Number(part('month')), part('day'));
  }

  // `Date` reads plain numbers the American way, whatever the locale is.
  if (words.length === 0) {
    return undefined;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function dateOrder(locale: string): string[] {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'short' })
    .formatToParts(new Date(2026, 0, 2))
    .map((part) => part.type)
    .filter((type) => type === 'day' || type === 'month' || type === 'year');
}

function monthNames(locale: string): string[][] {
  const formats = [
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }),
    new Intl.DateTimeFormat(locale, { dateStyle: 'long' }),
    new Intl.DateTimeFormat(locale, { month: 'short' }),
  ];

  return Array.from({ length: 12 }, (_, month) =>
    formats.flatMap((format) =>
      format
        .formatToParts(new Date(2026, month, 1))
        .filter((part) => part.type === 'month' && !/\d/.test(part.value))
        .flatMap((part) => part.value.toLocaleLowerCase(locale).match(/\p{L}+/gu) ?? []),
    ),
  );
}

/** Undefined for days that do not exist, which `Date` would silently move to the next month. */
function createDate(yearText: string, month: number, dayText: string): Date | undefined {
  const day = Number(dayText);
  // Same rule browsers use for two digits: 49 is 2049, 50 is 1950.
  const year = Number(yearText) + (yearText.length > 2 ? 0 : Number(yearText) < 50 ? 2000 : 1900);
  const date = new Date(year, month - 1, day);

  return date.getMonth() === month - 1 && date.getDate() === day ? date : undefined;
}

function isRange(value: unknown): value is FrCalendarDateRange {
  return !!value && typeof value === 'object' && ('from' in value || 'to' in value);
}

function hasValue(value: FrDatePickerValue, mode: FrCalendarMode): boolean {
  if (mode === 'range' && isRange(value)) {
    return !!value.from || !!value.to;
  }

  return value instanceof Date;
}

function isCompleteValue(value: FrDatePickerValue, mode: FrCalendarMode): boolean {
  if (mode === 'range' && isRange(value)) {
    return !!value.from && !!value.to;
  }

  return value instanceof Date;
}

function cloneDateWithTime(date: Date): Date {
  return new Date(date.getTime());
}

function mergeTime(date: Date, timeSource: Date): Date {
  const next = new Date(date);
  next.setHours(timeSource.getHours(), timeSource.getMinutes(), timeSource.getSeconds(), timeSource.getMilliseconds());
  return next;
}


