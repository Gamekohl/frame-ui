import type { Options } from '../args.js';
import { readCatalog, type Member } from '../catalog.js';

export function runInfo(name: string | undefined, options: Options): void {
  const catalog = readCatalog(options.cwd);

  if (!name) {
    console.log(catalog.map((entry) => entry.slug).join('\n'));
    console.log('\nDetails: npx @frame-ui-ng/cli info <component>');
    return;
  }

  const normalize = (value: string) => value.toLowerCase().replaceAll('-', '');
  const query = normalize(name);
  // `date-picker`, `DatePicker`, and `FrDatePicker` all work.
  const entry =
    catalog.find((item) => normalize(item.slug) === query) ??
    catalog.find((item) => item.primitives.some((primitive) => [query, `fr${query}`].includes(normalize(primitive.name))));

  if (!entry) {
    const similar = catalog.filter((item) => normalize(item.slug).includes(query) || query.includes(normalize(item.slug)));
    throw new Error(
      `No component "${name}".` +
        (similar.length ? ` Did you mean ${similar.map((item) => item.slug).join(' or ')}?` : ' Run "npx @frame-ui-ng/cli info" for the list.'),
    );
  }

  console.log(`import { ${entry.module ?? entry.primitives.map((item) => item.name).join(', ')} } from '${entry.importPath}';`);

  for (const primitive of entry.primitives) {
    console.log(`\n${primitive.name}  ${primitive.selector}`);
    if (primitive.description) console.log(`  ${primitive.description}`);
    if (primitive.exportAs) console.log(`  #ref="${primitive.exportAs}"`);
    primitive.inputs.forEach((input) => console.log(`  [${input.name}]${input.required ? '*' : ''}${typeOf(input)}`));
    primitive.outputs.forEach((output) => console.log(`  (${output.name})${typeOf(output)}`));
  }

  const isChart = entry.importPath.endsWith('/charts');
  console.log(`\nhttps://frame-ui.com/${isChart ? 'charts' : `docs/components/${entry.slug}`}`);
}

function typeOf(member: Member): string {
  return member.type ? `  ${member.type}` : '';
}
