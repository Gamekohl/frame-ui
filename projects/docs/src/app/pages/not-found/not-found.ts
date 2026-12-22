import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrButton, FrButtonLabel } from '@frame-ui-ng/components/button';

@Component({
  selector: 'docs-not-found',
  imports: [RouterLink, FrButton, FrButtonLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="mx-auto grid max-w-350 justify-items-center gap-5 px-4 py-24 text-center">
      <h1 class="docs-title">Page not found</h1>
      <p class="docs-lead">
        This page does not exist or has moved. The component catalog and the search in the header
        are the quickest way back.
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <a frButton routerLink="/docs/components">
          <span frButtonLabel>Browse components</span>
        </a>
        <a frButton appearance="outline" routerLink="/">
          <span frButtonLabel>Go to the start page</span>
        </a>
      </div>
    </main>
  `,
})
export class NotFound {}
