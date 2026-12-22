import { DOCUMENT, isPlatformBrowser, ViewportScroller } from '@angular/common';
import { Component, inject, PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DocsHeaderComponent } from './shared/docs-header/docs-header.component';
import { SeoService } from './shared/seo/seo.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DocsHeaderComponent],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
})
export class App {
  private readonly platform = inject(PLATFORM_ID);
  private readonly seo = inject(SeoService);
  protected readonly isBlockPreview =
    inject(DOCUMENT).location.pathname.startsWith('/block-preview/');

  constructor() {
    this.seo.init();
    // Links to a section stop below the sticky header.
    inject(ViewportScroller).setOffset([0, 96]);

    if (!isPlatformBrowser(this.platform)) return;

    const theme = localStorage.getItem('theme');

    if (theme && theme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }
}
