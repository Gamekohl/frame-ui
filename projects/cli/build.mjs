// Compiles the CLI and exports the blocks shown in the docs, so both always offer the same code.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(here(file), 'utf8'));

rmSync(here('dist'), { recursive: true, force: true });
execFileSync(
  process.execPath,
  [createRequire(import.meta.url).resolve('typescript/bin/tsc'), '-p', here('tsconfig.json')],
  { stdio: 'inherit' },
);

const blocks = readJson('../docs/public/content/blocks/blocks.json').flatMap((category) =>
  category.blocks.map(({ id, title, description }) => ({
    id,
    title,
    description,
    category: category.title,
    code: readFileSync(here(`../docs/src/app/pages/blocks/${category.id}/${id}.ts`), 'utf8').replaceAll('\r\n', '\n'),
  })),
);
const iconsVersion = readJson('../../package.json').dependencies['@ng-icons/core'].match(/\d+/)[0];

writeFileSync(here('dist/blocks.json'), JSON.stringify({ iconsVersion, blocks }, null, 2));
console.log(`CLI built with ${blocks.length} blocks.`);
