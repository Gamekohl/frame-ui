import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormGroupDirective,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerChevronDown, tablerSearch, tablerTrash } from '@ng-icons/tabler-icons';
import { FrAvatarModule } from '@frame-ui-ng/components/avatar';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrConfirmModalService } from '@frame-ui-ng/components/confirm-modal';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrSelectModule } from '@frame-ui-ng/components/select';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  /** Invited, but has not joined yet. */
  pending?: boolean;
}

export interface TeamInvitation {
  email: string;
  role: string;
}

/**
 * Members of a workspace: invite, change roles and remove. Update `members` as soon as an output
 * fires and put the old list back when the request fails. The server must check every permission
 * itself; hiding a button protects nothing.
 */
@Component({
  selector: 'app-team-members',
  imports: [
    FrAvatarModule,
    FrBadgeModule,
    FrButtonModule,
    FrCardModule,
    FrFieldModule,
    FrInputModule,
    FrSelectModule,
    NgIcon,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerChevronDown, tablerSearch, tablerTrash })],
  host: { class: 'grid gap-6' },
  template: `
    <div class="grid gap-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">Members</h1>
      <p class="text-sm text-muted-foreground">Everyone who can open this workspace.</p>
    </div>

    <section frCard aria-labelledby="invite-title">
      <div frCardHeader>
        <h2 frCardTitle id="invite-title">Invite someone</h2>
      </div>
      <form
        frCardContent
        class="flex flex-col gap-4 sm:flex-row sm:items-start"
        [formGroup]="form"
        (ngSubmit)="invite()"
      >
        <div frField class="flex-1">
          <label frFieldLabel>Email</label>
          <div frFieldContent>
            <input #email frInput type="email" autocomplete="off" formControlName="email" />
          </div>
          @if (form.controls.email.touched && form.controls.email.hasError('taken')) {
            <p frFieldError>This person is already on the list.</p>
          } @else if (form.controls.email.touched && form.controls.email.invalid) {
            <p frFieldError>Enter a valid email address.</p>
          }
        </div>

        <div frField class="sm:w-40">
          <label frFieldLabel>Role</label>
          <div frFieldContent>
            <button type="button" class="min-w-0!" formControlName="role" [frSelect]="inviteRoles">
              <frame-select-value />
              <span frSelectIcon><ng-icon name="tablerChevronDown" size="16" /></span>
            </button>
          </div>
          <ng-template #inviteRoles="frSelectContent" frSelectContent>
            <frame-select-panel>
              @for (role of roles(); track role) {
                <button frSelectItem type="button" [value]="role">{{ role }}</button>
              }
            </frame-select-panel>
          </ng-template>
        </div>

        <button frButton type="submit" class="sm:mt-7" [loading]="inviting()">
          <span frButtonLabel>Send invite</span>
        </button>
      </form>
    </section>

    <section frCard aria-labelledby="members-title">
      <div frCardHeader>
        <h2 frCardTitle id="members-title">{{ members().length }} members</h2>
        <div frCardAction frInputGroup class="w-40! sm:w-56!">
          <span frInputGroupAddon align="inline-start" variant="ghost">
            <ng-icon name="tablerSearch" size="16" aria-hidden="true" />
          </span>
          <input
            #search
            frInputGroupInput
            type="search"
            placeholder="Search"
            aria-label="Search members"
            (input)="query.set(search.value)"
          />
        </div>
      </div>

      <ul frCardContent class="divide-y divide-border">
        @for (member of visibleMembers(); track member.id) {
          <li class="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
            <span frAvatar aria-hidden="true">
              @if (member.avatarUrl) {
                <img frAvatarImage alt="" [src]="member.avatarUrl" />
              }
              <span frAvatarFallback>{{ (member.name || member.email).charAt(0).toUpperCase() }}</span>
            </span>

            <div class="min-w-0 flex-1 basis-48">
              <p class="flex items-center gap-2 font-medium">
                <span class="truncate">{{ member.name || member.email }}</span>
                @if (member.id === currentUserId()) {
                  <span frBadge variant="secondary">You</span>
                }
                @if (member.pending) {
                  <span frBadge variant="outline">Invited</span>
                }
              </p>
              @if (member.name) {
                <p class="truncate text-sm text-muted-foreground">{{ member.email }}</p>
              }
            </div>

            <div class="ms-14 flex items-center gap-2 sm:ms-0">
              <button
                type="button"
                class="w-32! min-w-0!"
                [attr.aria-label]="'Role of ' + (member.name || member.email) + ': ' + member.role"
                [disabled]="member.id === currentUserId()"
                [frSelect]="memberRoles"
                [value]="member.role"
                (valueChange)="changeRole(member, $event)"
              >
                <frame-select-value />
                <span frSelectIcon><ng-icon name="tablerChevronDown" size="16" /></span>
              </button>
              <ng-template #memberRoles="frSelectContent" frSelectContent>
                <frame-select-panel>
                  @for (role of roles(); track role) {
                    <button frSelectItem type="button" [value]="role">{{ role }}</button>
                  }
                </frame-select-panel>
              </ng-template>

              <button
                frIconButton
                appearance="ghost"
                type="button"
                [attr.aria-label]="'Remove ' + (member.name || member.email)"
                [disabled]="member.id === currentUserId()"
                (click)="remove(member)"
              >
                <ng-icon name="tablerTrash" size="18" />
              </button>
            </div>
          </li>
        } @empty {
          <li class="py-8 text-center text-sm text-muted-foreground">
            {{ query() ? 'Nobody matches your search.' : 'No members yet.' }}
          </li>
        }
      </ul>
    </section>
  `,
})
export class TeamMembers {
  private readonly confirm = inject(FrConfirmModalService);
  private readonly emailInput = viewChild.required<ElementRef<HTMLInputElement>>('email');
  private readonly formDirective = viewChild.required(FormGroupDirective);

  readonly members = input.required<TeamMember[]>();
  /** Names of the roles, the first one is preselected for invites. */
  readonly roles = input.required<string[]>();
  /** Nobody can remove themselves or change their own role. */
  readonly currentUserId = input.required<string>();
  readonly inviting = input(false);
  readonly invited = output<TeamInvitation>();
  readonly roleChanged = output<{ member: TeamMember; role: string }>();
  readonly removed = output<TeamMember>();

  protected readonly query = signal('');
  protected readonly visibleMembers = computed(() => {
    const query = this.query().trim().toLowerCase();

    return this.members().filter(({ name, email }) =>
      `${name} ${email}`.toLowerCase().includes(query),
    );
  });
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    role: '',
  });

  constructor() {
    effect(() => this.form.patchValue({ role: this.roles()[0] }));
  }

  protected invite(): void {
    const { email, role } = this.form.getRawValue();
    const { email: control } = this.form.controls;

    if (this.members().some((member) => member.email.toLowerCase() === email.toLowerCase())) {
      control.setErrors({ taken: true });
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.emailInput().nativeElement.focus();
    } else if (!this.inviting()) {
      this.invited.emit({ email, role });
      this.formDirective().resetForm({ role });
    }
  }

  protected changeRole(member: TeamMember, role: unknown): void {
    if (typeof role === 'string' && role !== member.role) {
      this.roleChanged.emit({ member, role });
    }
  }

  protected remove(member: TeamMember): void {
    this.confirm
      .open({
        title: `Remove ${member.name || member.email}?`,
        description: 'They lose access to this workspace right away.',
        confirmLabel: 'Remove',
      })
      .closed.subscribe((result) => {
        if (result === 'confirm') {
          this.removed.emit(member);
        }
      });
  }
}
