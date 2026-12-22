import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrInputOtpModule } from '@frame-ui-ng/components/input-otp';

export interface TwoFactorValue {
  code: string;
  /** `app` for a code from the authenticator app, `recovery` for a saved recovery code. */
  type: 'app' | 'recovery';
}

/**
 * Second step of the sign-in. The code is sent as soon as it is complete. Set `pending` while the
 * check runs and `error` when the code is wrong; the field then empties for the next try.
 */
@Component({
  selector: 'app-two-factor',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrFieldModule,
    FrInputModule,
    FrInputOtpModule,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-h-dvh place-items-center bg-background p-4' },
  template: `
    <main frCard class="w-full max-w-sm">
      <div frCardContent class="grid gap-6 py-2">
        <div class="grid gap-1.5">
          <h1 id="two-factor-title" class="text-2xl font-semibold tracking-tight">
            Confirm it is you
          </h1>
          <p id="two-factor-hint" class="text-sm text-muted-foreground">
            @if (type() === 'app') {
              Enter the 6-digit code from your authenticator app.
            } @else {
              Enter one of the recovery codes you saved. Each code works once.
            }
          </p>
        </div>

        @if (error(); as message) {
          <div frAlert variant="destructive">
            <p frAlertDescription>{{ message }}</p>
          </div>
        }

        <form class="grid gap-4" [formGroup]="form" (ngSubmit)="submit()">
          @if (type() === 'app') {
            <frame-input-otp
              class="justify-self-center"
              formControlName="code"
              aria-labelledby="two-factor-title"
              aria-describedby="two-factor-hint"
              (complete)="submit()"
            >
              @for (group of slots; track $index) {
                @if ($index) {
                  <div frInputOtpSeparator></div>
                }
                <div frInputOtpGroup>
                  @for (index of group; track index) {
                    <div frInputOtpSlot [index]="index"></div>
                  }
                </div>
              }
            </frame-input-otp>
          } @else {
            <div frField>
              <label frFieldLabel>Recovery code</label>
              <div frFieldContent>
                <input
                  frInput
                  type="text"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  formControlName="code"
                />
              </div>
            </div>
          }

          <button frButton type="submit" class="w-full" [loading]="pending()">
            <span frButtonLabel>Continue</span>
          </button>
        </form>

        <button frButton appearance="ghost" type="button" class="w-full" (click)="switchType()">
          <span frButtonLabel>
            {{ type() === 'app' ? 'Use a recovery code' : 'Use the authenticator app' }}
          </span>
        </button>
      </div>
    </main>
  `,
})
export class TwoFactor {
  readonly pending = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<TwoFactorValue>();

  protected readonly slots = [
    [0, 1, 2],
    [3, 4, 5],
  ];
  protected readonly type = signal<TwoFactorValue['type']>('app');
  protected readonly form = inject(NonNullableFormBuilder).group({
    code: ['', Validators.required],
  });
  private readonly rejected = computed(() => !this.pending() && this.error() !== null);

  constructor() {
    effect(() => {
      if (this.rejected()) {
        untracked(() => this.form.reset());
      }
    });
  }

  protected switchType(): void {
    this.type.update((type) => (type === 'app' ? 'recovery' : 'app'));
    this.form.reset();
  }

  protected submit(): void {
    const code = this.form.getRawValue().code.trim();
    const type = this.type();

    if (code.length < (type === 'app' ? 6 : 1)) {
      this.form.markAllAsTouched();
      this.form.controls.code.setErrors({ incomplete: true });
    } else if (!this.pending()) {
      this.submitted.emit({ code, type });
    }
  }
}
