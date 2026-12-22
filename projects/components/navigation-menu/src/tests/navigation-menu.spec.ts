import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FrNavigationMenuModule } from '../../navigation-menu.module';

@Component({
  imports: [FrNavigationMenuModule],
  template: `
    <nav frNavigationMenu [openOnHover]="hover()">
      @if (products()) {
        <button id="products" [frNavigationMenuTrigger]="productsPanel">Products</button>
      }
      <button id="docs" [frNavigationMenuTrigger]="docsPanel">Docs</button>
      <a frNavigationMenuLink href="#pricing">Pricing</a>

      <ng-template #productsPanel>
        <section>
          <h3>Platform</h3>
          <a id="button-link" frNavigationMenuLink href="#button">Button</a>
        </section>
      </ng-template>
      <ng-template #docsPanel>
        <a frNavigationMenuLink href="#intro">Introduction</a>
      </ng-template>
    </nav>
    <button id="outside">Outside</button>
  `,
})
class Host {
  readonly hover = signal(true);
  readonly products = signal(true);
}

describe('FrNavigationMenu', () => {
  let fixture: ComponentFixture<Host>;
  const nativePopover = 'showPopover' in document.body;

  const get = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  const panels = () => [...document.querySelectorAll('.frame-navigation-menu__panel')];
  const pointer = (selector: string, type: string, pointerType = 'mouse') => {
    get(selector).dispatchEvent(
      Object.assign(new Event(type, { bubbles: false }), { pointerType }),
    );
  };

  beforeAll(() => {
    if (!nativePopover) {
      Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
    }
  });

  afterAll(() => {
    if (!nativePopover) {
      delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
      delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
    }
  });

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('toggles a panel on click and links it to its trigger', () => {
    const trigger = get('#products');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(panels()[0].id);
    // Tab order follows the DOM.
    expect(trigger.nextElementSibling?.contains(panels()[0])).toBe(true);

    trigger.click();
    fixture.detectChanges();
    expect(panels()).toHaveLength(0);
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
  });

  it('shows one panel at a time', () => {
    get('#products').click();
    get('#docs').click();

    expect(panels().map((panel) => panel.textContent?.trim())).toEqual(['Introduction']);
  });

  it('opens on hover, stays after a click, and closes on leave only when hover opened it', () => {
    pointer('#products', 'pointerenter');
    vi.advanceTimersByTime(100);
    expect(panels()).toHaveLength(1);

    pointer('nav', 'pointerleave');
    vi.advanceTimersByTime(200);
    expect(panels()).toHaveLength(0);

    pointer('#products', 'pointerenter');
    vi.advanceTimersByTime(100);
    get('#products').click();
    pointer('nav', 'pointerleave');
    vi.advanceTimersByTime(200);
    expect(panels()).toHaveLength(1);
  });

  it('ignores hover from touch and when it is turned off', () => {
    pointer('#products', 'pointerenter', 'touch');
    vi.advanceTimersByTime(500);
    expect(panels()).toHaveLength(0);

    fixture.componentInstance.hover.set(false);
    fixture.detectChanges();
    pointer('#products', 'pointerenter');
    vi.advanceTimersByTime(500);
    expect(panels()).toHaveLength(0);
  });

  it('returns focus to the trigger on Escape', () => {
    get('#products').click();
    get('#button-link').focus();
    get('#button-link').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );

    expect(panels()).toHaveLength(0);
    expect(document.activeElement?.id).toBe('products');
  });

  it('closes on a link, an outside click, and when focus leaves', () => {
    get('#products').click();
    get('#button-link').click();
    expect(panels()).toHaveLength(0);

    get('#products').click();
    get('#outside').click();
    expect(panels()).toHaveLength(0);

    get('#products').click();
    get('#button-link').focus();
    get('#outside').focus();
    expect(panels()).toHaveLength(0);
    expect(document.activeElement?.id).toBe('outside');
  });

  it('closes on browser back', () => {
    get('#products').click();
    window.dispatchEvent(new PopStateEvent('popstate'));
    fixture.detectChanges();

    expect(panels()).toHaveLength(0);
    expect(get('#products').getAttribute('aria-expanded')).toBe('false');
  });

  it('closes when its trigger is removed', () => {
    get('#products').click();
    fixture.componentInstance.products.set(false);
    fixture.detectChanges();

    expect(panels()).toHaveLength(0);
  });
});
