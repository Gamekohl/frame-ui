import '@angular/compiler';

import { Component, Type, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import * as frame from '../public-api';

// The modules do not know their directives in a compiled build, so import those themselves.
const DIRECTIVES = (Object.values(frame) as unknown[]).filter(
  (value): value is Type<unknown> =>
    typeof value === 'function' && (Object.hasOwn(value, 'ɵdir') || Object.hasOwn(value, 'ɵcmp')),
);

/** Parts that only add looks or a hint, so they may share an element with any action. */
const ADDITIONS = {
  button: 'frButton',
  iconButton: 'frIconButton',
  tooltip: 'frTooltip="Hint"',
  hoverCard: '[frHoverCardTrigger]="hoverCard"',
  corners: 'frCornerHandles',
  menuButton: 'frSidebarMenuButton',
  item: 'frItem',
};

/** Parts that react to a click, with the element that shows it worked. */
const ACTIONS = {
  none: ['', ''],
  modal: ['[frModalTrigger]="modal"', '.frame-modal__panel'],
  sheet: ['[frSheetTrigger]="sheet"', '.frame-sheet__panel'],
  popover: ['[frPopoverTrigger]="popover"', '.frame-popover__content'],
  menu: ['[frDropdownMenuTrigger]="menu"', '.frame-dropdown-menu__content'],
  confirm: ['frConfirmPopover="Sure?"', '.frame-confirm-popover__content'],
  collapsible: ['frCollapsibleTrigger', '.frame-collapsible[data-state="open"]'],
  toggle: ['frToggle', '.subject[aria-pressed="true"]'],
  tab: ['frTabsTrigger value="b"', '.subject[aria-selected="true"]'],
};

const OWN = { id: 'mine', title: 'Title', 'aria-label': 'Label', 'aria-describedby': 'hint' };

const TEMPLATES = `
  <ng-template #modal="frModalContent" frModalContent><div frModalPanel>x</div></ng-template>
  <ng-template #sheet="frSheetContent" frSheetContent><div frSheetPanel>x</div></ng-template>
  <ng-template #popover="frPopoverContent" frPopoverContent><div frPopoverPanel>x</div></ng-template>
  <ng-template #menu="frDropdownMenuContent" frDropdownMenuContent>
    <div frDropdownMenuPanel><button frDropdownMenuItem>x</button></div>
  </ng-template>
  <ng-template #hoverCard="frHoverCardContent" frHoverCardContent><div frHoverCardPanel>x</div></ng-template>`;

const CONTAINERS = {
  modal: [
    '<button class="outer" [frModalTrigger]="box">o</button><ng-template #box="frModalContent" frModalContent><div frModalPanel class="box">',
    '</div></ng-template>',
  ],
  sheet: [
    '<button class="outer" [frSheetTrigger]="box">o</button><ng-template #box="frSheetContent" frSheetContent><div frSheetPanel class="box">',
    '</div></ng-template>',
  ],
  popover: [
    '<frame-popover><button class="outer" [frPopoverTrigger]="box">o</button><ng-template #box="frPopoverContent" frPopoverContent><div frPopoverPanel class="box">',
    '</div></ng-template></frame-popover>',
  ],
};

const trigger = (attributes: string) => `<button class="inner" ${attributes}>i</button>`;
const OVERLAYS = {
  select: [
    `<button class="inner" [frSelect]="list"><frame-select-value /></button>
     <ng-template #list="frSelectContent" frSelectContent><div frSelectPanel><button frSelectItem value="1">1</button></div></ng-template>`,
    '.frame-select__content',
  ],
  combobox: [
    `<div frCombobox><input class="inner" frComboboxInput />
     <ng-template frComboboxContent><div frComboboxPanel><button frComboboxItem value="1">1</button></div></ng-template></div>`,
    '.frame-combobox__panel',
  ],
  datePicker: ['<frame-date-picker />', '.frame-date-picker__content'],
  menu: [trigger('[frDropdownMenuTrigger]="menu"'), '.frame-dropdown-menu__content'],
  popover: [`<frame-popover>${trigger('[frPopoverTrigger]="popover"')}</frame-popover>`, '.frame-popover__content:not(.box)'],
  confirm: [trigger('frConfirmPopover="Sure?"'), '.frame-confirm-popover__content'],
  modal: [trigger('[frModalTrigger]="modal"'), '.frame-modal__panel:not(.box)'],
  sheet: [trigger('[frSheetTrigger]="sheet"'), '.frame-sheet__panel:not(.box)'],
};

function host(template: string) {
  class Host {
    readonly disabled = signal(false);
  }

  // Called as a function, because the build cannot compile a template it does not know.
  return Component({ imports: DIRECTIVES, template })(Host) ?? Host;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
}

/** Dialogs leave with an animation. */
const gone = (selector: string) => vi.waitFor(() => expect(find(selector)).toBeNull());

const find = (selector: string) => document.querySelector<HTMLButtonElement>(selector);

describe('every sensible combination', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  afterEach(() => document.querySelector('.cdk-overlay-container')?.remove());

  const additions = Object.entries(ADDITIONS);
  const pairs = [
    ...additions.flatMap(([a, first]) =>
      Object.entries(ACTIONS).map(([b, [second, result]]) => [`${a} + ${b}`, `${first} ${second}`, result]),
    ),
    ...additions.flatMap(([a, first], index) =>
      additions.slice(index + 1).map(([b, second]) => [`${a} + ${b}`, `${first} ${second}`, '']),
    ),
  ].filter(([name]) => !/^button \+ iconButton/.test(name));

  it.each(pairs)('%s share an element', async (_name, attributes, result) => {
    const own = Object.entries(OWN).map(([name, value]) => `${name}="${value}"`).join(' ');
    const fixture = TestBed.createComponent(
      host(`
        <div frSidebarProvider><frame-popover><frame-hover-card><div frDropdownMenu><div frCollapsible>
          <div frTabs defaultValue="a"><div frTabsList>
            <button class="subject" ${own} [disabled]="disabled()" ${attributes}>x</button>
          </div></div>
        </div></div></frame-hover-card></frame-popover></div>${TEMPLATES}`),
    );
    await settle(fixture);
    const subject = find('.subject')!;
    const kept = () => Object.fromEntries(Object.keys(OWN).map((name) => [name, subject.getAttribute(name)]));

    expect(kept()).toEqual(OWN);
    expect(subject.disabled).toBe(false);

    (fixture.componentInstance as { disabled: ReturnType<typeof signal<boolean>> }).disabled.set(true);
    await settle(fixture);
    expect(subject.disabled).toBe(true);
    if (result) {
      subject.click();
      await settle(fixture);
      expect(find(result)).toBeNull();
    }

    (fixture.componentInstance as { disabled: ReturnType<typeof signal<boolean>> }).disabled.set(false);
    await settle(fixture);
    expect(subject.disabled).toBe(false);

    if (result) {
      subject.click();
      await settle(fixture);
      expect(find(result)).not.toBeNull();
      expect(kept()).toEqual(OWN);
      if (subject.hasAttribute('data-state') && !/frToggle/.test(attributes)) {
        expect(subject.getAttribute('data-state')).toMatch(/^(open|active)$/);
      }
    }
  });

  it.each(Object.entries(ACTIONS).filter(([name]) => name !== 'none'))(
    '%s can start disabled',
    async (_name, [attributes, result]) => {
      const fixture = TestBed.createComponent(
        host(`<frame-popover><div frCollapsible><div frTabs>
          <button class="subject" [disabled]="true" ${attributes}>x</button>
        </div></div></frame-popover>${TEMPLATES}`),
      );
      await settle(fixture);
      expect(find('.subject')!.disabled).toBe(true);
      find('.subject')!.click();
      await settle(fixture);
      expect(find(result)).toBeNull();
    },
  );

  it('gives every tab panel its own id', async () => {
    const group = '<div frTabs><button frTabsTrigger value="a">a</button><p frTabsContent value="a">a</p></div>';
    const fixture = TestBed.createComponent(host(group + group));
    await settle(fixture);
    const ids = Array.from(document.querySelectorAll('[role="tabpanel"]')).map((panel) => panel.id);
    const controlled = Array.from(document.querySelectorAll('[role="tab"]')).map((tab) =>
      tab.getAttribute('aria-controls'),
    );

    expect(new Set(ids).size).toBe(2);
    expect(controlled).toEqual(ids);
  });

  const nested = Object.entries(CONTAINERS).flatMap(([outer, [before, after]]) =>
    Object.entries(OVERLAYS).map(([inner, [template, panel]]) => [
      `${inner} in ${outer}`,
      `${before}${template}${after}${TEMPLATES}`,
      panel,
    ]),
  );

  it.each(nested)('%s closes on its own', async (_name, template, panel) => {
    const fixture = TestBed.createComponent(host(template));
    await settle(fixture);
    find('.outer')!.click();
    await settle(fixture);
    expect(find('.box')).not.toBeNull();

    const inner = find('.box .inner, .box .frame-date-picker__trigger')!;
    inner.focus();
    inner.click();
    await settle(fixture);
    expect(find(panel)).not.toBeNull();
    expect(find('.box')).not.toBeNull();

    // A click inside the inner panel is no click outside the container.
    find(panel)!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    find(panel)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle(fixture);
    expect(find('.box')).not.toBeNull();

    const escape = async () => {
      (document.activeElement ?? document.body).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true, cancelable: true }),
      );
      await settle(fixture);
    };
    await escape();
    await gone(panel);
    expect(find('.box')).not.toBeNull();
    expect(document.activeElement?.closest('cdk-dialog-container, .box')).not.toBeNull();

    await escape();
    await gone('.box');
  });
});
