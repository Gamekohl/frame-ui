import { COMPONENT_DOCS } from './component-docs';

// The packages ship these examples, so they should run after a copy.
describe('usage examples', () => {
  it.each(Object.entries(COMPONENT_DOCS))('%s is complete', async (slug, load) => {
    const text = (await load()).usage?.map(({ code }) => code).join('\n') ?? '';
    const bound = [...text.matchAll(/\]="(\w+)"/g)].map((match) => match[1]);

    expect(text).toContain(`from '@frame-ui-ng/components/${slug}'`);
    expect(bound.filter((name) => !defines(text, name))).toEqual([]);

    if (text.includes('[formControl]')) expect(text).toMatch(/import .*\bReactiveFormsModule\b/);
    if (text.includes('routerLink=')) expect(text).toMatch(/import .*\bRouterLink\b/);
  });
});

/** As a class member, a template reference, or a template variable. */
function defines(text: string, name: string): boolean {
  return (
    /^(true|false|null|\d+)$/.test(name) ||
    new RegExp(
      `^(readonly |private |protected )*${name}\\b.* = |#${name}\\b|let[ -]${name}\\b|@for \\(${name} of`,
      'm',
    ).test(text)
  );
}
