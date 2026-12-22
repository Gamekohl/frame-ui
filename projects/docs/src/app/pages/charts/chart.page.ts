import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { revealActive } from '../../shared/reveal-active';
import { chartCategories } from './chart-examples.data';

@Component({
  selector: 'docs-chart-page',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <div class="docs-mast">
        <div class="docs-wrap">
          <p class="docs-title">Charts</p>
          <div class="docs-mast__row">
            <p class="docs-lead">
              Nine types that read the same colors as your components. They ship in their own
              package, so you only load them when you need them.
            </p>
          </div>
        </div>
      </div>

      <div class="docs-wrap pt-6 pb-24">
        <nav class="docs-tabs docs-marker docs-marker--bottom" aria-label="Charts">
          <a
            #tab
            (isActiveChange)="$event && revealActive(tab)"
            routerLink="/charts/introduction"
            scroll="manual"
            routerLinkActive="is-active"
            ariaCurrentWhenActive="page"
            >Introduction</a
          >
          @for (item of categories; track item.id) {
            <a
              #tab
              (isActiveChange)="$event && revealActive(tab)"
              [routerLink]="['/charts', item.id]"
              scroll="manual"
              routerLinkActive="is-active"
              ariaCurrentWhenActive="page"
              >{{ item.label.replace(' Charts', '') }}</a
            >
          }
        </nav>

        <!-- Tall enough to keep the scroll position while one chart page replaces another. -->
        <div class="min-h-dvh pt-10">
          <router-outlet />
        </div>
      </div>
    </main>
  `,
})
export class ChartPageComponent {
  protected readonly categories = chartCategories;
  protected readonly revealActive = revealActive;
}
