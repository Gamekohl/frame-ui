import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FrChartModule } from '@frame-ui-ng/charts';
import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrInputModule } from '@frame-ui-ng/components/input';
import { FrProgressModule } from '@frame-ui-ng/components/progress';
import { FrSelectModule } from '@frame-ui-ng/components/select';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerChevronDown } from '@ng-icons/tabler-icons';

import { ComponentCatalogEntry } from '../docs/shared/models/component-catalog-entry.model';
import { ClipboardService } from '../docs/shared/services/clipboard.service';
import { ComponentsCatalogService } from '../docs/shared/services/components-catalog.service';
import { ShowcaseComponent } from './showcase/showcase';

const THEMES = [
  { name: 'FrameUI', primary: '#d71920', radius: '0px', height: '2.25rem' },
  { name: 'Signal', primary: '#1d5fd1', radius: '6px', height: '2.5rem' },
  { name: 'Circuit', primary: '#0b7a43', radius: '14px', height: '2.75rem' },
];

@Component({
  selector: 'app-introduction',
  imports: [
    FrBadgeModule,
    FrButtonModule,
    FrChartModule,
    FrFieldModule,
    FrInputModule,
    FrProgressModule,
    FrSelectModule,
    NgIcon,
    NgTemplateOutlet,
    ReactiveFormsModule,
    RouterLink,
    ShowcaseComponent,
  ],
  templateUrl: './introduction.html',
  styleUrl: './introduction.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerChevronDown })],
})
export class IntroductionComponent {
  private readonly clipboard = inject(ClipboardService);

  protected readonly components = toSignal(inject(ComponentsCatalogService).entries$, {
    initialValue: [] as ComponentCatalogEntry[],
  });

  protected readonly initCommand = 'npx @frame-ui-ng/cli init';
  protected readonly copyLabel = signal('Copy');

  protected readonly plan = new FormControl('pro');

  protected readonly themes = THEMES;
  protected readonly theme = signal(THEMES[0]);

  protected readonly revenue = [
    { month: 'Jan', online: 42, store: 21 },
    { month: 'Feb', online: 55, store: 25 },
    { month: 'Mar', online: 51, store: 29 },
    { month: 'Apr', online: 73, store: 33 },
    { month: 'May', online: 81, store: 41 },
    { month: 'Jun', online: 97, store: 46 },
  ];
  protected readonly revenueSeries = [
    { key: 'online', label: 'Online' },
    { key: 'store', label: 'Store' },
  ];

  protected async copyInitCommand(): Promise<void> {
    const { success } = await this.clipboard.copyText(this.initCommand);

    this.copyLabel.set(success ? 'Copied' : 'Failed');
    setTimeout(() => this.copyLabel.set('Copy'), 1500);
  }
}
