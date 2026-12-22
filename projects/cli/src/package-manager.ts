import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import type { Options, PackageManager } from './args.js';
import { dependencyRange, FOUNDATION, installedVersion, majorVersion, readJson, type PackageJson, type Workspace } from './workspace.js';

export interface InstallPlan {
  command: PackageManager;
  args: string[];
  display: string;
  /** A listed package that the new ones replace and that would block them. */
  replaces?: string;
}

/** Plans the install of the packages (`name` to version) that are not listed yet or have an older major version. */
export function planInstall(
  workspace: Workspace,
  options: Options,
  packages: Record<string, string>,
): InstallPlan | undefined {
  const missing = Object.keys(packages)
    .filter((name) => {
      const range = dependencyRange(workspace, name);
      const current = majorVersion(installedVersion(workspace.cwd, name) ?? range);
      return !range || (current !== undefined && current < majorVersion(packages[name])!);
    })
    .map((name) => `${name}@${packages[name]}`);

  if (options.skipInstall || missing.length === 0) {
    return undefined;
  }

  const command = options.packageManager ?? detectPackageManager(workspace);
  const args = [command === 'npm' ? 'install' : 'add', ...missing];

  const replaces = '@frame-ui-ng/components' in packages && dependencyRange(workspace, FOUNDATION) ? FOUNDATION : undefined;

  return { command, args, display: [command, ...args].join(' '), replaces };
}

export function runInstall(cwd: string, plan: InstallPlan): void {
  // Package managers are .cmd files on Windows, which only cmd.exe can start.
  const [command, args] =
    process.platform === 'win32'
      ? ['cmd.exe', ['/d', '/s', '/c', plan.command, ...plan.args]]
      : [plan.command, plan.args];
  const file = path.join(cwd, 'package.json');
  const before = fs.readFileSync(file, 'utf8');

  if (plan.replaces) {
    fs.writeFileSync(file, withoutDependency(file, before, plan.replaces));
  }

  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });

  if (plan.replaces && result.status !== 0) {
    fs.writeFileSync(file, before);
  }

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`"${plan.display}" failed. No source files were changed.`);
  }
}

function withoutDependency(file: string, text: string, name: string): string {
  const json = readJson<PackageJson>(file);
  delete json.dependencies?.[name];
  delete json.devDependencies?.[name];
  return `${JSON.stringify(json, null, text.match(/^[ \t]+/m)?.[0] ?? 2)}\n`;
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
