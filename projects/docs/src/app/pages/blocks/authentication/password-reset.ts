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
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerMailCheck } from '@ng-icons/tabler-icons';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';

/**
 * Asks for the email and confirms that the link is on its way. Send the request on `submitted` and
 * set `sent` when it is done. The confirmation never says whether the account exists, so nobody can
 * use this page to look up addresses.
 */
@Component({
  selector: 'app-password-reset',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrFieldModule,
    FrInputModule,
    NgIcon,
    ReactiveFormsModule,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerMailCheck })],
  host: { class: 'grid min-h-dvh place-items-center bg-background p-4' },
  template: `
    <main frCard class="w-full max-w-sm">
      <div frCardContent class="grid gap-6 py-2">
        @if (error(); as message) {
          <div frAlert variant="destructive">
            <p frAlertDescription>{{ message }}</p>
          </div>
        }

        @if (sent()) {
          <div class="grid gap-3" role="status">
            <ng-icon name="tablerMailCheck" size="28" aria-hidden="true" />
            <h1 class="text-2xl font-semibold tracking-tight">Check your inbox</h1>
            <p class="text-sm leading-6 text-muted-foreground">
              If there is an account for
              <strong class="break-words text-foreground">{{ form.value.email }}</strong
              >, you will get an email with a link to set a new password.
            </p>
          </div>

          <div class="grid gap-2">
            <button
              frButton
              appearance="outline"
              type="button"
              class="w-full"
              [loading]="pending()"
              (click)="submit()"
            >
              <span frButtonLabel>Send again</span>
            </button>
            <button
              frButton
              appearance="ghost"
              type="button"
              class="w-full"
              (click)="emailChanged.emit()"
            >
              <span frButtonLabel>Use another email</span>
            </button>
          </div>
        } @else {
          <div class="grid gap-1.5">
            <h1 class="text-2xl font-semibold tracking-tight">Reset your password</h1>
            <p class="text-sm text-muted-foreground">
              We will email you a link to set a new one.
            </p>
          </div>

          <form class="grid gap-4" [formGroup]="form" (ngSubmit)="submit()">
            <div frField>
              <label frFieldLabel>Email</label>
              <div frFieldContent>
                <input frInput type="email" autocomplete="username" formControlName="email" />
              </div>
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <p frFieldError>Enter a valid email address.</p>
              }
            </div>

            <button frButton type="submit" class="w-full" [loading]="pending()">
              <span frButtonLabel>Send link</span>
            </button>
          </form>
        }

        <p class="text-center text-sm">
          <a class="underline underline-offset-4" routerLink="/login">Back to sign in</a>
        </p>
      </div>
    </main>
  `,
})
export class PasswordReset {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly pending = input(false);
  readonly error = input<string | null>(null);
  readonly sent = input(false);
  /** The email to send the link to. */
  readonly submitted = output<string>();
  /** Set `sent` back to `false` to show the form again. */
  readonly emailChanged = output<void>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.querySelector<HTMLElement>('input.ng-invalid')?.focus();
    } else if (!this.pending()) {
      this.submitted.emit(this.form.getRawValue().email);
    }
  }
}
