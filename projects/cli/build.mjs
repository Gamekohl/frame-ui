// Compiles the CLI and exports the blocks shown in the docs, so both always offer the same code.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(here(file), 'utf8'));

rmSync(here('dist'), { recursive: true, force: true });
execFileSync(
  process.execPath,
  [createRequire(import.meta.url).resolve('typescript/bin/tsc'), '-p', here('tsconfig.json')],
  { stdio: 'inherit' },
);

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\.?\/[^.]+(\.\w+)?$/.test(specifier) && !/\.[jt]s$/.test(specifier) ? `${specifier}.ts` : specifier, context),
  load(url, context, next) {
    if (!url.endsWith('.ts')) {
      return next(url, context);
    }

    // The previews are Angular components of the docs app; only the code strings are needed.
    const source = readFileSync(fileURLToPath(url), 'utf8').replace(
      /import \{ (\w+)[^}]*\} from '\.\/[\w-]+-preview';/,
      'const $1 = null;',
    );
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });

    return { format: 'module', shortCircuit: true, source: outputText };
  },
});

const implementations = {};
for (const file of ['authentication/auth-blocks.data.ts', 'dashboard/dashboard-blocks.data.ts']) {
  const module = await import(new URL(`../docs/src/app/pages/blocks/${file}`, import.meta.url).href);
  Object.assign(implementations, ...Object.values(module));
}

const blocks = readJson('../docs/public/content/blocks/blocks.json').flatMap((category) =>
  category.blocks.map(({ id, title, description }) => {
    const code = implementations[id]?.componentCode;

    if (!code) {
      throw new Error(`Block "${id}" has no code. Add its data file to projects/cli/build.mjs.`);
    }

    return { id, title, description, category: category.title, code };
  }),
);
const iconsVersion = readJson('../../package.json').dependencies['@ng-icons/core'].match(/\d+/)[0];

writeFileSync(here('dist/blocks.json'), JSON.stringify({ iconsVersion, blocks }, null, 2));
console.log(`CLI built with ${blocks.length} blocks.`);
