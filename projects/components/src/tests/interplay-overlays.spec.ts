import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterLink, provideRouter, Router } from '@angular/router';

import {
  FR_MODAL_DATA,
  FrButtonModule,
  FrCommandModule,
  FrConfirmPopoverModule,
  FrDropdownMenuModule,
  FrModalModule,
  FrModalService,
  FrPopoverModule,
  FrSidebarModule,
  FrSidebarProvider,
  FrToggleModule,
  FrTooltipModule,
  FrVirtualScrollModule,
} from '../public-api';

@Component({
  imports: [FrPopoverModule, FrConfirmPopoverModule, FrCommandModule, FrModalModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <frame-popover>
      <button class="popover" [frPopoverTrigger]="content">Filter</button>
      <ng-template #content="frPopoverContent" frPopoverContent>
        <div frPopoverPanel><input class="inside" /></div>
      </ng-template>
    </frame-popover>
    <button class="confirm" frConfirmPopover="Delete?" (frConfirmPopoverConfirmed)="confirmed.set(true)">
      Delete
    </button>
    <button class="modal" [frModalTrigger]="modal">Open</button>
    <ng-template #modal="frModalContent" frModalContent>
      <div frModalPanel>
        <frame-popover>
          <button class="nested" [frPopoverTrigger]="command">Owner</button>
          <ng-template #command="frPopoverContent" frPopoverContent>
            <div frPopoverPanel>
              <div frCommand closeOnSelect>
                <button frCommandItem value="mira">Mira</button>
              </div>
            </div>
          </ng-template>
        </frame-popover>
      </div>
    </ng-template>
  `,
})
class PopoverHost {
  readonly confirmed = signal(false);
}

@Component({
  imports: [FrDropdownMenuModule, FrModalModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div frDropdownMenu>
      <button class="menu" [frDropdownMenuTrigger]="menu" (opened)="opened.set(true)">Menu</button>
    </div>
    <ng-template #menu="frDropdownMenuContent" frDropdownMenuContent>
      <div frDropdownMenuPanel>
        <button class="edit" frDropdownMenuItem [frModalTrigger]="modal">Edit</button>
        <a class="link" frDropdownMenuItem routerLink="/away" disabled>Away</a>
        <button class="column" frDropdownMenuCheckboxItem [closeOnSelect]="false">Name</button>
      </div>
    </ng-template>
    <ng-template #modal="frModalContent" frModalContent>
      <div frModalPanel><p class="modal-text">{{ text() }}</p></div>
    </ng-template>
  `,
})
class MenuHost {
  readonly opened = signal(false);
  readonly text = signal('Edit me');
}

@Component({
  imports: [FrButtonModule, FrSidebarModule, FrToggleModule, FrTooltipModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div frSidebarProvider #sidebar="frSidebarProvider">
      <aside frSidebar><a class="nav" frSidebarMenuButton routerLink="/away">Away</a></aside>
    </div>
    <a class="blocked" frButton routerLink="/away" [disabled]="blocked()">Pay</a>
    <button class="toggle" frToggle defaultPressed frTooltip="Bold">B</button>
    <button class="icon" frIconButton [attr.aria-label]="'Close'">x</button>
    <button class="hint" [disabled]="blocked()" frTooltip="Not yet">Ship</button>
  `,
})
class LinkHost {
  readonly blocked = signal(true);
}

@Component({ template: `<h2>{{ data.title }}</h2>` })
class TaskComponent {
  readonly data = inject<{ title: string }>(FR_MODAL_DATA);
}

@Component({
  imports: [FrVirtualScrollModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div frVirtualViewport [itemSize]="20">
      <div frVirtualContent>
        <input
          *frVirtualFor="let item of items(); trackBy: byId"
          [attr.data-id]="item.id"
        />
      </div>
    </div>
  `,
})
class VirtualHost {
  readonly ids = signal([1, 2, 3]);
  readonly items = computed(() => this.ids().map((id) => ({ id })));
  readonly byId = (_: number, item: { id: number }) => item.id;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
}

async function render<T>(host: new () => T): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(host);
  await settle(fixture);
  return fixture;
}

const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

describe('overlays, menus and links working together', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  afterEach(() => document.querySelector('.cdk-overlay-container')?.remove());

  it('moves focus into a popover and back to its trigger', async () => {
    const fixture = await render(PopoverHost);
    find('.popover').focus();
    find('.popover').click();
    await settle(fixture);
    expect(document.activeElement?.closest('.frame-popover__content')).not.toBeNull();

    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await settle(fixture);
    expect(find('.frame-popover__content')).toBeNull();
    expect(document.activeElement).toBe(find('.popover'));
  });

  it('lets the keyboard reach the buttons of a confirm popover', async () => {
    const fixture = await render(PopoverHost);
    find('.confirm').click();
    await settle(fixture);
    expect(document.activeElement?.closest('.frame-confirm-popover__content')).not.toBeNull();

    find('.frame-confirm-popover__footer button:last-child').click();
    await settle(fixture);
    expect(fixture.componentInstance.confirmed()).toBe(true);
    expect(document.activeElement).toBe(find('.confirm'));
  });

  it('closes the popover around a command menu, not the modal behind it', async () => {
    const fixture = await render(PopoverHost);
    find('.modal').click();
    await settle(fixture);
    find('.nested').click();
    await settle(fixture);
    find('[frCommandItem], .frame-command__item').click();
    await settle(fixture);

    expect(find('.frame-command')).toBeNull();
    expect(find('.frame-modal__panel').hasAttribute('data-closing')).toBe(false);
  });

  it('opens a modal from a menu item and keeps it alive', async () => {
    const fixture = await render(MenuHost);
    find('.menu').click();
    await settle(fixture);
    expect(fixture.componentInstance.opened()).toBe(true);

    find('.edit').click();
    await settle(fixture);
    expect(find('.edit')).toBeNull();
    expect(find('.modal-text').textContent).toBe('Edit me');

    fixture.componentInstance.text.set('Changed');
    await settle(fixture);
    expect(find('.modal-text').textContent).toBe('Changed');
  });

  it('keeps the menu open for toggles and ignores disabled links', async () => {
    const fixture = await render(MenuHost);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    find('.menu').click();
    await settle(fixture);

    find('.column').click();
    await settle(fixture);
    expect(find('.column').getAttribute('aria-checked')).toBe('true');

    find('.link').click();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('blocks disabled links and lets enabled ones through', async () => {
    const fixture = await render(LinkHost);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    find('.blocked').click();
    expect(navigate).not.toHaveBeenCalled();

    fixture.componentInstance.blocked.set(false);
    await settle(fixture);
    find('.blocked').click();
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('closes the mobile sidebar after following a link', async () => {
    const fixture = await render(LinkHost);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const sidebar = fixture.debugElement.children[0].injector.get(FrSidebarProvider);
    sidebar.isMobile.set(true);

    sidebar.setOpenMobile(true);
    find('.nav').click();
    expect(sidebar.openMobile()).toBe(false);

    sidebar.setOpenMobile(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(sidebar.openMobile()).toBe(false);

    sidebar.setOpenMobile(true);
    find('.frame-sidebar').click();
    expect(sidebar.openMobile()).toBe(true);
    find('.frame-sidebar-provider').click();
    expect(sidebar.openMobile()).toBe(false);
  });

  it('shares a host between tooltip and toggle, and unwraps re-enabled buttons', async () => {
    const fixture = await render(LinkHost);
    const toggle = find('.toggle');
    toggle.dispatchEvent(new MouseEvent('mouseenter'));
    await settle(fixture);
    expect(toggle.getAttribute('data-state')).toBe('on');
    expect(toggle.getAttribute('data-tooltip-state')).toBe('open');
    expect(find('.icon').getAttribute('aria-label')).toBe('Close');

    expect(find('.hint').parentElement!.className).toBe('frame-tooltip__disabled-trigger');
    fixture.componentInstance.blocked.set(false);
    await settle(fixture);
    expect(find('.frame-tooltip__disabled-trigger')).toBeNull();
  });

  it('never mistakes modal data for configuration', () => {
    const modal = TestBed.inject(FrModalService);
    const ref = modal.open(TaskComponent, { title: 'Write tests' }, {});
    ref.componentRef!.changeDetectorRef.detectChanges();
    expect(find('cdk-dialog-container h2').textContent).toBe('Write tests');
  });

  it('keeps virtual rows with their record when trackBy is set', async () => {
    const fixture = await render(VirtualHost);
    const row = find<HTMLInputElement>('[data-id="2"]');
    row.value = 'typed';

    fixture.componentInstance.ids.set([9, 3, 2]);
    await settle(fixture);
    const ids = Array.from(document.querySelectorAll('[data-id]')).map((e) => e.getAttribute('data-id'));
    expect(ids).toEqual(['9', '3', '2']);
    expect(find('[data-id="2"]')).toBe(row);
    expect(row.value).toBe('typed');
  });
});
