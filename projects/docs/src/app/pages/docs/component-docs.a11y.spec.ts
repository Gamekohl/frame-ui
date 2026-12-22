import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import axe from 'axe-core';

import { COMPONENT_DOCS } from './component-docs';

describe('Accessibility of the previews', () => {
  // The dialog, menu, and tooltip previews are checked closed, the way the page shows them first.
  for (const [slug, load] of Object.entries(COMPONENT_DOCS)) {
    it(
      slug,
      async () => {
        TestBed.configureTestingModule({ providers: [provideRouter([])] });
        const doc = await load();
        const problems: string[] = [];

        for (const { id, preview } of [doc.hero, ...(doc.examples ?? [])].flatMap((x) => x ?? [])) {
          if (!preview) {
            continue;
          }

          const fixture = TestBed.createComponent(preview.component);
          Object.entries(preview.inputs ?? {}).forEach(([name, value]) =>
            fixture.componentRef.setInput(name, value),
          );
          document.body.append(fixture.nativeElement);
          fixture.detectChanges();
          await fixture.whenStable();

          const { violations } = await axe.run(fixture.nativeElement, {
            // jsdom draws nothing, so colors cannot be measured. The page rules need a whole page.
            rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
            resultTypes: ['violations'],
          });

          problems.push(
            ...violations.flatMap((rule) =>
              rule.nodes.map((node) => `${id}: ${rule.id}: ${node.html} ${node.failureSummary}`),
            ),
          );
          fixture.destroy();
        }

        expect(problems).toEqual([]);
      },
      30_000,
    );
  }
});
