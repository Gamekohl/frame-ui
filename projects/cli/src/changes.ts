import fs from 'node:fs';
import path from 'node:path';

import type { Options } from './args.js';
import { runInstall, type InstallPlan } from './package-manager.js';

export interface Change {
  file: string;
  before: string | null;
  after: string;
  summary: string;
}

export interface Plan {
  changes: Change[];
  install?: InstallPlan;
  notes: string[];
}

export function newFile(file: string, content: string, summary: string, options: Options): Change {
  const exists = fs.existsSync(file);

  if (exists && !options.force) {
    throw new Error(
      `${path.relative(options.cwd, file)} already exists. Pass --force to replace it or --path for another folder.`,
    );
  }

  return { file, before: exists ? fs.readFileSync(file, 'utf8') : null, after: content, summary };
}

export function printPlan(plan: Plan, options: Options): void {
  if (plan.install) {
    if (plan.install.replaces) console.log(`  remove  ${plan.install.replaces}  part of @frame-ui-ng/components now`);
    console.log(`  run     ${plan.install.display}`);
  }

  for (const change of plan.changes) {
    const action = change.before === null ? 'create' : 'update';
    console.log(`  ${action}  ${path.relative(options.cwd, change.file)}  ${change.summary}`);
  }
}

export function applyPlan(plan: Plan, options: Options): void {
  if (plan.changes.length === 0 && !plan.install) {
    console.log('Nothing to change.');
  } else if (options.dryRun) {
    console.log('Planned changes (nothing was written):');
    printPlan(plan, options);
  } else {
    // First, so a failed install leaves the source files alone.
    if (plan.install) {
      runInstall(options.cwd, plan.install);
    }

    for (const { file, before, after } of plan.changes) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, before?.includes('\r\n') ? after.replace(/\r?\n/g, '\r\n') : after);
    }

    printPlan(plan, options);
  }

  for (const note of plan.notes) {
    console.log(`\n${note}`);
  }
}
