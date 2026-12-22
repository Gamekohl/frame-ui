import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrNumberInputModule } from '@frame-ui-ng/components/number-input';

export type NumberInputPreviewMode = 'basic' | 'decimals' | 'disabled' | 'forms';

export type NumberInputPreviewConfig = {
  mode: NumberInputPreviewMode;
};

@Component({
  selector: 'docs-number-input-preview',
  host: {
    class: 'block w-full',
  },
  imports: [FrFieldModule, FrNumberInputModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('basic') {
        <div frField class="number-field">
          <label frFieldLabel>Seats</label>
          <frame-number-input [min]="1" [max]="50" [(value)]="seats" />
          <p frFieldDescription>Between 1 and 50.</p>
        </div>
      }

      @case ('decimals') {
        <div class="number-field">
          <frame-number-input
            aria-label="Weight in kilograms"
            [min]="0"
            [step]="0.1"
            [(value)]="weight"
          />
        </div>
      }

      @case ('forms') {
        <div frField class="number-field">
          <label frFieldLabel>Quantity</label>
          <frame-number-input placeholder="0" [min]="1" [formControl]="quantity" />
          @if (quantity.touched && quantity.invalid) {
            <p frFieldError>Enter a quantity.</p>
          }
        </div>
      }

      @case ('disabled') {
        <div class="number-field">
          <frame-number-input aria-label="Seats" disabled [value]="3" />
        </div>
      }
    }
  `,
  styles: `
    .number-field {
      width: min(100%, 16rem);
      margin-inline: auto;
    }
  `,
})
export class DocsNumberInputPreviewComponent {
  readonly config = input.required<NumberInputPreviewConfig>();

  protected readonly seats = signal<number | null>(5);
  protected readonly weight = signal<number | null>(1.5);
  protected readonly quantity = new FormControl<number | null>(null, Validators.required);
}
