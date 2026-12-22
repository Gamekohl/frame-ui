import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import type { Options, PackageManager } from './args.js';
import { dependencyRange, type Workspace } from './workspace.js';

export interface InstallPlan {
  command: PackageManager;
  args: string[];
  display: string;
}

/** Plans the install of the packages (`name` to version) that package.json does not list yet. */
export function planInstall(
  workspace: Workspace,
  options: Options,
  packages: Record<string, string>,
): InstallPlan | undefined {
  const missing = Object.keys(packages)
    .filter((name) => !dependencyRange(workspace, name))
    .map((name) => `${name}@${packages[name]}`);

  if (options.skipInstall || missing.length === 0) {
    return undefined;
  }

  const command = options.packageManager ?? detectPackageManager(workspace);
  const args = [command === 'npm' ? 'install' : 'add', ...missing];

  return { command, args, display: [command, ...args].join(' ') };
}

export function runInstall(cwd: string, plan: InstallPlan): void {
  // Package managers are .cmd files on Windows, which only cmd.exe can start.
  const [command, args] =
    process.platform === 'win32'
      ? ['cmd.exe', ['/d', '/s', '/c', plan.command, ...plan.args]]
      : [plan.command, plan.args];
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`"${plan.display}" failed. No source files were changed.`);
  }
}

function detectPackageManager({ cwd, packageJson }: Workspace): PackageManager {
  const configured = packageJson.packageManager?.match(/^(npm|pnpm|yarn|bun)@/)?.[1];

  if (configured) {
    return configured as PackageManager;
  }

  const has = (file: string) => fs.existsSync(path.join(cwd, file));

  if (has('pnpm-lock.yaml')) return 'pnpm';
  if (has('yarn.lock')) return 'yarn';
  if (has('bun.lock') || has('bun.lockb')) return 'bun';

  return 'npm';
}
