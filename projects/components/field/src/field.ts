import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';

// The element inside a field that takes focus, across native inputs and FrameUI controls.
const FIELD_CONTROLS =
  'input:not([type=hidden]), textarea, select, .frame-select__trigger, .frame-date-picker__trigger, .frame-combobox__trigger';

let nextFieldId = 0;

function ensureId(element: HTMLElement): string {
  return (element.id ||= `frame-field-${nextFieldId++}`);
}

export const FR_FIELD_LEGEND_VARIANTS = ['legend', 'label'] as const;
export const FR_FIELD_ORIENTATIONS = ['vertical', 'horizontal'] as const;

export type FrFieldLegendVariant = (typeof FR_FIELD_LEGEND_VARIANTS)[number];
export type FrFieldOrientation = (typeof FR_FIELD_ORIENTATIONS)[number];
export type FrFieldErrorLike = string | { message?: string | null } | null | undefined;

/** Fieldset wrapper for related form fields. */
@Directive({
  selector: 'fieldset[frFieldSet], frame-field-set',
  host: {
    class: 'frame-field-set',
  },
})
export class FrFieldSet {}

/** Legend slot for field. */
@Directive({
  selector: 'legend[frFieldLegend], frame-field-legend',
  host: {
    class: 'frame-field-legend',
    '[attr.data-variant]': 'variant()',
  },
})
export class FrFieldLegend {
  readonly variant = input<FrFieldLegendVariant>('legend');
}

/** Group slot for field. */
@Directive({
  selector: '[frFieldGroup], frame-field-group',
  host: {
    class: 'frame-field-group',
  },
})
export class FrFieldGroup {}

/**
 * Form field row with orientation and responsive layout.
 *
 * Connects its label, descriptions and errors with the control inside, and follows the control's
 * invalid and disabled state. Attributes you set yourself are never replaced.
 */
@Directive({
  selector: '[frField], frame-field',
  host: {
    class: 'frame-field',
    '[attr.data-orientation]': 'orientation() === "horizontal" ? orientation() : null',
    '[attr.data-disabled]': 'disabled() || controlsDisabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() || controlsInvalid() ? "" : null',
    role: 'group',
  },
})
export class FrField {
  readonly orientation = input<FrFieldOrientation>('vertical');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly labels = contentChildren(
    forwardRef(() => FrFieldLabel),
    { descendants: true, read: ElementRef<HTMLElement> },
  );
  private readonly descriptions = contentChildren(
    forwardRef(() => FrFieldDescription),
    { descendants: true, read: ElementRef<HTMLElement> },
  );
  private readonly errors = contentChildren(
    forwardRef(() => FrFieldError),
    { descendants: true, read: ElementRef<HTMLElement> },
  );
  private readonly controls = contentChildren(NgControl, { descendants: true });
  private readonly controlVersion = signal(0);
  private linkedDescription: string | null = null;

  protected readonly controlsInvalid = computed(() => {
    this.controlVersion();
    return this.controls().some((control) => control.invalid && (control.touched || control.dirty));
  });
  protected readonly controlsDisabled = computed(() => {
    this.controlVersion();
    const controls = this.controls();
    return controls.length > 0 && controls.every((control) => control.disabled);
  });

  constructor() {
    afterRenderEffect((onCleanup) => {
      // Signal forms have no `events`; their state is made of signals already.
      const subscriptions = this.controls().map((control) =>
        control.control?.events?.subscribe(() => this.refreshControls()),
      );
      this.refreshControls();
      onCleanup(() => subscriptions.forEach((subscription) => subscription?.unsubscribe()));
    });

    afterRenderEffect(() => this.linkControl());
  }

  private refreshControls(): void {
    this.controlVersion.update((version) => version + 1);
  }

  private linkControl(): void {
    this.controls();
    const label = this.labels()[0]?.nativeElement;
    const descriptions = [...this.descriptions(), ...this.errors()].map((ref) => ref.nativeElement);
    const candidates = this.host.querySelectorAll<HTMLElement>(FIELD_CONTROLS);

    // With several controls (range slider, checkbox list) only the author knows what belongs together.
    if (candidates.length !== 1) {
      return;
    }

    const control = candidates[0];

    if (label instanceof HTMLLabelElement && !label.htmlFor && !label.contains(control)) {
      label.htmlFor = ensureId(control);

      // A label replaces a button's content as its name, so the chosen date must be named too.
      const value = control.querySelector<HTMLElement>('.frame-date-picker__trigger-label');
      if (value && !control.hasAttribute('aria-label') && !control.hasAttribute('aria-labelledby')) {
        control.setAttribute('aria-labelledby', `${ensureId(label)} ${ensureId(value)}`);
      }
    }

    const current = control.getAttribute('aria-describedby');
    if (current !== null && current !== this.linkedDescription) {
      return;
    }

    this.linkedDescription = descriptions.length ? descriptions.map(ensureId).join(' ') : null;
    if (this.linkedDescription) {
      control.setAttribute('aria-describedby', this.linkedDescription);
    } else {
      control.removeAttribute('aria-describedby');
    }
  }
}

/** Content slot for field. */
@Directive({
  selector: '[frFieldContent], frame-field-content',
  host: {
    class: 'frame-field-content',
  },
})
export class FrFieldContent {}

/** Label slot for field. */
@Directive({
  selector: '[frFieldLabel], frame-field-label',
  host: {
    class: 'frame-field-label',
  },
})
export class FrFieldLabel {}

/** Description slot for field. */
@Directive({
  selector: '[frFieldDescription], frame-field-description',
  host: {
    class: 'frame-field-description',
  },
})
export class FrFieldDescription {}

/** Separator slot for field. */
@Directive({
  selector: '[frFieldSeparator], frame-field-separator',
  host: {
    class: 'frame-field-separator',
    role: 'separator',
  },
})
export class FrFieldSeparator {}

/** Error slot for field. */
@Component({
  selector: '[frFieldError], frame-field-error',
  host: {
    class: 'frame-field-error',
    'aria-live': 'polite',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message()) {
      <span>{{ message() }}</span>
    } @else {
      <ng-content />
    }
  `,
})
export class FrFieldError {
  readonly errors = input<FrFieldErrorLike>(undefined);

  message(): string {
    const error = this.errors();

    if (typeof error === 'string') {
      return error;
    }

    return error?.message ?? '';
  }
}
