import type { Options } from '../args.js';
import { readCatalog, type Member } from '../catalog.js';

export function runInfo(name: string | undefined, options: Options): void {
  console.log(
    name
      ? describeComponent(options.cwd, name)
      : `${listComponents(options.cwd)}\n\nDetails: npx @frame-ui-ng/cli info <component>`,
  );
}

export function listComponents(cwd: string): string {
  return readCatalog(cwd)
    .map((entry) => entry.slug)
    .join('\n');
}

export function describeComponent(cwd: string, name: string): string {
  const catalog = readCatalog(cwd);
  const normalize = (value: string) => value.toLowerCase().replace(/^frame-|[-\s]/g, '');
  const query = normalize(name);
  // `date-picker`, `DatePicker`, `FrDatePicker`, and `frame-date-picker` all work.
  const entry =
    catalog.find((item) => normalize(item.slug) === query) ??
    catalog.find((item) => [...item.primitives, ...item.helpers].some(({ name }) => [query, `fr${query}`].includes(normalize(name))));

  if (!entry) {
    const similar = catalog.filter((item) => normalize(item.slug).includes(query) || query.includes(normalize(item.slug)));
    throw new Error(
      `No component "${name}".` +
        (similar.length ? ` Did you mean ${similar.map((item) => item.slug).join(' or ')}?` : ' Run "npx @frame-ui-ng/cli info" for the list.'),
    );
  }

  const names = [...(entry.module ? [entry.module] : entry.primitives.map((item) => item.name)), ...entry.helpers.map((item) => item.name)];
  const lines = [`import { ${names.join(', ')} } from '${entry.importPath}';`];

  for (const primitive of entry.primitives) {
    lines.push(`\n${primitive.name}  ${primitive.selector}`);
    if (primitive.description) lines.push(`  ${primitive.description}`);
    if (primitive.exportAs) lines.push(`  #ref="${primitive.exportAs}"`);
    lines.push(...primitive.inputs.map((input) => `  [${input.name}]${input.required ? '*' : ''}${typeOf(input)}`));
    lines.push(...primitive.outputs.map((output) => `  (${output.name})${typeOf(output)}`));
  }

  for (const helper of entry.helpers) {
    lines.push(`\n${helper.name}${helper.name.endsWith('Service') ? `  inject(${helper.name})` : ''}`);
    if (helper.description) lines.push(`  ${helper.description}`);
    lines.push(...helper.members.map((member) => `  ${member}`));
  }

  if (entry.types.length > 0) {
    lines.push('', ...entry.types);
  }

  if (entry.example) {
    lines.push(`\nExample\n\n${entry.example}`);

    if (entry.example.includes('<ng-icon')) {
      lines.push('\n<ng-icon> comes from @ng-icons/core. Any other icon works in its place.');
    }
  }

  const pages: Record<string, string> = { charts: 'charts', theme: 'docs/theming' };
  lines.push(`\nhttps://frame-ui.com/${pages[entry.slug] ?? `docs/components/${entry.slug}`}`);

  return lines.join('\n');
}

function typeOf(member: Member): string {
  return member.type ? `  ${member.type}` : '';
}
