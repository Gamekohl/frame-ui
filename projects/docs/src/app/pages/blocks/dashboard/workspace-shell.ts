import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerLogout, tablerMenu2, tablerSelector, tablerSettings } from '@ng-icons/tabler-icons';
import { FrAvatarModule } from '@frame-ui-ng/components/avatar';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrDropdownMenuModule } from '@frame-ui-ng/components/dropdown-menu';
import { FrSidebarModule } from '@frame-ui-ng/components/sidebar';

export interface ShellNavigationGroup {
  label: string;
  items: {
    label: string;
    link: string;
    /** SVG text of an icon, for example `tablerHome` from `@ng-icons/tabler-icons`. */
    icon: string;
    badge?: number;
  }[];
}

export interface ShellUser {
  name: string;
  email: string;
  avatarUrl?: string;
}

/**
 * Frame around every signed-in page: put the `<router-outlet />` between its tags. Elements with a
 * `shellActions` attribute go to the bar at the top. Below 768 px the navigation is a drawer.
 */
@Component({
  selector: 'app-workspace-shell',
  imports: [
    FrAvatarModule,
    FrButtonModule,
    FrDropdownMenuModule,
    FrSidebarModule,
    NgIcon,
    RouterLink,
    RouterLinkActive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerLogout, tablerMenu2, tablerSelector, tablerSettings })],
  host: { class: 'block' },
  template: `
    <div frSidebarProvider>
      <aside frSidebar>
        <div frSidebarHeader>
          <a frSidebarMenuButton size="lg" routerLink="/" class="font-semibold">
            <span>{{ workspace() }}</span>
          </a>
        </div>

        <nav frSidebarContent aria-label="Main">
          @for (group of navigation(); track group.label) {
            <div frSidebarGroup>
              <div frSidebarGroupLabel>{{ group.label }}</div>
              <ul frSidebarMenu>
                @for (item of group.items; track item.link) {
                  <li frSidebarMenuItem>
                    <a
                      #active="routerLinkActive"
                      frSidebarMenuButton
                      routerLinkActive
                      ariaCurrentWhenActive="page"
                      [active]="active.isActive"
                      [routerLink]="item.link"
                    >
                      <ng-icon size="18" aria-hidden="true" [svg]="item.icon" />
                      <span>{{ item.label }}</span>
                    </a>
                    @if (item.badge) {
                      <span frSidebarMenuBadge>{{ item.badge }}</span>
                    }
                  </li>
                }
              </ul>
            </div>
          }
        </nav>

        <div frSidebarFooter frDropdownMenu>
          <button
            frSidebarMenuButton
            size="lg"
            type="button"
            [frDropdownMenuTrigger]="userMenu"
          >
            <span frAvatar size="sm">
              @if (user().avatarUrl; as url) {
                <img frAvatarImage alt="" [src]="url" />
              }
              <span frAvatarFallback>{{ initials() }}</span>
            </span>
            <span class="grid min-w-0 flex-1 text-start">
              <span class="truncate font-medium">{{ user().name }}</span>
              <span class="truncate text-xs text-muted-foreground">{{ user().email }}</span>
            </span>
            <ng-icon name="tablerSelector" size="16" aria-hidden="true" />
          </button>

          <ng-template #userMenu="frDropdownMenuContent" frDropdownMenuContent>
            <div frDropdownMenuPanel>
              <a frDropdownMenuItem routerLink="/settings">
                <ng-icon name="tablerSettings" size="16" aria-hidden="true" />
                <span>Settings</span>
              </a>
              <div frDropdownMenuSeparator></div>
              <button frDropdownMenuItem type="button" (click)="signedOut.emit()">
                <ng-icon name="tablerLogout" size="16" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </ng-template>
        </div>

        <div frSidebarRail></div>
      </aside>

      <div frSidebarInset class="flex flex-col">
        <header
          class="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4"
        >
          <button frIconButton frSidebarTrigger appearance="ghost" size="sm" type="button">
            <ng-icon name="tablerMenu2" size="18" />
          </button>
          <div class="ms-auto flex items-center gap-2">
            <ng-content select="[shellActions]" />
          </div>
        </header>

        <main class="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
          <ng-content />
        </main>
      </div>
    </div>
  `,
})
export class WorkspaceShell {
  readonly workspace = input.required<string>();
  readonly navigation = input.required<ShellNavigationGroup[]>();
  readonly user = input.required<ShellUser>();
  readonly signedOut = output<void>();

  protected readonly initials = computed(() =>
    this.user()
      .name.split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );
}
