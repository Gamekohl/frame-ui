import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { DocsTocComponent } from './docs-toc';

describe('DocsTocComponent', () => {
  let intersect: (id: string) => void;

  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: unknown[]) => void) {
          intersect = (id) =>
            callback([{ isIntersecting: true, target: { id }, boundingClientRect: { top: 0 } }]);
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="toc-test"><section id="a"></section><section id="b"></section><section id="c"></section></div>',
    );
  });

  afterEach(() => {
    document.getElementById('toc-test')?.remove();
    vi.unstubAllGlobals();
  });

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocsTocComponent);
    fixture.componentRef.setInput(
      'items',
      ['a', 'b', 'c'].map((id) => ({ id, title: id })),
    );
    await fixture.whenStable();
    await vi.waitFor(() => expect(fixture.componentInstance.activeId()).not.toBeNull());
    return fixture;
  }

  it('starts at the section in the URL', async () => {
    history.replaceState(null, '', '#c');
    const fixture = await render();
    history.replaceState(null, '', location.pathname);

    intersect('b');
    expect(fixture.componentInstance.activeId()).toBe('c');
  });

  it('keeps a clicked link active until the user scrolls', async () => {
    const fixture = await render();
    expect(fixture.componentInstance.activeId()).toBe('a');

    fixture.nativeElement.querySelectorAll('a')[2].click();
    intersect('b');
    expect(fixture.componentInstance.activeId()).toBe('c');

    window.dispatchEvent(new Event('wheel'));
    intersect('b');
    expect(fixture.componentInstance.activeId()).toBe('b');
  });
});
