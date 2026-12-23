import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrButton } from '@frame-ui-ng/components';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsTocComponent } from '../shared/components/docs-toc/docs-toc';
import { DocsTocItem } from '../shared/components/docs-toc/docs-toc.types';

@Component({
  selector: 'app-theme-tokens',
  imports: [DocsCodeBlockComponent, DocsTocComponent, RouterLink, FrButton],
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

  protected readonly sharedTokensCode = `:root {
  /* Surfaces */
  --frame-background: oklch(1 0 0);
  --frame-foreground: oklch(0.145 0 0);
  --frame-surface: oklch(1 0 0);
  --frame-surface-foreground: oklch(0.145 0 0);

  /* Supporting surfaces */
  --frame-muted: oklch(0.965 0.003 247);
  --frame-muted-foreground: oklch(0.42 0.012 247);

  /* Actions */
  --frame-primary: #d71920;
  --frame-primary-foreground: oklch(0.985 0 0);
  --frame-accent: oklch(0.97 0 0);
  --frame-accent-foreground: oklch(0.205 0 0);
  --frame-destructive: #d71920;
  --frame-destructive-foreground: oklch(0.985 0 0);
  --frame-success: oklch(0.62 0.18 149);
  --frame-success-foreground: oklch(0.985 0 0);
  --frame-warning: oklch(0.68 0.16 65);
  --frame-warning-foreground: oklch(0.145 0 0);
  --frame-info: oklch(0.58 0.19 255);
  --frame-info-foreground: oklch(0.985 0 0);

  /* Structure and focus */
  --frame-border: oklch(0.87 0.006 247);
  --frame-border-strong: oklch(0.68 0.012 247);
  --frame-ring: var(--frame-foreground);
  --frame-frame-line: color-mix(in srgb, var(--frame-border-strong) 48%, transparent);
  --frame-frame-line-muted: color-mix(in srgb, var(--frame-border) 54%, transparent);
  --frame-frame-accent: var(--frame-primary);
  --frame-frame-tick-size: 1rem;
  --frame-frame-tick-width: 4px;
}

.dark {
  /* Surfaces */
  --frame-background: oklch(0.145 0 0);
  --frame-foreground: oklch(0.985 0 0);
  --frame-surface: oklch(0.205 0 0);
  --frame-surface-foreground: oklch(0.985 0 0);

  /* Supporting surfaces */
  --frame-muted: oklch(0.269 0 0);
  --frame-muted-foreground: oklch(0.708 0 0);

  /* Actions */
  --frame-primary: oklch(0.922 0 0);
  --frame-primary-foreground: oklch(0.205 0 0);
  --frame-accent: oklch(0.269 0 0);
  --frame-accent-foreground: oklch(0.985 0 0);
  --frame-destructive: #ff4a4f;
  --frame-destructive-foreground: oklch(0.145 0 0);
  --frame-success: oklch(0.72 0.17 149);
  --frame-success-foreground: oklch(0.145 0 0);
  --frame-warning: oklch(0.78 0.16 75);
  --frame-warning-foreground: oklch(0.145 0 0);
  --frame-info: oklch(0.72 0.15 255);
  --frame-info-foreground: oklch(0.145 0 0);

  /* Structure and focus */
  --frame-border: oklch(1 0 0 / 0.08);
  --frame-border-strong: oklch(1 0 0 / 0.24);
  --frame-ring: var(--frame-foreground);
  --frame-frame-line: color-mix(in srgb, var(--frame-border-strong) 54%, transparent);
  --frame-frame-line-muted: color-mix(in srgb, var(--frame-border) 62%, transparent);
  --frame-frame-accent: #ff4a4f;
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
