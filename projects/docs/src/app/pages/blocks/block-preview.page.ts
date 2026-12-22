import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  tablerChartBar,
  tablerHome,
  tablerReceipt,
  tablerSettings,
  tablerUsers,
} from '@ng-icons/tabler-icons';
import type { FrChartDataPoint } from '@frame-ui-ng/charts';
import { FrButtonModule } from '@frame-ui-ng/components/button';

import { Login } from './authentication/login';
import { PasswordReset } from './authentication/password-reset';
import { Signup } from './authentication/signup';
import { TwoFactor } from './authentication/two-factor';
import { AccountSettings, type AccountSettingsValue } from './dashboard/account-settings';
import { Analytics, type AnalyticsRange } from './dashboard/analytics';
import { TeamMembers, type TeamMember } from './dashboard/team-members';
import { WorkspaceShell, type ShellNavigationGroup } from './dashboard/workspace-shell';

/** Runs one block with demo data, alone on the page. The blocks page shows it in an iframe. */
@Component({
  selector: 'docs-block-preview-page',
  imports: [
    AccountSettings,
    Analytics,
    FrButtonModule,
    Login,
    PasswordReset,
    Signup,
    TeamMembers,
    TwoFactor,
    WorkspaceShell,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-h-dvh bg-background' },
  template: `
    @switch (id) {
      @case ('login') {
        <app-login [error]="error()" [pending]="pending()" (submitted)="fail('Wrong email or password.')" />
      }
      @case ('signup') {
        <app-signup
          [error]="error()"
          [pending]="pending()"
          (submitted)="fail('This email already has an account. Sign in instead.')"
        />
      }
      @case ('password-reset') {
        <app-password-reset
          [pending]="pending()"
          [sent]="sent()"
          (emailChanged)="sent.set(false)"
          (submitted)="request(() => sent.set(true))"
        />
      }
      @case ('two-factor') {
        <app-two-factor
          [error]="error()"
          [pending]="pending()"
          (submitted)="fail('That code is wrong or has expired.')"
        />
      }
      @case ('workspace-shell') {
        <app-workspace-shell workspace="Northwind" [navigation]="navigation" [user]="user">
          <button shellActions frButton size="sm" type="button">
            <span frButtonLabel>New invoice</span>
          </button>
          <h1 class="text-2xl font-semibold tracking-tight">Overview</h1>
          <p class="mt-2 text-sm text-muted-foreground">Your routed page goes here.</p>
        </app-workspace-shell>
      }
      @case ('analytics') {
        <main class="p-4 md:p-8">
          <app-analytics
            chartTitle="Revenue"
            xKey="day"
            [data]="revenue()"
            [loading]="pending()"
            [metrics]="metrics"
            [series]="series"
            [valueFormatter]="currency"
            (rangeChange)="loadRevenue($event)"
          />
        </main>
      }
      @case ('team-members') {
        <main class="p-4 md:p-8">
          <app-team-members
            currentUserId="1"
            [inviting]="pending()"
            [members]="members()"
            [roles]="['Member', 'Admin', 'Owner']"
            (invited)="request(() => addMember($event.email, $event.role))"
            (removed)="removeMember($event)"
            (roleChanged)="changeRole($event.member, $event.role)"
          />
        </main>
      }
      @case ('account-settings') {
        <main class="p-4 md:p-8">
          <app-account-settings
            [pending]="pending()"
            [value]="settings()"
            (saved)="request(() => settings.set($event))"
          />
        </main>
      }
    }
  `,
})
export class BlockPreviewPage {
  private readonly document = inject(DOCUMENT);

  protected readonly id: string = inject(ActivatedRoute).snapshot.params['id'];

  protected readonly pending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly sent = signal(false);

  protected readonly user = { name: 'Mira Chen', email: 'mira@example.com' };
  protected readonly navigation: ShellNavigationGroup[] = [
    {
      label: 'Workspace',
      items: [
        { label: 'Overview', link: '/block-preview/workspace-shell', icon: tablerHome },
        { label: 'Invoices', link: '/invoices', icon: tablerReceipt, badge: 4 },
        { label: 'Analytics', link: '/analytics', icon: tablerChartBar },
      ],
    },
    {
      label: 'Manage',
      items: [
        { label: 'Members', link: '/members', icon: tablerUsers },
        { label: 'Settings', link: '/settings', icon: tablerSettings },
      ],
    },
  ];

  protected readonly metrics = [
    { label: 'Revenue', value: '$48,290', change: 0.124 },
    { label: 'Orders', value: '1,284', change: 0.061 },
    { label: 'Average order', value: '$37.61', change: -0.018 },
    { label: 'Refunds', value: '2.1%', change: -0.004, lowerIsBetter: true },
  ];
  protected readonly series = [{ key: 'revenue', label: 'Revenue' }];
  protected readonly currency = (value: number) => `$${value.toLocaleString('en-US')}`;
  protected readonly revenue = signal(demoRevenue(30));

  protected readonly members = signal<TeamMember[]>([
    { id: '1', name: 'Mira Chen', email: 'mira@example.com', role: 'Owner' },
    { id: '2', name: 'Jonas Weber', email: 'jonas@example.com', role: 'Admin' },
    { id: '3', name: 'Amara Okafor', email: 'amara@example.com', role: 'Member' },
    { id: '4', name: '', email: 'lee@example.com', role: 'Member', pending: true },
  ]);
  protected readonly settings = signal<AccountSettingsValue>({
    name: 'Mira Chen',
    email: 'mira@example.com',
    productNews: false,
    securityAlerts: true,
  });

  constructor() {
    // The links lead to pages that only exist in your app.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'click',
      (event) => {
        if ((event.target as Element).closest('a')) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
    this.followAppearance();
  }

  protected request(done: () => void): void {
    this.error.set(null);
    this.pending.set(true);
    setTimeout(() => {
      this.pending.set(false);
      done();
    }, 900);
  }

  protected fail(message: string): void {
    this.request(() => this.error.set(message));
  }

  protected loadRevenue(range: AnalyticsRange | null): void {
    this.request(() => this.revenue.set(demoRevenue(Number.parseInt(range ?? '30', 10))));
  }

  protected addMember(email: string, role: string): void {
    this.members.update((members) => [
      ...members,
      { id: email, name: '', email, role, pending: true },
    ]);
  }

  protected removeMember({ id }: TeamMember): void {
    this.members.update((members) => members.filter((member) => member.id !== id));
  }

  protected changeRole({ id }: TeamMember, role: string): void {
    this.members.update((members) =>
      members.map((member) => (member.id === id ? { ...member, role } : member)),
    );
  }

  /** Shows the block with the palette, radius and density picked in the docs header. */
  private followAppearance(): void {
    const outer = this.document.defaultView?.parent?.document;

    if (!outer || outer === this.document || typeof MutationObserver === 'undefined') {
      return;
    }

    const root = this.document.documentElement;
    const copy = () => {
      for (const { name, value } of Array.from(outer.documentElement.attributes)) {
        root.setAttribute(name, value);
      }
      for (const name of root.getAttributeNames()) {
        if (!outer.documentElement.hasAttribute(name)) {
          root.removeAttribute(name);
        }
      }
    };
    const observer = new MutationObserver(copy);

    copy();
    observer.observe(outer.documentElement, { attributes: true });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}

function demoRevenue(days: number): FrChartDataPoint[] {
  return Array.from({ length: days }, (_, index) => ({
    day: new Date(2026, 0, index + 1).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: Math.round(1400 + index * (900 / days) + Math.sin(index * 0.9) * 260),
  }));
}
