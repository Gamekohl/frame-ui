import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrButton, FrCornerHandles } from '@frame-ui-ng/components';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsTocComponent } from '../shared/components/docs-toc/docs-toc';
import { DocsTocItem } from '../shared/components/docs-toc/docs-toc.types';

@Component({
  selector: 'app-theme-tokens',
  imports: [DocsCodeBlockComponent, DocsTocComponent, RouterLink, FrButton, FrCornerHandles],
  templateUrl: './theme-tokens.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './theme-tokens.scss',
})
export class ThemeTokens {
  protected readonly toc: DocsTocItem[] = [
    { id: 'what-this-page-is', title: 'What this page is' },
    { id: 'shared-tokens', title: 'Shared tokens' },
    { id: 'component-tokens', title: 'Component tokens' },
    { id: 'radius', title: 'Radius' },
    { id: 'density', title: 'Density' },
    { id: 'shadows', title: 'Shadows' },
    { id: 'where-to-look', title: 'Where to look' },
  ];

  protected readonly sharedTokensCode = `@theme {
  --color-background: oklch(0.99 0 0);
  --color-foreground: oklch(0.15 0 0);
  --color-surface: oklch(1 0 0);
  --color-surface-foreground: oklch(0.15 0 0);
  --color-border: oklch(0.92 0 0);
  --color-border-strong: oklch(0.72 0 0);
  --color-primary: oklch(0.21 0 0);
  --color-primary-foreground: oklch(0.98 0 0);
  --color-destructive: oklch(0.58 0.2 25);
  --color-destructive-foreground: oklch(0.98 0 0);
  --color-success: oklch(0.62 0.18 149);
  --color-success-foreground: oklch(0.98 0 0);
  --color-warning: oklch(0.68 0.16 65);
  --color-warning-foreground: oklch(0.15 0 0);
  --color-info: oklch(0.58 0.19 255);
  --color-info-foreground: oklch(0.98 0 0);
  --color-muted: oklch(0.96 0 0);
  --color-muted-foreground: oklch(0.45 0 0);
  --color-accent: oklch(0.96 0 0);
  --color-accent-foreground: oklch(0.15 0 0);
  --color-ring: oklch(0.7 0 0);
  --shadow-frame-sm: none;
  --shadow-frame-md: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-frame-lg: 0 24px 80px rgb(0 0 0 / 0.18), 0 8px 24px rgb(0 0 0 / 0.12);
}

:root {
  --frame-background: var(--color-background);
  --frame-foreground: var(--color-foreground);
  --frame-surface: var(--color-surface);
  --frame-surface-foreground: var(--color-surface-foreground);
  --frame-border: var(--color-border);
  --frame-border-strong: var(--color-border-strong);
  --frame-primary: var(--color-primary);
  --frame-primary-foreground: var(--color-primary-foreground);
  --frame-destructive: var(--color-destructive);
  --frame-destructive-foreground: var(--color-destructive-foreground);
  --frame-success: var(--color-success);
  --frame-success-foreground: var(--color-success-foreground);
  --frame-warning: var(--color-warning);
  --frame-warning-foreground: var(--color-warning-foreground);
  --frame-info: var(--color-info);
  --frame-info-foreground: var(--color-info-foreground);
  --frame-muted: var(--color-muted);
  --frame-muted-foreground: var(--color-muted-foreground);
  --frame-accent: var(--color-accent);
  --frame-accent-foreground: var(--color-accent-foreground);
  --frame-ring: var(--color-ring);
  --frame-shadow-sm: var(--shadow-frame-sm);
  --frame-shadow-md: var(--shadow-frame-md);
  --frame-shadow-lg: var(--shadow-frame-lg);
}`;

  protected readonly radiusTokensCode = `:root {
  /* FrameUI default: technical, square surfaces */
  --frame-radius-sm: 0px;
  --frame-radius-md: 0px;
  --frame-radius-lg: 0px;
  --frame-radius-full: 9999px;
}

/* Example: softer app theme */
:root {
  --frame-radius-sm: 0.25rem;
  --frame-radius-md: 0.5rem;
  --frame-radius-lg: 0.75rem;
}`;

  protected readonly densityConfigCode = `import { provideFrameUI } from '@frame-ui-ng/components/theme';

export const appConfig = {
  providers: [
    provideFrameUI({
      density: 'compact',
    }),
  ],
};`;

  protected readonly densityTokensCode = `:root {
  --frame-density-gap-xs: 0.125rem;
  --frame-density-gap-sm: 0.25rem;
  --frame-density-gap-md: 0.5rem;
  --frame-density-gap-lg: 0.75rem;
  --frame-density-gap-xl: 1rem;

  --frame-density-control-height-sm: 2rem; /* menu items, small buttons */
  --frame-density-control-height-md: 2.25rem; /* buttons, tabs */
  --frame-density-control-height-lg: 2.5rem; /* inputs, selects */
  --frame-density-control-height-xl: 2.875rem;

  --frame-density-control-padding-x-sm: 0.75rem;
  --frame-density-control-padding-x-md: 0.875rem;
  --frame-density-control-padding-x-lg: 1rem;

  --frame-density-panel-padding-sm: 0.25rem; /* menus */
  --frame-density-panel-padding-md: 1rem; /* cards, popovers */
  --frame-density-panel-padding-lg: 1.5rem; /* modals, sheets */
}`;

  protected readonly shadowConfigCode = `import { provideFrameUI } from '@frame-ui-ng/components/theme';

export const appConfig = {
  providers: [
    provideFrameUI({
      shadow: 'flat',
    }),
  ],
};`;

  protected readonly shadowTokensCode = `:root {
  --frame-shadow-sm: none;
  --frame-shadow-md: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --frame-shadow-lg: 0 24px 80px rgb(0 0 0 / 0.18), 0 8px 24px rgb(0 0 0 / 0.12);
}

html[data-shadow='flat'] {
  --frame-shadow-sm: none;
  --frame-shadow-md: none;
  --frame-shadow-lg: none;
}

html[data-shadow='raised'] {
  --frame-shadow-sm: 0 2px 8px rgb(0 0 0 / 0.1);
  --frame-shadow-md: 0 16px 32px -12px rgb(0 0 0 / 0.22);
  --frame-shadow-lg: 0 32px 90px rgb(0 0 0 / 0.24), 0 12px 32px rgb(0 0 0 / 0.16);
}`;

  protected readonly componentTokensCode = `/* Variables cover the values that belong together. */
.release-alert {
  --frame-alert-bg: color-mix(in srgb, var(--frame-primary) 8%, var(--frame-surface));
  --frame-alert-border: color-mix(in srgb, var(--frame-primary) 20%, var(--frame-border));
  --frame-alert-padding: 1.25rem;
}

/* Everything else is plain CSS. */
.release-alert .frame-alert__title {
  font-size: 1rem;
}`;
}
