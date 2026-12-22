import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { FrControlValueAccessor, provideDsValueAccessor } from '@frame-ui-ng/components/forms';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';
import { clampNumber } from '@frame-ui-ng/components/utils';

function optionalNumber(value: unknown): number | undefined {
  return value === null || value === undefined || value === '' ? undefined : numberAttribute(value);
}

/** Number field with buttons to step up and down. An empty field has the value null. */
@Component({
  selector: 'frame-number-input',
  exportAs: 'frNumberInput',
  providers: [provideDsValueAccessor(FrNumberInput)],
  host: {
    class: 'frame-number-input',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame-input-group">
      <button
        class="frame-number-input__step"
        type="button"
        tabindex="-1"
        [attr.aria-label]="labels.decrease"
        [disabled]="disabled() || readonlyInput() || atMin()"
        (click)="step(-1)"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M5 12h14"></path>
        </svg>
      </button>
      <input
        #field
        class="frame-input frame-input-group__input frame-number-input__field"
        type="number"
        [attr.value]="value()"
        [attr.id]="inputId()"
        [attr.min]="min()"
        [attr.max]="max()"
        [attr.step]="stepInput()"
        [attr.placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="ariaDescribedby()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [disabled]="disabled()"
        [readOnly]="readonlyInput()"
        (input)="commit()"
        (change)="handleChange()"
        (blur)="markAsTouched()"
      />
      <button
        class="frame-number-input__step"
        type="button"
        tabindex="-1"
        [attr.aria-label]="labels.increase"
        [disabled]="disabled() || readonlyInput() || atMax()"
        (click)="step(1)"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M5 12h14"></path>
          <path d="M12 5v14"></path>
        </svg>
      </button>
    </div>
  `,
})
export class FrNumberInput extends FrControlValueAccessor<number | null> {
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly labels = inject(FRAME_UI_CONFIG).labels;

  readonly value = model<number | null>(null);
  readonly min = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly stepInput = input(1, { alias: 'step', transform: numberAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });
  readonly readonlyInput = input(false, { alias: 'readonly', transform: booleanAttribute });
  readonly placeholder = input<string | null>(null);
  /** Id for the inner input, so a `<label for>` can point at it. */
  readonly inputId = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  readonly invalid = computed(() => this.showInvalid(this.invalidInput()));
  protected readonly atMin = computed(
    () => (this.value() ?? Infinity) <= (this.min() ?? -Infinity),
  );
  protected readonly atMax = computed(
    () => (this.value() ?? -Infinity) >= (this.max() ?? Infinity),
  );

  constructor() {
    super();

    // A template binding would also write while the user types and swallow half-typed numbers like "1.".
    afterRenderEffect(() => {
      const value = this.value();
      const field = this.field().nativeElement;

      if (value !== readNumber(field)) {
        field.value = value === null ? '' : String(value);
      }
    });
  }

  protected step(direction: 1 | -1): void {
    const field = this.field().nativeElement;

    // The browser keeps to min, max, and step, and avoids sums like 0.30000000000000004.
    if (direction > 0) {
      field.stepUp();
    } else {
      field.stepDown();
    }

    this.commit();
    this.markAsTouched();
  }

  protected commit(): void {
    const value = readNumber(this.field().nativeElement);

    if (value !== this.value()) {
      this.value.set(value);
      this.notifyValueChange(value);
    }
  }

  protected handleChange(): void {
    const field = this.field().nativeElement;
    const value = readNumber(field);

    // Only now, because "1" on the way to "15" may be below the minimum.
    if (value !== null) {
      field.value = String(clampNumber(value, this.min() ?? -Infinity, this.max() ?? Infinity));
    } else {
      field.value = '';
    }

    this.commit();
  }

  protected setViewValue(value: number | null): void {
    this.value.set(value);
  }
}

function readNumber(field: HTMLInputElement): number | null {
  return Number.isNaN(field.valueAsNumber) ? null : field.valueAsNumber;
}
