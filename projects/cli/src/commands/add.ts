import fs from 'node:fs';
import path from 'node:path';

import type { Options } from '../args.js';
import { applyPlan, newFile, type Plan } from '../changes.js';
import { planInstall } from '../package-manager.js';
import { usesTailwind } from '../styles.js';
import { dependencyRange, packageFolder, readJson, readWorkspace, resolveApp } from '../workspace.js';
import { FRAME_VERSION, planSetup } from './init.js';

interface Block {
  id: string;
  title: string;
  description: string;
  category: string;
  code: string;
}

export const { blocks, iconsVersion } = readJson<{ blocks: Block[]; iconsVersion: string }>(
  path.join(import.meta.dirname, '../blocks.json'),
);

export function listBlocks(): string {
  return blocks.map((block) => `${block.id.padEnd(20)} ${block.description}`).join('\n');
}

export function runAdd(ids: string[], options: Options): void {
  if (ids.length === 0) {
    console.log(listBlocks());
    console.log('\nAdd one with "npx @frame-ui-ng/cli add <name>". Previews: https://frame-ui.com/blocks');
    return;
  }

  applyPlan(planAdd(ids, options), options);
}

export function planAdd(ids: string[], options: Options): Plan {
  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);

  if (!dependencyRange(workspace, '@frame-ui-ng/components')) {
    throw new Error('FrameUI is not set up here. Run "npx @frame-ui-ng/cli init" first.');
  }

  const selected = ids.map((id) => {
    const block = blocks.find((item) => item.id === id);

    if (block) {
      return block;
    }

    const library = packageFolder(options.cwd, '@frame-ui-ng/components');

    throw new Error(
      library && fs.existsSync(path.join(library, id))
        ? `"${id}" is a component and already installed. Run "npx @frame-ui-ng/cli info ${id}" to see how to use it.`
        : `Unknown block "${id}". Available: ${blocks.map((item) => item.id).join(', ')}.`,
    );
  });

  const changes = selected.map((block) =>
    newFile(
      path.join(app.sourceRoot, 'app', options.path ?? '', block.id, `${block.id}.ts`),
      block.code.replace("selector: 'app-", `selector: '${app.prefix}-`),
      block.title.toLowerCase(),
      options,
    ),
  );
  const notes = selected.map((block) => {
    const name = block.code.match(/export class (\w+)/)![1];
    return `Route: { path: '${block.id}', loadComponent: () => import('./${path.posix.join(options.path ?? '', block.id, block.id)}').then((m) => m.${name}) }`;
  });

  if (!app.styles.some((file) => fs.existsSync(file) && usesTailwind(fs.readFileSync(file, 'utf8')))) {
    notes.push('Blocks use Tailwind CSS 4 for their layout. Set it up with "ng add tailwindcss", then run "npx @frame-ui-ng/cli init" again.');
  }

  // Blocks with a chart also need its package and stylesheet.
  const charts = selected.some((block) => block.code.includes("'@frame-ui-ng/charts'"));
  const setup = charts ? planSetup(workspace, app, { ...options, charts }) : undefined;

  return {
    changes: [...changes, ...(setup?.changes ?? [])],
    notes: [...notes, ...(setup?.notes ?? [])],
    install: planInstall(workspace, options, {
      ...(charts ? { '@frame-ui-ng/charts': FRAME_VERSION } : {}),
      '@ng-icons/core': iconsVersion,
      '@ng-icons/tabler-icons': iconsVersion,
    }),
  };
}
