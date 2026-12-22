import path from 'node:path';
import { parseArgs as parseNodeArgs } from 'node:util';

export interface Options {
  cwd: string;
  project?: string;
  packageManager?: PackageManager;
  theme?: Theme;
  tokens: boolean;
  charts: boolean;
  fields?: string;
  path?: string;
  dryRun: boolean;
  skipInstall: boolean;
  force: boolean;
  fix: boolean;
  yes: boolean;
}

export type Theme = 'class' | 'data-theme';
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export interface ParsedArgs {
  command: string;
  args: string[];
  options: Options;
}

export function parseArgs(argv: string[]): ParsedArgs {
  const { values, positionals } = parseNodeArgs({
    args: argv,
    allowPositionals: true,
    allowNegative: true,
    options: {
      charts: { type: 'boolean', default: false },
      cwd: { type: 'string', default: process.cwd() },
      'dry-run': { type: 'boolean', default: false },
      fields: { type: 'string', short: 'f' },
      fix: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
      'package-manager': { type: 'string' },
      path: { type: 'string' },
      project: { type: 'string' },
      'skip-install': { type: 'boolean', default: false },
      theme: { type: 'string' },
      tokens: { type: 'boolean', default: true },
      yes: { type: 'boolean', short: 'y', default: false },
    },
  });
  const [command = 'help', ...args] = positionals;

  return {
    command: values.help ? 'help' : command,
    args,
    options: {
      cwd: path.resolve(values.cwd),
      project: values.project,
      packageManager: oneOf('--package-manager', values['package-manager'], [
        'npm',
        'pnpm',
        'yarn',
        'bun',
      ]),
      theme: oneOf('--theme', values.theme, ['class', 'data-theme']),
      tokens: values.tokens,
      charts: values.charts,
      fields: values.fields,
      path: values.path,
      dryRun: values['dry-run'],
      skipInstall: values['skip-install'],
      force: values.force,
      fix: values.fix,
      yes: values.yes,
    },
  };
}

function oneOf<T extends string>(
  option: string,
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  if (value !== undefined && !allowed.includes(value as T)) {
    throw new Error(`${option} must be one of: ${allowed.join(', ')}.`);
  }

  return value as T | undefined;
}
