import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrCheckboxModule } from '@frame-ui-ng/components/checkbox';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';

export interface SignupValue {
  name: string;
  email: string;
  password: string;
}

/**
 * Registration page. Send the request on `submitted`, set `pending` while it runs and `error` when
 * it fails.
 */
@Component({
  selector: 'app-signup',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrCheckboxModule,
    FrFieldModule,
    FrInputModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-h-dvh place-items-center bg-background p-4' },
  template: `
    <main frCard class="w-full max-w-sm">
      <div frCardContent class="grid gap-6 py-2">
        <div class="grid gap-1.5">
          <h1 class="text-2xl font-semibold tracking-tight">Create your account</h1>
          <p class="text-sm text-muted-foreground">You can invite your team in the next step.</p>
        </div>

        @if (error(); as message) {
          <div frAlert variant="destructive">
            <p frAlertDescription>{{ message }}</p>
          </div>
        }

        <form class="grid gap-4" [formGroup]="form" (ngSubmit)="submit()">
          <div frField>
            <label frFieldLabel>Name</label>
            <div frFieldContent>
              <input frInput type="text" autocomplete="name" formControlName="name" />
            </div>
            @if (form.controls.name.touched && form.controls.name.invalid) {
              <p frFieldError>Enter your name.</p>
            }
          </div>

          <div frField>
            <label frFieldLabel>Work email</label>
            <div frFieldContent>
              <input frInput type="email" autocomplete="username" formControlName="email" />
            </div>
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <p frFieldError>Enter a valid email address.</p>
            }
          </div>

          <div frField>
            <label frFieldLabel>Password</label>
            <div frFieldContent>
              <input
                frInput
                type="password"
                autocomplete="new-password"
                formControlName="password"
              />
            </div>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <p frFieldError>Use at least {{ minPasswordLength }} characters.</p>
            } @else {
              <p frFieldDescription>At least {{ minPasswordLength }} characters.</p>
            }
          </div>

          <div class="grid gap-1.5">
            <div class="flex items-start gap-3 text-sm">
              <input
                frCheckbox
                id="signup-terms"
                type="checkbox"
                class="mt-0.5"
                formControlName="acceptedTerms"
                [attr.aria-describedby]="showTermsError() ? 'signup-terms-error' : null"
              />
              <label for="signup-terms">
                I agree to the
                <a class="underline underline-offset-4" routerLink="/terms">terms</a> and the
                <a class="underline underline-offset-4" routerLink="/privacy">privacy policy</a>.
              </label>
            </div>
            @if (showTermsError()) {
              <p id="signup-terms-error" class="text-sm text-destructive">
                Agree to the terms to continue.
              </p>
            }
          </div>

          <button frButton type="submit" class="w-full" [loading]="pending()">
            <span frButtonLabel>Create account</span>
          </button>
        </form>

        <p class="text-center text-sm text-muted-foreground">
          Already registered?
          <a class="text-foreground underline underline-offset-4" routerLink="/login">Sign in</a>
        </p>
      </div>
    </main>
  `,
})
export class Signup {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly pending = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<SignupValue>();

  protected readonly minPasswordLength = 12;
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(this.minPasswordLength)]],
    acceptedTerms: [false, Validators.requiredTrue],
  });

  protected showTermsError(): boolean {
    const { acceptedTerms } = this.form.controls;

    return acceptedTerms.touched && acceptedTerms.invalid;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.querySelector<HTMLElement>('input.ng-invalid')?.focus();
    } else if (!this.pending()) {
      const { name, email, password } = this.form.getRawValue();

      this.submitted.emit({ name: name.trim(), email, password });
    }
  }
}
