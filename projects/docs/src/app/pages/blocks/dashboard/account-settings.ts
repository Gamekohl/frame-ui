import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrConfirmModalService } from '@frame-ui-ng/components/confirm-modal';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrSwitchModule } from '@frame-ui-ng/components/switch';

export interface AccountSettingsValue {
  name: string;
  email: string;
  productNews: boolean;
  securityAlerts: boolean;
}

/**
 * Profile, notifications and account deletion. Send the request on `saved`, set `pending` while it
 * runs, then pass the stored settings to `value`: that marks the form as saved.
 */
@Component({
  selector: 'app-account-settings',
  imports: [
    FrAlertModule,
    FrButtonModule,
    FrCardModule,
    FrFieldModule,
    FrInputModule,
    FrSwitchModule,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto grid w-full max-w-2xl gap-6' },
  template: `
    <h1 class="text-2xl font-semibold tracking-tight">Account</h1>

    @if (error(); as message) {
      <div frAlert variant="destructive">
        <p frAlertDescription>{{ message }}</p>
      </div>
    }

    <form frCard [formGroup]="form" (ngSubmit)="save()">
      <div frCardContent class="grid gap-8">
        <section class="grid gap-4" aria-labelledby="profile-title">
          <h2 id="profile-title" class="font-semibold">Profile</h2>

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
            <label frFieldLabel>Email</label>
            <div frFieldContent>
              <input frInput type="email" autocomplete="email" formControlName="email" />
            </div>
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <p frFieldError>Enter a valid email address.</p>
            } @else {
              <p frFieldDescription>We send a link to confirm a new address.</p>
            }
          </div>
        </section>

        <section class="grid gap-4" aria-labelledby="notifications-title">
          <h2 id="notifications-title" class="font-semibold">Emails</h2>

          @for (option of notifications; track option.name) {
            <label class="flex items-start justify-between gap-6">
              <span class="grid gap-0.5">
                <span class="text-sm font-medium">{{ option.label }}</span>
                <span class="text-sm text-muted-foreground">{{ option.description }}</span>
              </span>
              <input frSwitch type="checkbox" [formControlName]="option.name" />
            </label>
          }
        </section>
      </div>

      <div frCardFooter align="end">
        <p class="me-auto text-sm text-muted-foreground" role="status">
          @if (form.dirty) {
            Unsaved changes
          }
        </p>
        @if (form.dirty) {
          <button
            frButton
            appearance="ghost"
            type="button"
            [disabled]="pending()"
            (click)="form.reset(value())"
          >
            <span frButtonLabel>Discard</span>
          </button>
        }
        <button frButton type="submit" [disabled]="!form.dirty" [loading]="pending()">
          <span frButtonLabel>Save</span>
        </button>
      </div>
    </form>

    <section frCard aria-labelledby="delete-title">
      <div frCardContent class="flex flex-wrap items-center justify-between gap-4">
        <div class="grid gap-1">
          <h2 id="delete-title" class="font-semibold">Delete account</h2>
          <p class="text-sm text-muted-foreground">
            Removes your account and all its data. This cannot be undone.
          </p>
        </div>
        <button
          frButton
          appearance="outline"
          type="button"
          class="text-destructive!"
          [disabled]="pending()"
          (click)="deleteAccount()"
        >
          <span frButtonLabel>Delete account</span>
        </button>
      </div>
    </section>
  `,
})
export class AccountSettings {
  private readonly confirm = inject(FrConfirmModalService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly value = input.required<AccountSettingsValue>();
  readonly pending = input(false);
  readonly error = input<string | null>(null);
  readonly saved = output<AccountSettingsValue>();
  /** The user has confirmed. Ask for the password again on the server before you delete. */
  readonly deleted = output<void>();

  protected readonly notifications = [
    {
      name: 'securityAlerts',
      label: 'Security alerts',
      description: 'New sign-ins and password changes.',
    },
    { name: 'productNews', label: 'Product news', description: 'New features, once a month.' },
  ];
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    productNews: false,
    securityAlerts: true,
  });

  constructor() {
    effect(() => this.form.reset(this.value()));
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.querySelector<HTMLElement>('input.ng-invalid')?.focus();
    } else if (this.form.dirty && !this.pending()) {
      this.saved.emit(this.form.getRawValue());
    }
  }

  protected deleteAccount(): void {
    this.confirm
      .open({
        title: 'Delete your account?',
        description: 'Your account and all its data are removed for good.',
        confirmLabel: 'Delete account',
      })
      .closed.subscribe((result) => {
        if (result === 'confirm') {
          this.deleted.emit();
        }
      });
  }
}
