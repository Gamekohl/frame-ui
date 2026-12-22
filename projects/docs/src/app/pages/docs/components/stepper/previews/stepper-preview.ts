import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrStepperModule } from '@frame-ui-ng/components/stepper';

export type StepperPreviewMode = 'basic' | 'invalid' | 'linear' | 'vertical';

export type StepperPreviewConfig = {
  mode: StepperPreviewMode;
};

@Component({
  selector: 'docs-stepper-preview',
  host: {
    class: 'block w-full',
  },
  imports: [FrButtonModule, FrStepperModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('basic') {
        <div frStepper #stepper="frStepper" [(step)]="step">
          <ol frStepperList aria-label="Checkout">
            <li frStep>Address</li>
            <li frStep>Payment</li>
            <li frStep>Review</li>
          </ol>

          <section [frStepPanel]="0">Where should we send your order?</section>
          <section [frStepPanel]="1">How would you like to pay?</section>
          <section [frStepPanel]="2">Check everything once more.</section>

          <div class="stepper-actions">
            <button
              frButton
              appearance="outline"
              type="button"
              [disabled]="stepper.isFirst()"
              (click)="stepper.previous()"
            >
              Back
            </button>
            <button frButton type="button" [disabled]="stepper.isLast()" (click)="stepper.next()">
              Next
            </button>
          </div>
        </div>
      }

      @case ('linear') {
        <div frStepper linear #stepper="frStepper">
          <ol frStepperList aria-label="Setup">
            <li frStep>Workspace</li>
            <li frStep>Members</li>
            <li frStep>Billing</li>
          </ol>
          <div class="stepper-actions">
            <button frButton type="button" [disabled]="stepper.isLast()" (click)="stepper.next()">
              Continue
            </button>
          </div>
        </div>
      }

      @case ('vertical') {
        <div frStepper orientation="vertical">
          <ol frStepperList aria-label="Release">
            <li frStep>Build <span frStepDescription>Packages and docs</span></li>
            <li frStep>Test <span frStepDescription>Units and accessibility</span></li>
            <li frStep>Publish <span frStepDescription>npm and changelog</span></li>
          </ol>
          <div>
            <section [frStepPanel]="0">All packages are built from one commit.</section>
            <section [frStepPanel]="1">Every package is tested before it goes out.</section>
            <section [frStepPanel]="2">The changelog is published with the packages.</section>
          </div>
        </div>
      }

      @case ('invalid') {
        <div frStepper [step]="2">
          <ol frStepperList aria-label="Application">
            <li frStep>Profile</li>
            <li frStep invalid>Documents</li>
            <li frStep>Submit</li>
          </ol>
        </div>
      }
    }
  `,
  styles: `
    .stepper-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }
  `,
})
export class DocsStepperPreviewComponent {
  readonly config = input.required<StepperPreviewConfig>();

  protected readonly step = signal(1);
}
