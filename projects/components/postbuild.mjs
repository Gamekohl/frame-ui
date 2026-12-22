// Runs after `ng build components` and `ng build charts`: writes one minified stylesheet per
// component with a map of who needs which, adds the usage examples, and removes source maps.
import { readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build, buildSync } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const components = join(here, '../../dist/components');
const charts = join(here, '../../dist/charts');

const bundle = (contents, resolveDir) =>
  buildSync({
    stdin: { contents, resolveDir, loader: 'css' },
    bundle: true,
    minify: true,
    write: false,
  }).outputFiles[0].text.trim();

const files = new Map();
for (const [line, folder, file] of readFileSync(join(here, 'styles.css'), 'utf8').matchAll(
  /@import '\.\/([\w-]+)\/.*?([\w-]+)\.css';/g,
)) {
  const name = folder === 'src' ? file : folder;
  files.set(name, [...(files.get(name) ?? []), line]);
}

rmSync(join(components, 'styles'), { recursive: true, force: true });
mkdirSync(join(components, 'styles'));
const styles = new Map(
  [...files].map(([name, imports]) => [name, bundle(imports.join('\n'), here)]),
);
styles.forEach((css, name) => writeFileSync(join(components, `styles/${name}.css`), css));
writeFileSync(
  join(components, 'styles.css'),
  [...styles.keys()].map((name) => `@import './styles/${name}.css';\n`).join(''),
);
writeFileSync(join(charts, 'styles.css'), bundle("@import './styles.css';", join(here, '../charts')));

for (const root of [components, charts]) {
  const folder = join(root, 'fesm2022');
  for (const file of readdirSync(folder)) {
    if (file.endsWith('.map')) {
      rmSync(join(folder, file));
    } else {
      const code = readFileSync(join(folder, file), 'utf8');
      writeFileSync(join(folder, file), code.replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n'));
    }
  }
}

// styles/entries.json tells the CLI which stylesheets an import needs: those of all imported
// entries, and those that define a class the templates use.
const definedIn = [...styles].map(([name, css]) => [name, new Set(css.match(/(?<=\.)frame-[\w-]+/g))]);
const code = (entry) =>
  readFileSync(join(components, `fesm2022/frame-ui-ng-components-${entry}.mjs`), 'utf8');
const closure = (entry, found = new Set()) => {
  if (!found.has(entry)) {
    found.add(entry);
    for (const [, name] of code(entry).matchAll(/from ["']@frame-ui-ng\/components\/([\w-]+)["']/g)) {
      closure(name, found);
    }
  }
  return found;
};
const entries = {};
for (const file of readdirSync(join(components, 'fesm2022'))) {
  const entry = file.match(/^frame-ui-ng-components-(.+)\.mjs$/)?.[1];
  if (!entry) continue;

  const needed = closure(entry);
  const used = [...needed].flatMap((name) =>
    [...code(name).matchAll(/classAttribute: "([^"]*)"|class="([^"]*)"/g)].flatMap((match) =>
      (match[1] ?? match[2]).split(/\s+/),
    ),
  );
  for (const name of used) {
    const owners = definedIn.filter(([, classes]) => classes.has(name)).map(([owner]) => owner);
    if (name !== 'frame-corner-handles' && owners.length > 0 && !owners.some((owner) => needed.has(owner))) {
      needed.add(owners[0]);
    }
  }
  entries[entry] = [...styles.keys()].filter((name) => needed.has(name));
}
writeFileSync(join(components, 'styles/entries.json'), JSON.stringify(entries));

// examples.json gives the CLI and its MCP server the examples from the docs. They ship with the
// packages, so they always match the installed version. The docs of a component also import its
// Angular preview, which cannot run here.
const { outputFiles } = await build({
  stdin: {
    contents: `export { COMPONENT_DOCS } from './docs/component-docs';
      export { chartExamples } from './charts/chart-examples.data';`,
    resolveDir: join(here, '../docs/src/app/pages'),
  },
  bundle: true,
  write: false,
  format: 'esm',
  plugins: [
    {
      name: 'skip-previews',
      setup({ onResolve, onLoad }) {
        onResolve({ filter: /\/previews\// }, ({ path }) => ({ path, namespace: 'preview' }));
        onLoad({ filter: /.*/, namespace: 'preview' }, () => ({ contents: 'module.exports = {};' }));
      },
    },
  ],
});
const { COMPONENT_DOCS, chartExamples } = await import(
  `data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`
);
const text = (blocks) => blocks.map((block) => block.code.trim()).join('\n\n');
const examples = {};
for (const [slug, load] of Object.entries(COMPONENT_DOCS)) {
  examples[slug] = text((await load()).usage);
}
writeFileSync(join(components, 'examples.json'), JSON.stringify(examples));
writeFileSync(
  join(charts, 'examples.json'),
  JSON.stringify({
    charts: chartExamples
      .filter((example) => example.featured)
      .map((example) => `${example.title}\n\n${text(example.code)}`)
      .join('\n\n'),
  }),
);

console.log(`Wrote ${styles.size} stylesheets and ${Object.keys(examples).length + 1} examples.`);
