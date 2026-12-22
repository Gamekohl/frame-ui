import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  tablerBrandGithub,
  tablerBrandGoogle,
  tablerEye,
  tablerEyeOff,
} from '@ng-icons/tabler-icons';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrCheckboxModule } from '@frame-ui-ng/components/checkbox';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrSeparatorModule } from '@frame-ui-ng/components/separator';

export interface LoginValue {
  email: string;
  password: string;
  rememberMe: boolean;
}

/**
 * Sign-in page. Send the request on `submitted`, set `pending` while it runs and `error` when it
 * fails.
 */
@Component({
  selector: 'app-login',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrCheckboxModule,
    FrFieldModule,
    FrInputModule,
    FrSeparatorModule,
    NgIcon,
    ReactiveFormsModule,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({ tablerBrandGithub, tablerBrandGoogle, tablerEye, tablerEyeOff }),
  ],
  host: { class: 'grid min-h-dvh place-items-center bg-background p-4' },
  template: `
    <main frCard class="w-full max-w-sm">
      <div frCardContent class="grid gap-6 py-2">
        <div class="grid gap-1.5">
          <h1 class="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p class="text-sm text-muted-foreground">Welcome back. Enter your details to continue.</p>
        </div>

        @if (error(); as message) {
          <div frAlert variant="destructive">
            <p frAlertDescription>{{ message }}</p>
          </div>
        }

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

          <div frField>
            <label frFieldLabel>Password</label>
            <div frFieldContent>
              <div frInputGroup>
                <input
                  frInputGroupInput
                  autocomplete="current-password"
                  formControlName="password"
                  [type]="passwordVisible() ? 'text' : 'password'"
                />
                <span frInputGroupAddon align="inline-end" variant="ghost">
                  <button
                    frIconButton
                    appearance="ghost"
                    size="sm"
                    type="button"
                    aria-label="Show password"
                    [attr.aria-pressed]="passwordVisible()"
                    (click)="passwordVisible.set(!passwordVisible())"
                  >
                    <ng-icon [name]="passwordVisible() ? 'tablerEyeOff' : 'tablerEye'" size="16" />
                  </button>
                </span>
              </div>
            </div>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <p frFieldError>Enter your password.</p>
            }
          </div>

          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
            <label frCheckboxField>
              <input frCheckbox type="checkbox" formControlName="rememberMe" />
              <span frCheckboxLabel>Remember me</span>
            </label>
            <a class="underline underline-offset-4" routerLink="/password-reset">Forgot password?</a>
          </div>

          <button frButton type="submit" class="w-full" [loading]="pending()">
            <span frButtonLabel>Sign in</span>
          </button>
        </form>

        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span frSeparator class="flex-1"></span>
          or
          <span frSeparator class="flex-1"></span>
        </div>

        <div class="grid gap-2">
          @for (provider of providers; track provider.id) {
            <button
              frButton
              appearance="outline"
              type="button"
              class="w-full"
              [disabled]="pending()"
              (click)="providerSelected.emit(provider.id)"
            >
              <ng-icon frButtonIcon size="16" [name]="provider.icon" />
              <span frButtonLabel>Continue with {{ provider.label }}</span>
            </button>
          }
        </div>

        <p class="text-center text-sm text-muted-foreground">
          New here?
          <a class="text-foreground underline underline-offset-4" routerLink="/signup">
            Create an account
          </a>
        </p>
      </div>
    </main>
  `,
})
export class Login {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly pending = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<LoginValue>();
  readonly providerSelected = output<string>();

  protected readonly providers = [
    { id: 'google', label: 'Google', icon: 'tablerBrandGoogle' },
    { id: 'github', label: 'GitHub', icon: 'tablerBrandGithub' },
  ];
  protected readonly passwordVisible = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: false,
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.querySelector<HTMLElement>('input.ng-invalid')?.focus();
    } else if (!this.pending()) {
      this.submitted.emit(this.form.getRawValue());
    }
  }
}
