import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FrTree, FrTreeNode } from '../../public-api';

@Component({
  imports: [FrTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <frame-tree
      aria-label="Files"
      [nodes]="nodes()"
      [(selected)]="selected"
      [(expanded)]="expanded"
    />
  `,
})
class TreeHostComponent {
  readonly nodes = signal<readonly FrTreeNode[]>([
    {
      id: 'src',
      label: 'src',
      children: [
        { id: 'app', label: 'app', children: [{ id: 'app.ts', label: 'app.ts' }] },
        { id: 'main.ts', label: 'main.ts' },
      ],
    },
    { id: 'lazy', label: 'lazy', expandable: true },
    { id: 'locked', label: 'locked', disabled: true },
  ]);
  readonly selected = signal<string | null>(null);
  readonly expanded = signal<readonly string[]>([]);
}

describe('Tree', () => {
  function create() {
    const fixture = TestBed.createComponent(TreeHostComponent);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    fixture.detectChanges();
    const items = () => [...element.querySelectorAll<HTMLElement>('[role=treeitem]')];
    const ids = () => items().map((item) => item.dataset['node']);
    const press = (...keys: string[]) =>
      keys.forEach((key) => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );
        fixture.detectChanges();
      });
    const active = () => (document.activeElement as HTMLElement).dataset['node'];

    return { fixture, host: fixture.componentInstance, element, items, ids, press, active };
  }

  afterEach(() => document.body.replaceChildren());

  it('walks, opens, and closes branches with the keyboard', () => {
    const { host, items, ids, press, active } = create();

    expect(ids()).toEqual(['src', 'lazy', 'locked']);
    expect(items().map((item) => item.tabIndex)).toEqual([0, -1, -1]);
    items()[0].focus();

    press('ArrowRight');
    expect(ids()).toEqual(['src', 'app', 'main.ts', 'lazy', 'locked']);
    expect(active()).toBe('src');

    press('ArrowRight', 'ArrowRight', 'ArrowDown');
    expect(active()).toBe('app.ts');
    expect(document.activeElement!.getAttribute('aria-level')).toBe('3');

    press('ArrowLeft');
    expect(active()).toBe('app');
    press('ArrowLeft');
    expect(host.expanded()).toEqual(['src']);

    press('End', 'm');
    expect(active()).toBe('main.ts');
    press('Enter');
    expect(host.selected()).toBe('main.ts');
    expect(document.activeElement!.getAttribute('aria-selected')).toBe('true');
    expect(items().filter((item) => item.tabIndex === 0)).toHaveLength(1);
  });

  it('opens a node before its children are loaded', () => {
    const { fixture, host, items, ids } = create();
    items()[1].click();
    expect(host.expanded()).toEqual(['lazy']);

    host.nodes.set([{ id: 'lazy', label: 'lazy', children: [{ id: 'new', label: 'new' }] }]);
    fixture.detectChanges();
    expect(ids()).toEqual(['lazy', 'new']);
  });

  it('does not select disabled nodes', () => {
    const { host, items } = create();
    items()[2].click();
    expect(host.selected()).toBeNull();
    expect(items()[2].getAttribute('aria-disabled')).toBe('true');
  });
});
