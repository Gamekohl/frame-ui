import {
  DestroyRef,
  Directive,
  Injector,
  OnInit,
  Type,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';

export function provideDsValueAccessor(type: Type<ControlValueAccessor>) {
  return {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => type),
    multi: true,
  };
}

/** Base ControlValueAccessor implementation for FrameUI form controls. */
@Directive()
export abstract class FrControlValueAccessor<T> implements ControlValueAccessor, OnInit {
  private readonly injector = inject(Injector);
  private readonly FrControlDestroyRef = inject(DestroyRef);
  private readonly disabledFromForms = signal(false);
  private readonly controlStateVersion = signal(0);
  protected ngControl: NgControl | null = null;
  private controlEvents: { unsubscribe(): void } | null = null;
  private onChange: (value: T) => void = () => {};
  private onTouched: () => void = () => {};

  /** Filled by signal forms (`[formField]`); keeps pristine controls from showing as invalid. */
  readonly touched = input<boolean | undefined>(undefined);

  protected readonly formDisabled = computed(() => this.disabledFromForms());
  protected readonly formInvalid = computed(() => {
    this.controlStateVersion();

    if (!this.ngControl) {
      return false;
    }

    return !!(this.ngControl.invalid && (this.ngControl.touched || this.ngControl.dirty));
  });

  constructor() {
    this.FrControlDestroyRef.onDestroy(() => this.controlEvents?.unsubscribe());
  }

  ngOnInit(): void {
    this.ngControl ??= this.injector.get(NgControl, null);

    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
      this.refreshControlState();
    }
  }

  writeValue(value: T): void {
    this.setViewValue(value);
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
    this.ngControl ??= this.injector.get(NgControl, null);
    // Angular calls this whenever a control is attached, so swapped controls are followed too.
    this.controlEvents?.unsubscribe();
    this.controlEvents =
      this.ngControl?.control?.events?.subscribe(() => this.refreshControlState()) ?? null;
    this.refreshControlState();
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledFromForms.set(isDisabled);
  }

  protected notifyValueChange(value: T): void {
    this.onChange(value);
  }

  /** `[invalid]` set by hand always shows; signal forms report it before the user has touched the field. */
  protected showInvalid(invalid: boolean): boolean {
    return (invalid && this.touched() !== false) || this.formInvalid();
  }

  protected markAsTouched(): void {
    this.onTouched();
    this.refreshControlState();
  }

  protected abstract setViewValue(value: T): void;

  private refreshControlState(): void {
    this.controlStateVersion.update((version) => version + 1);
  }
}

