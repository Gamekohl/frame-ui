import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsTocComponent } from '../shared/components/docs-toc/docs-toc';
import { DocsTocItem } from '../shared/components/docs-toc/docs-toc.types';

@Component({
  selector: 'app-theming',
  imports: [DocsCodeBlockComponent, DocsTocComponent, RouterLink],
  templateUrl: './theming.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Theming {
  protected readonly toc: DocsTocItem[] = [
    { id: 'how-it-works', title: 'How it works' },
    { id: 'what-you-can-change', title: 'What you can change' },
    { id: 'light-and-dark', title: 'Light and dark' },
    { id: 'global-appearance-options', title: 'Global appearance options' },
    { id: 'language', title: 'Language' },
    { id: 'tailwind-css', title: 'Tailwind CSS' },
    { id: 'bootstrap-and-other-css-frameworks', title: 'Bootstrap and other CSS frameworks' },
    { id: 'local-overrides', title: 'Local overrides' },
  ];

  protected readonly brandCode = `:root {
  --frame-primary: oklch(0.5 0.2 255);
  --frame-primary-foreground: oklch(0.985 0 0);
  --frame-frame-accent: var(--frame-primary);
}

.dark {
  --frame-primary: oklch(0.72 0.15 255);
  --frame-primary-foreground: oklch(0.145 0 0);
}`;

  protected readonly pageColorsCode = `body {
  background: var(--frame-background);
  color: var(--frame-foreground);
}`;

  protected readonly themeToggleCode = `import { Component, inject } from '@angular/core';
import { FrButton } from '@frame-ui-ng/components/button';
import { ThemeService } from '@frame-ui-ng/components/theme';

@Component({
  selector: 'app-theme-toggle',
  imports: [FrButton],
  template: \`
    <button frButton appearance="ghost" type="button" (click)="toggle()">
      {{ theme.isDark() ? 'Light' : 'Dark' }} mode
    </button>
  \`,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);

  protected toggle(): void {
    localStorage.setItem('theme', this.theme.toggleTheme());
  }
}`;

  protected readonly restoreThemeCode = `<script>
  const theme =
    localStorage.getItem('theme') ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
</script>`;

  protected readonly globalAppearanceCode = `import { ApplicationConfig } from '@angular/core';
import { provideFrameUI } from '@frame-ui-ng/components/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    provideFrameUI({
      defaultTheme: 'dark', // light, dark
      density: 'compact', // compact, default, comfortable
      shadow: 'flat', // flat, default, raised
      disableCornerHandles: true,
      errorMarker: true,
    }),
  ],
};`;

  protected readonly languageCode = `import { ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideFrameUI } from '@frame-ui-ng/components/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'de' },
    provideFrameUI({
      labels: {
        cancel: 'Abbrechen',
        confirm: 'Bestätigen',
        datePlaceholder: 'Datum wählen',
        dismissNotification: 'Meldung schließen',
        nextMonth: 'Nächster Monat',
        previousMonth: 'Vorheriger Monat',
      },
    }),
  ],
};`;

  protected readonly tailwindCode = `@import 'tailwindcss';
@import '@frame-ui-ng/components/styles.css' layer(components);

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--frame-background);
  --color-foreground: var(--frame-foreground);
  --color-muted: var(--frame-muted);
  --color-muted-foreground: var(--frame-muted-foreground);
  --color-border: var(--frame-border);
  --color-surface: var(--frame-surface);
  --color-surface-foreground: var(--frame-surface-foreground);
  --color-primary: var(--frame-primary);
  --color-primary-foreground: var(--frame-primary-foreground);
  --color-accent: var(--frame-accent);
  --color-accent-foreground: var(--frame-accent-foreground);
  --color-destructive: var(--frame-destructive);
  --color-destructive-foreground: var(--frame-destructive-foreground);
  --color-ring: var(--frame-ring);
}`;

  protected readonly tailwindOwnCode = `:root {
  --frame-background: var(--color-background);
  --frame-foreground: var(--color-foreground);
  --frame-primary: var(--color-primary);
  --frame-primary-foreground: var(--color-primary-foreground);
  --frame-frame-accent: var(--color-primary);
}`;

  protected readonly bootstrapCode = `:root {
  --frame-background: var(--bs-body-bg);
  --frame-foreground: var(--bs-body-color);
  --frame-surface: var(--bs-body-bg);
  --frame-surface-foreground: var(--bs-body-color);
  --frame-muted: var(--bs-tertiary-bg);
  --frame-muted-foreground: var(--bs-secondary-color);
  --frame-accent: var(--bs-secondary-bg);
  --frame-accent-foreground: var(--bs-body-color);
  --frame-border: var(--bs-border-color);
  --frame-primary: var(--bs-primary);
  --frame-primary-foreground: var(--bs-white);
  --frame-frame-accent: var(--bs-primary);
}`;

  protected readonly bootstrapThemeCode = `protected toggle(): void {
  document.documentElement.dataset['bsTheme'] = this.theme.toggleTheme();
}`;

  protected readonly scopedOverrideCode = `.marketing-hero {
  --frame-primary: oklch(0.45 0.15 150);
  --frame-primary-foreground: oklch(0.985 0 0);
  --frame-frame-accent: var(--frame-primary);
  --frame-radius-lg: 1rem;
}`;

  protected readonly scopedThemeCode = `<section data-theme="dark" data-density="compact">
  <div frCard>
    <div frCardContent>Always dark</div>
  </div>
</section>`;
}
