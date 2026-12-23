import { DOCUMENT } from '@angular/common';
import {
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  OnDestroy,
  Signal,
  computed,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  signal,
} from '@angular/core';

import { FR_DEFAULT_LABELS, FrameUILabels } from './labels';

export type FrameUITheme = 'light' | 'dark';
export type FrameUIDensity = 'compact' | 'default' | 'comfortable';
export type FrameUIShadow = 'flat' | 'default' | 'raised';

export interface FrameUIConfig {
  defaultTheme: FrameUITheme;
  density: FrameUIDensity | null;
  disableCornerHandles: boolean;
  errorMarker: boolean;
  labels: FrameUILabels;
  shadow: FrameUIShadow | null;
}

const DEFAULT_CONFIG: FrameUIConfig = {
  defaultTheme: 'light',
  density: null,
  disableCornerHandles: false,
  errorMarker: false,
  labels: FR_DEFAULT_LABELS,
  shadow: null,
};

export const FRAME_UI_CONFIG = new InjectionToken<FrameUIConfig>(
  'FRAME_UI_CONFIG',
  {
    factory: () => DEFAULT_CONFIG,
  },
);

export interface FrameUIOptions {
  defaultTheme?: FrameUITheme;
  density?: FrameUIDensity;
  disableCornerHandles?: boolean;
  /** Puts a "!" in front of error messages and into invalid steps. */
  errorMarker?: boolean;
  /** Translations of the built-in texts. Missing ones stay English. */
  labels?: Partial<FrameUILabels>;
  shadow?: FrameUIShadow;
}

export function provideFrameUI(
  options: FrameUIOptions = {},
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: FRAME_UI_CONFIG,
      useValue: createFrameUIConfig(options),
    },
    ThemeService,
    provideEnvironmentInitializer(() => {
      inject(ThemeService);
    }),
  ]);
}

export function createFrameUIConfig(
  options: FrameUIOptions = {},
): FrameUIConfig {
  return {
    ...DEFAULT_CONFIG,
    ...options,
    labels: { ...FR_DEFAULT_LABELS, ...options.labels },
  };
}

/**
 * Reads and switches light and dark. The page itself holds the state, as `data-theme` and as a
 * `.dark` class, so it does not matter whether this service, a Tailwind toggle, or an inline script
 * changes it.
 */
@Injectable()
export class ThemeService implements OnDestroy {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly config = inject(FRAME_UI_CONFIG);
  private readonly activeTheme = signal<FrameUITheme>('light');
  private observer: MutationObserver | null = null;

  readonly theme: Signal<FrameUITheme> = this.activeTheme.asReadonly();

  readonly isDark = computed(() => this.activeTheme() === 'dark');

  constructor() {
    const { density, disableCornerHandles, errorMarker, shadow } = this.config;

    if (density) this.root.setAttribute('data-density', density);
    if (shadow) this.root.setAttribute('data-shadow', shadow);
    if (disableCornerHandles) this.root.setAttribute('data-frame-corner-handles', 'false');
    if (errorMarker) this.root.setAttribute('data-frame-error-marker', '');

    const initial = this.pageTheme() ?? this.config.defaultTheme;

    // Light is what the stylesheet shows anyway. Writing it on the server would hide the choice an
    // inline script restores before the app starts.
    if (initial === 'dark' || this.root.classList.contains('dark')) {
      this.setTheme(initial);
    }

    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => this.followPage());
      this.observer.observe(this.root, { attributeFilter: ['class', 'data-theme'] });
    }
  }

  setTheme(theme: FrameUITheme): void {
    const attribute = this.root.getAttribute('data-theme');

    this.activeTheme.set(theme);
    this.root.classList.toggle('dark', theme === 'dark');

    // Other libraries keep their own theme names here.
    if (!attribute || isFrameUITheme(attribute)) {
      this.root.setAttribute('data-theme', theme);
    }
  }

  toggleTheme(): FrameUITheme {
    this.setTheme(this.isDark() ? 'light' : 'dark');

    return this.activeTheme();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private pageTheme(): FrameUITheme | null {
    const attribute = this.root.getAttribute('data-theme');

    return isFrameUITheme(attribute)
      ? attribute
      : this.root.classList.contains('dark')
        ? 'dark'
        : null;
  }

  /** Class and attribute always agree after `setTheme`, so the one that differs was changed. */
  private followPage(): void {
    const theme = this.activeTheme();
    const byClass = this.root.classList.contains('dark') ? 'dark' : 'light';
    const next = byClass === theme ? this.attributeTheme(theme) : byClass;

    if (next !== theme) {
      this.setTheme(next);
    }
  }

  private attributeTheme(current: FrameUITheme): FrameUITheme {
    const attribute = this.root.getAttribute('data-theme') ?? 'light';

    return isFrameUITheme(attribute) ? attribute : current;
  }
}

function isFrameUITheme(value: unknown): value is FrameUITheme {
  return value === 'light' || value === 'dark';
}
