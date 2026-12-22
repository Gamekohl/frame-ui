import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DocsTokenInspectorComponent } from './docs-token-inspector';

@Component({
  template: ` <div class="frame-card" data-part="card"><p data-part="text">Text</p></div> `,
})
class Preview {}

describe('DocsTokenInspectorComponent', () => {
  async function create() {
    const fixture = TestBed.createComponent(DocsTokenInspectorComponent);
    fixture.componentRef.setInput('component', Preview);
    fixture.componentRef.setInput(
      'defaults',
      '--frame-card-spacing: 1rem;\n--frame-card-gap: 2px;',
    );
    fixture.componentRef.setInput('targets', [
      { id: 'card', label: 'Card', selector: '[data-part=card]', tokens: ['--frame-card-spacing'] },
      { id: 'text', label: 'Text', selector: '[data-part=text]', tokens: ['--frame-card-gap'] },
      { id: 'gone', label: 'Gone', selector: '[data-part=gone]', tokens: ['--frame-card-gap'] },
    ]);
    await fixture.whenStable();

    const host: HTMLElement = fixture.nativeElement;
    const field = () => host.querySelector<HTMLInputElement>('input[type=text]')!;

    return {
      host,
      field,
      css: () => fixture.componentInstance.css(),
      type: async (value: string, event = 'input') => {
        field().value = value;
        field().dispatchEvent(new Event(event, { bubbles: true }));
        await fixture.whenStable();
      },
      click: async (element: Element) => {
        element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await fixture.whenStable();
      },
    };
  }

  it('lists the parts that exist and selects the innermost one clicked in the preview', async () => {
    const { host, field, click } = await create();

    expect([...host.querySelectorAll('[aria-pressed]')].map((b) => b.textContent!.trim())).toEqual([
      'Card',
      'Text',
    ]);
    expect(field().value).toBe('1rem');

    await click(host.querySelector('p')!);

    expect(host.querySelector('[aria-pressed=true]')!.textContent).toContain('Text');
    expect(field().value).toBe('2px');
  });

  it('applies a change to the preview and returns the same rule as CSS', async () => {
    const { host, css, field, type } = await create();

    await type('3rem; } body { color: red');

    expect(css()).toBe(
      '.my-theme .frame-card {\n  --frame-card-spacing: 3rem  body  color: red;\n}',
    );

    await type('3rem;');

    expect(css()).toBe('.my-theme .frame-card {\n  --frame-card-spacing: 3rem;\n}');
    expect(host.querySelector('style')!.textContent).toContain(
      '.docs-token-inspector__preview .frame-card {\n  --frame-card-spacing: 3rem !important;',
    );

    await type('');
    expect(field().value).toBe('');

    await type('', 'change');
    expect(field().value).toBe('1rem');
    expect(css()).toBe('');
  });
});
