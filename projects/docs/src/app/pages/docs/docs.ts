import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { revealActive } from '../../shared/reveal-active';
import { ComponentsCatalogService } from './shared/services/components-catalog.service';

@Component({
  selector: 'app-docs',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './docs.html',
})
export class DocsComponent {
  protected readonly components = toSignal(inject(ComponentsCatalogService).entries$, {
    initialValue: [],
  });

  protected readonly revealActive = revealActive;
  protected readonly start = [
    { label: 'Overview', path: '/docs/overview' },
    { label: 'Installation', path: '/docs/installation' },
    { label: 'CLI', path: '/docs/cli' },
    { label: 'Theming', path: '/docs/theming' },
    { label: 'Theme tokens', path: '/docs/theme-tokens' },
    { label: 'Corner handles', path: '/docs/utilities/corner-handles' },
    { label: 'MCP', path: '/docs/mcp' },
  ];

  protected readonly end = [
    { label: 'Roadmap', path: '/docs/roadmap' },
    { label: 'Changelog', path: '/docs/changelog' },
  ];
}
