import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
} from '@angular/core';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

export const FR_STEPPER_ORIENTATIONS = ['horizontal', 'vertical'] as const;

export type FrStepperOrientation = (typeof FR_STEPPER_ORIENTATIONS)[number];
export type FrStepState = 'completed' | 'current' | 'upcoming';

/** Root of a process with several steps. Holds the current step, counted from 0. */
@Directive({
  selector: '[frStepper], frame-stepper',
  exportAs: 'frStepper',
  host: {
    class: 'frame-stepper',
    '[attr.data-orientation]': 'orientation()',
  },
})
export class FrStepper {
  readonly step = model(0);
  readonly orientation = input<FrStepperOrientation>('horizontal');
  /** Steps ahead cannot be clicked, only `next()` leads there. */
  readonly linear = input(false, { transform: booleanAttribute });

  readonly steps = contentChildren(
    forwardRef(() => FrStep),
    { descendants: true },
  );
  readonly isFirst = computed(() => this.step() <= 0);
  readonly isLast = computed(() => this.step() >= this.steps().length - 1);

  next(): void {
    if (!this.isLast()) {
      this.step.update((step) => step + 1);
    }
  }

  previous(): void {
    if (!this.isFirst()) {
      this.step.update((step) => step - 1);
    }
  }
}

/** Ordered list of the steps. */
@Directive({
  selector: 'ol[frStepperList]',
  host: {
    class: 'frame-stepper__list',
    // Safari drops the list role from lists without markers.
    role: 'list',
  },
})
export class FrStepperList {}

/** One step with its number, or a check mark once it is done. */
@Component({
  selector: 'li[frStep]',
  host: {
    class: 'frame-stepper__step',
    '[attr.data-state]': 'state()',
    '[attr.data-invalid]': 'invalid() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      class="frame-stepper__trigger"
      type="button"
      [attr.aria-current]="state() === 'current' ? 'step' : null"
      [disabled]="disabled() || (stepper.linear() && state() === 'upcoming')"
      (click)="stepper.step.set(index())"
    >
      <span class="frame-stepper__indicator">
        @if (invalid() && config.errorMarker) {
          <span aria-hidden="true">!</span>
        } @else if (state() === 'completed' && !invalid()) {
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m5 12 5 5L20 7"></path>
          </svg>
        } @else {
          {{ index() + 1 }}
        }
      </span>
      <span class="frame-stepper__label"><ng-content /></span>
      @if (status(); as text) {
        <span class="frame-stepper__status">{{ text }}</span>
      }
    </button>
  `,
})
export class FrStep {
  protected readonly stepper = inject(FrStepper);
  protected readonly config = inject(FRAME_UI_CONFIG);

  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });

  readonly index = computed(() => this.stepper.steps().indexOf(this));
  readonly state = computed<FrStepState>(() => {
    const current = this.stepper.step();

    return this.index() < current ? 'completed' : this.index() === current ? 'current' : 'upcoming';
  });
  /** Visible for an invalid step. Otherwise it says what sighted users see from the icon. */
  protected readonly status = computed(() =>
    this.invalid()
      ? this.config.labels.invalidStep
      : this.state() === 'completed'
        ? this.config.labels.completed
        : null,
  );
}

/** Second line below the title of a step. */
@Directive({
  selector: '[frStepDescription]',
  host: {
    class: 'frame-stepper__description',
  },
})
export class FrStepDescription {}

/** Content of one step. The others stay in the page, so their form fields keep their values. */
@Directive({
  selector: '[frStepPanel]',
  host: {
    class: 'frame-stepper__panel',
    '[attr.hidden]': 'stepper.step() === index() ? null : ""',
  },
})
export class FrStepPanel {
  protected readonly stepper = inject(FrStepper);

  readonly index = input.required<number, unknown>({
    alias: 'frStepPanel',
    transform: numberAttribute,
  });
}
