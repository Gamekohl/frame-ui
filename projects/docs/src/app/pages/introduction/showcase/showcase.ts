import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FrAlertModule } from '@frame-ui-ng/components/alert';
import { FrAvatarModule } from '@frame-ui-ng/components/avatar';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCheckboxModule } from '@frame-ui-ng/components/checkbox';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrFileUploadModule } from '@frame-ui-ng/components/file-upload';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrInputOtpModule } from '@frame-ui-ng/components/input-otp';
import { FrItemModule } from '@frame-ui-ng/components/item';
import { FrModalModule } from '@frame-ui-ng/components/modal';
import { FrNumberInputModule } from '@frame-ui-ng/components/number-input';
import { FrPopoverModule } from '@frame-ui-ng/components/popover';
import { FrProgressModule } from '@frame-ui-ng/components/progress';
import { FrRadioGroupModule } from '@frame-ui-ng/components/radio-group';
import { FrSelectModule } from '@frame-ui-ng/components/select';
import { FrSidebarModule } from '@frame-ui-ng/components/sidebar';
import { FrSliderModule } from '@frame-ui-ng/components/slider';
import { FrSwitchModule } from '@frame-ui-ng/components/switch';
import { FrTabsModule } from '@frame-ui-ng/components/tabs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  tablerAlertTriangle,
  tablerBell,
  tablerChevronDown,
  tablerCircleCheck,
  tablerCode,
  tablerFolder,
  tablerPlus,
  tablerSettings,
  tablerUsers,
  tablerWorld,
} from '@ng-icons/tabler-icons';

/**
 * A picture made of real components. A card can be used once the pointer has been over it. Until
 * then it is inert, so the keyboard does not walk through cards that the edge cuts off.
 */
@Component({
  selector: 'app-showcase',
  imports: [
    FrAlertModule,
    FrAvatarModule,
    FrBadgeModule,
    FrButtonModule,
    FrCheckboxModule,
    FrFieldModule,
    FrFileUploadModule,
    FrInputModule,
    FrInputOtpModule,
    FrItemModule,
    FrModalModule,
    FrNumberInputModule,
    FrPopoverModule,
    FrProgressModule,
    FrRadioGroupModule,
    FrSelectModule,
    FrSidebarModule,
    FrSliderModule,
    FrSwitchModule,
    FrTabsModule,
    NgIcon,
    ReactiveFormsModule,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.css',
  host: { '(pointerover)': 'activate($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({
      tablerAlertTriangle,
      tablerBell,
      tablerChevronDown,
      tablerCircleCheck,
      tablerCode,
      tablerFolder,
      tablerPlus,
      tablerSettings,
      tablerUsers,
      tablerWorld,
    }),
  ],
})
export class ShowcaseComponent {
  protected readonly projects = [
    { name: 'Atlas Studio', detail: 'Deployed 2 hours ago', icon: 'tablerFolder' },
    { name: 'Northwind Portal', detail: 'Waiting for review', icon: 'tablerWorld' },
    { name: 'Beacon API', detail: 'Build failed', icon: 'tablerCode' },
  ];
  protected readonly menu = [
    { label: 'Members', icon: 'tablerUsers', badge: '12' },
    { label: 'Alerts', icon: 'tablerBell', badge: '3' },
    { label: 'Settings', icon: 'tablerSettings', badge: null },
  ];
  protected readonly current = signal(this.menu[0]);
  protected readonly files = signal<readonly File[]>([]);
  protected readonly members = ['JV', 'MK', 'AS'];
  protected readonly plan = new FormControl('pro');
  protected readonly code = new FormControl('4071');
  protected readonly seats = signal<number | null>(12);

  protected activate(event: Event): void {
    const card = (event.target as Element).closest('.showcase__card');

    card?.querySelector('.showcase__face')?.removeAttribute('inert');
  }
}
