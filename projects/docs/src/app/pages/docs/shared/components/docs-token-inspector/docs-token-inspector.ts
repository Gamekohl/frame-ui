import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Type,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FrButton } from '@frame-ui-ng/components/button';
import { FrInput } from '@frame-ui-ng/components/input';

import { DocsTokenInspectorTarget } from '../../models/component-doc.model';
import { DocsCodeBlockComponent } from '../docs-code-block/docs-code-block';

/** Changed values by selector, then by variable. */
type TokenChanges = Record<string, Record<string, string>>;

type TokenReading = {
  value: string;
  resolved: string;
  /** Set for colors only; the color picker takes nothing but hex. */
  hex: string | null;
};

type OutlineRect = { left: number; top: number; width: number; height: number };

const OUTLINE_GAP = 4;

/** Variables of components that other components are built from, so not on the page's own list. */
const SHARED_DEFAULTS = `
--frame-spinner-size: 1rem;
--frame-spinner-stroke: 2px;
--frame-spinner-track-color: color-mix(in srgb, currentColor 24%, transparent);
--frame-spinner-color: currentColor;
--frame-spinner-duration: 700ms;
--frame-field-gap: var(--frame-density-gap-md);
--frame-button-height: var(--frame-density-control-height-md);
--frame-button-padding-x: var(--frame-density-control-padding-x-lg);
--frame-calendar-bg: var(--frame-surface);
--frame-calendar-cell-size: var(--frame-density-control-height-md);
--frame-calendar-selected-bg: var(--frame-primary);
--frame-dropdown-menu-bg: var(--frame-surface);
--frame-dropdown-menu-color: var(--frame-surface-foreground);
--frame-dropdown-menu-border: var(--frame-border);
--frame-dropdown-menu-radius: var(--frame-radius-md);
--frame-dropdown-menu-shadow: var(--frame-shadow-md);
--frame-dropdown-menu-padding: var(--frame-density-panel-padding-sm);
--frame-dropdown-menu-min-width: 13rem;
--frame-dropdown-menu-item-height: var(--frame-density-control-height-sm);
--frame-dropdown-menu-active-bg: var(--frame-accent);
--frame-dropdown-menu-active-color: var(--frame-accent-foreground);
`;

/** Class plus wrapper outranks a component's own class, so variables it sets itself change too. */
export function tokenCss(scope: string, changes: TokenChanges, suffix = ''): string {
  return Object.entries(changes)
    .map(([selector, values]) => {
      const lines = Object.entries(values)
        .filter(([, value]) => value)
        .map(([name, value]) => `  ${name}: ${value}${suffix};`);

      return lines.length ? `${`${scope} ${selector}`.trim()} {\n${lines.join('\n')}\n}` : '';
    })
    .filter(Boolean)
    .join('\n\n');
}

@Component({
  selector: 'docs-token-inspector',
  imports: [NgComponentOutlet, FrButton, FrInput, DocsCodeBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './docs-token-inspector.html',
  styleUrl: './docs-token-inspector.css',
})
export class DocsTokenInspectorComponent {
  private readonly document = inject(DOCUMENT);

  readonly component = input.required<Type<unknown>>();
  readonly inputs = input<Record<string, unknown>>({});
  readonly containerClass = input<string | undefined>(undefined);
  readonly targets = input.required<DocsTokenInspectorTarget[]>();
  /** The variable list of the page: a variable nobody set has no computed value to show. */
  readonly defaults = input('');

  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');

  private readonly selectedId = signal<string | null>(null);
  private readonly changes = signal<TokenChanges>({});
  /** Selector per rendered part. Null until the preview is in the DOM, so the server lists every part. */
  private readonly found = signal<Record<string, string> | null>(null);
  private readonly readings = signal<Record<string, TokenReading>>({});
  private readonly domVersion = signal(0);
  readonly outlines = signal<OutlineRect[]>([]);

  readonly parts = computed(() => {
    const found = this.found();
    return found ? this.targets().filter((target) => target.id in found) : this.targets();
  });

  readonly selected = computed(
    () => this.parts().find((part) => part.id === this.selectedId()) ?? this.parts()[0],
  );

  private readonly selector = computed(() => this.found()?.[this.selected()?.id] ?? '');

  private readonly defaultValues = computed(
    () =>
      new Map(
        [...(SHARED_DEFAULTS + this.defaults()).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(
          ([, name, value]) => [name, value.trim()],
        ),
      ),
  );

  readonly rows = computed(() => {
    const changed = this.changes()[this.selector()] ?? {};

    return (this.selected()?.tokens ?? []).map((name) => {
      const reading = this.readings()[name];
      const value = changed[name] ?? reading?.value ?? this.defaultValues().get(name) ?? '';
      const resolved = reading?.resolved ?? '';

      return {
        name,
        value,
        changed: name in changed,
        resolved,
        hex: reading?.hex ?? null,
        // Colors already show a swatch; the plain value only helps where it says something new.
        hint: reading && !reading.hex && resolved !== value ? resolved : '',
      };
    });
  });

  readonly css = computed(() => tokenCss('.my-theme', this.changes()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Written by hand: Angular drops <style> elements from templates.
    const style = this.document.createElement('style');

    afterNextRender(() => {
      this.canvas().nativeElement.before(style);

      // Overlays, lazy content and the theme switch all change what the preview resolves to.
      const observer = new MutationObserver(() => this.domVersion.update((version) => version + 1));
      observer.observe(this.canvas().nativeElement.firstElementChild!, {
        childList: true,
        subtree: true,
      });
      observer.observe(this.document.documentElement, {
        attributeFilter: ['class', 'data-theme', 'style'],
      });
      destroyRef.onDestroy(() => observer.disconnect());
    });

    afterRenderEffect({
      write: () => {
        // The demos set some variables inline, which only !important can beat.
        style.textContent = tokenCss(
          '.docs-token-inspector__preview',
          this.changes(),
          ' !important',
        );
      },
      read: () => {
        this.changes();
        this.inputs();
        this.domVersion();
        this.readParts();
        this.readTokens();
      },
    });
  }

  select(id: string): void {
    this.selectedId.set(id);
  }

  change(name: string, value: string): void {
    const next = value.replace(/[;{}]/g, '').trim();

    if (next !== this.rows().find((row) => row.name === name)?.value) {
      this.update(name, next);
    }
  }

  /** An empty field stays empty while someone types and falls back to the default afterwards. */
  settle(name: string, value: string): void {
    if (!value.trim()) {
      this.reset(name);
    }
  }

  reset(name: string): void {
    this.update(name, null);
  }

  resetAll(): void {
    this.changes.set({});
  }

  selectFromPreview(event: Event): void {
    const part = this.partAt(event.target);

    if ((event.target as Element).closest('a')) {
      event.preventDefault();
    }

    if (part) {
      this.select(part.id);
    }
  }

  outlineFromPreview(event: Event): void {
    this.outline(this.partAt(event.target));
  }

  outline(part: DocsTokenInspectorTarget | null): void {
    const origin = this.canvas().nativeElement.getBoundingClientRect();

    this.outlines.set(
      (part ? this.elements(part) : []).map((element) => {
        const rect = element.getBoundingClientRect();

        return {
          left: rect.left - origin.left - OUTLINE_GAP,
          top: rect.top - origin.top - OUTLINE_GAP,
          width: rect.width + OUTLINE_GAP * 2,
          height: rect.height + OUTLINE_GAP * 2,
        };
      }),
    );
  }

  private update(name: string, value: string | null): void {
    const selector = this.selector();

    this.changes.update((changes) => {
      const { [name]: _, ...values } = changes[selector] ?? {};
      return { ...changes, [selector]: value === null ? values : { ...values, [name]: value } };
    });
  }

  private elements(part: DocsTokenInspectorTarget): Element[] {
    return [...this.canvas().nativeElement.querySelectorAll(part.selector)];
  }

  /** The innermost part around an element of the preview. */
  private partAt(target: EventTarget | null): DocsTokenInspectorTarget | null {
    for (
      let element = target as Element | null;
      element && element !== this.canvas().nativeElement;
      element = element.parentElement
    ) {
      const part = this.parts().find(({ selector }) => element!.matches(selector));

      if (part) {
        return part;
      }
    }

    return null;
  }

  private readParts(): void {
    const entries = this.targets().flatMap((target) => {
      const element = this.elements(target)[0];
      return element ? [[target.id, target.setOn ?? frameSelector(element, target.tokens[0])]] : [];
    });

    this.found.set(Object.fromEntries(entries));
  }

  private readTokens(): void {
    const selected = this.selected();
    const element = selected && this.elements(selected)[0];

    if (!element) {
      this.readings.set({});
      return;
    }

    const probe = this.probe().nativeElement;
    this.defaultValues().forEach((value, name) => probe.style.setProperty(name, value));

    const current = getComputedStyle(element);
    const initial = getComputedStyle(probe);

    this.readings.set(
      Object.fromEntries(
        selected.tokens.map((name) => {
          const own = current.getPropertyValue(name).trim();
          const fallback = initial.getPropertyValue(name).trim();
          const resolved = own || fallback;

          return [
            name,
            {
              value: own && own !== fallback ? own : (this.defaultValues().get(name) ?? own),
              resolved,
              hex: this.toHex(resolved),
            },
          ];
        }),
      ),
    );
  }

  private toHex(color: string): string | null {
    if (!color || !CSS.supports('color', color)) {
      return null;
    }

    const context = this.document.createElement('canvas').getContext('2d');

    if (!context) {
      return null;
    }

    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

    return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
  }
}

/** The class to style a part with: the one its variables are named after, or none for a wrapper. */
function frameSelector(element: Element, token: string): string {
  const classes = [...element.classList].filter(
    (name) => name.startsWith('frame-') && name !== 'frame-corner-handles',
  );
  const match = classes.find((name) => token.startsWith(`--${name.split('__')[0]}-`)) ?? classes[0];

  return match ? `.${match}` : '';
}
