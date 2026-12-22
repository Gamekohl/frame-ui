import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  InjectionToken,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { FrControlValueAccessor, provideDsValueAccessor } from '@frame-ui-ng/components/forms';
import { FrInput } from '@frame-ui-ng/components/input';
import { clampNumber } from '@frame-ui-ng/components/utils';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

export const FR_INPUT_OTP_PATTERN_DIGITS = /^[0-9]$/;
export const FR_INPUT_OTP_PATTERN_DIGITS_AND_CHARS = /^[a-zA-Z0-9]$/;

export type FrInputOtpPattern = RegExp | string | null;

type FrInputOtpController = {
  activeIndex: () => number;
  charAt: (index: number) => string;
  disabled: () => boolean;
  focus: (index?: number) => void;
  invalid: () => boolean;
};

const FR_INPUT_OTP_CONTROLLER = new InjectionToken<FrInputOtpController>('FrInputOtpController');

/** One-time-code input with grouped slots. */
@Component({
  selector: 'frame-input-otp',
  exportAs: 'frInputOtp',
  imports: [FrInput],
  providers: [
    provideDsValueAccessor(FrInputOtp),
    {
      provide: FR_INPUT_OTP_CONTROLLER,
      useExisting: FrInputOtp,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'frame-input-otp',
    role: 'group',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-complete]': 'isComplete() ? "" : null',
    '(click)': 'focus(activeIndex())',
  },
  template: `
    <input
      #nativeInput
      frInput
      class="frame-input-otp__native"
      type="text"
      inputmode="numeric"
      autocomplete="one-time-code"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      [attr.id]="inputId()"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-label]="ariaLabelledby() ? null : ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [disabled]="disabled()"
      [maxLength]="maxLength()"
      [value]="code()"
      (blur)="markTouched()"
      (focus)="syncActiveIndex()"
      (input)="handleNativeInput($any($event.target).value)"
      (keydown)="handleKeydown($event)"
      (paste)="handlePaste($event)"
      (select)="syncActiveIndex()"
      (click)="syncActiveIndex()"
    />

    <ng-content />
  `,
})
export class FrInputOtp extends FrControlValueAccessor<string> {
  private readonly nativeInput = viewChild<ElementRef<HTMLInputElement>>('nativeInput');

  readonly maxLength = input(6, { transform: numberAttribute });
  /** Characters accepted per slot. Not named `pattern`, because signal forms write their own rule there. */
  readonly charPattern = input<FrInputOtpPattern>(FR_INPUT_OTP_PATTERN_DIGITS);
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });
  readonly inputId = input<string | null>(null);
  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.oneTimePassword, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });
  readonly value = model<string | null>('');

  readonly complete = output<string>();

  /** The value reduced to what the slots can show. */
  protected readonly code = computed(() => this.sanitize(this.value() ?? ''));
  readonly activeIndex = signal(0);
  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  readonly invalid = computed(() => this.showInvalid(this.invalidInput()));
  readonly isComplete = computed(() => this.code().length >= this.maxLength());

  focus(index = this.activeIndex()): void {
    if (this.disabled()) {
      return;
    }

    const inputElement = this.nativeInput()?.nativeElement;

    if (!inputElement) {
      return;
    }

    const nextIndex = clampNumber(index, 0, this.maxLength());
    inputElement.focus();
    inputElement.setSelectionRange(nextIndex, nextIndex);
    this.activeIndex.set(nextIndex);
  }

  charAt(index: number): string {
    return this.code().at(index) ?? '';
  }

  handleNativeInput(rawValue: string): void {
    this.commitValue(this.sanitize(rawValue));
    this.syncActiveIndex();
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focus(this.activeIndex() - 1);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focus(this.activeIndex() + 1);
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      this.removeAt(this.activeIndex());
      return;
    }

    // Browser autofill dispatches keydown events without a key.
    if (event.key?.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.insertAt(event.key, this.activeIndex());
    }
  }

  handlePaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';

    if (!text) {
      return;
    }

    event.preventDefault();
    const next = this.replaceFrom(this.activeIndex(), this.sanitize(text));
    this.commitValue(next);
    this.focus(Math.min(next.length, this.maxLength()));
  }

  syncActiveIndex(): void {
    const inputElement = this.nativeInput()?.nativeElement;
    const index = inputElement?.selectionStart ?? this.code().length;
    this.activeIndex.set(clampNumber(index, 0, this.maxLength()));
  }

  markTouched(): void {
    this.markAsTouched();
  }

  protected setViewValue(value: string | null): void {
    this.value.set(value);
    this.activeIndex.set(this.code().length);
  }

  private insertAt(character: string, index: number): void {
    const sanitized = this.sanitize(character);

    if (!sanitized) {
      return;
    }

    const next = this.replaceFrom(index, sanitized.at(0) ?? '');
    this.commitValue(next);
    this.focus(Math.min(index + 1, this.maxLength()));
  }

  private removeAt(index: number): void {
    const value = this.code();
    const targetIndex = value.at(index) ? index : index - 1;

    if (targetIndex < 0) {
      return;
    }

    const next = `${value.slice(0, targetIndex)}${value.slice(targetIndex + 1)}`;
    this.commitValue(next);
    this.focus(targetIndex);
  }

  private replaceFrom(index: number, text: string): string {
    const value = this.code();
    const start = clampNumber(index, 0, this.maxLength());
    // The hidden input is the source of truth; visual slots are projections of this string.
    const next = `${value.slice(0, start)}${text}${value.slice(start + text.length)}`;

    return this.sanitize(next);
  }

  private commitValue(value: string): void {
    const next = this.sanitize(value);
    this.value.set(next);
    this.notifyValueChange(next);

    if (next.length >= this.maxLength()) {
      this.complete.emit(next);
    }
  }

  private sanitize(value: string): string {
    const matcher = toMatcher(this.charPattern());
    const characters = Array.from(value).filter((character) => matcher(character));

    return characters.slice(0, this.maxLength()).join('');
  }
}

/** Group slot for input otp. */
@Directive({
  selector: '[frInputOtpGroup], frame-input-otp-group',
  host: {
    class: 'frame-input-otp__group',
  },
})
export class FrInputOtpGroup {}

/** Input slot for one OTP character. */
@Component({
  selector: '[frInputOtpSlot], frame-input-otp-slot',
  imports: [NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'frame-input-otp__slot',
    role: 'presentation',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.data-filled]': 'filled() ? "" : null',
    '[attr.data-invalid]': 'root.invalid() ? "" : null',
    '[attr.data-disabled]': 'root.disabled() ? "" : null',
    '(click)': 'root.focus(index())',
  },
  template: `
    <span class="frame-input-otp__slot-char" [ngClass]="{ 'frame-input-otp__slot-char--empty': !filled() }">
      {{ char() || placeholder() }}
    </span>
  `,
})
export class FrInputOtpSlot {
  protected readonly root = inject(FR_INPUT_OTP_CONTROLLER);

  readonly index = input.required<number>();
  readonly placeholder = input('');

  readonly char = computed(() => this.root.charAt(this.index()));
  readonly filled = computed(() => !!this.char());
  readonly active = computed(() => this.root.activeIndex() === this.index());
}

/** Separator slot for input otp. */
@Directive({
  selector: '[frInputOtpSeparator], frame-input-otp-separator',
  host: {
    class: 'frame-input-otp__separator',
    role: 'separator',
    'aria-hidden': 'true',
  },
})
export class FrInputOtpSeparator {}

function toMatcher(pattern: FrInputOtpPattern): (character: string) => boolean {
  if (!pattern) {
    return () => true;
  }

  if (pattern instanceof RegExp) {
    return (character) => {
      pattern.lastIndex = 0;
      return pattern.test(character);
    };
  }

  const regex = new RegExp(pattern);
  return (character) => regex.test(character);
}


