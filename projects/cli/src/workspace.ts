import fs from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import type { Options } from './args.js';
import type { Change } from './changes.js';

type StyleEntry = string | { input?: string };
interface Target {
  options?: { styles?: StyleEntry[] };
}

export interface AngularProject {
  projectType?: string;
  prefix?: string;
  root?: string;
  sourceRoot?: string;
  architect?: Record<string, Target>;
  targets?: Record<string, Target>;
}

/** Part of @frame-ui-ng/components since FrameUI 2. */
export const FOUNDATION = '@frame-ui-ng/foundation';

export interface PackageJson {
  packageManager?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

export interface Workspace {
  cwd: string;
  projects: Record<string, AngularProject>;
  packageJson: PackageJson;
}

export interface App {
  name: string;
  /** Absolute path to `src`. */
  sourceRoot: string;
  prefix: string;
  /** Global stylesheets of the build target, absolute or package names. */
  styles: string[];
}

export function readWorkspace(cwd: string): Workspace {
  const file = path.join(cwd, 'angular.json');

  if (!fs.existsSync(file)) {
    throw new Error(`No angular.json in ${cwd}. Run this in your workspace root or pass --cwd.`);
  }

  const packageJson = path.join(cwd, 'package.json');

  return {
    cwd,
    projects: readJson<{ projects?: Record<string, AngularProject> }>(file).projects ?? {},
    packageJson: fs.existsSync(packageJson) ? readJson<PackageJson>(packageJson) : {},
  };
}

export function applicationNames(workspace: Workspace): string[] {
  return Object.keys(workspace.projects).filter(
    (name) => workspace.projects[name].projectType === 'application',
  );
}

export function resolveApp(workspace: Workspace, options: Options): App {
  const names = applicationNames(workspace);
  const name = options.project ?? (names.length === 1 ? names[0] : undefined);

  if (!name) {
    throw new Error(
      names.length === 0
        ? 'No Angular application was found in angular.json.'
        : `There are several applications (${names.join(', ')}). Pass --project <name>.`,
    );
  }

  const project = workspace.projects[name];

  if (!project) {
    throw new Error(`Project "${name}" was not found. Available: ${names.join(', ')}.`);
  }

  const target = (project.architect ?? project.targets)?.['build'];

  return {
    name,
    prefix: project.prefix || 'app',
    sourceRoot: path.join(
      workspace.cwd,
      project.sourceRoot ?? path.join(project.root ?? '', 'src'),
    ),
    styles: (target?.options?.styles ?? [])
      .map((style) => (typeof style === 'string' ? style : (style.input ?? '')))
      .filter(Boolean)
      .map((style) => {
        const file = path.join(workspace.cwd, style);
        return fs.existsSync(file) ? file : style;
      }),
  };
}

/** Edits the global stylesheets of the app in angular.json. */
export function editBuildStyles(
  workspace: Workspace,
  app: App,
  summary: string,
  edit: (styles: StyleEntry[]) => StyleEntry[],
): Change {
  const file = path.join(workspace.cwd, 'angular.json');
  const before = fs.readFileSync(file, 'utf8');
  const json = readJson<{ projects: Record<string, AngularProject> }>(file);
  const project = json.projects[app.name];
  const build = (project.architect ?? project.targets)?.['build'];

  if (!build) {
    throw new Error(`Project "${app.name}" has no build target in angular.json.`);
  }

  build.options ??= {};
  build.options.styles = edit(build.options.styles ?? []);

  return {
    file,
    before,
    after: `${JSON.stringify(json, null, before.match(/^[ \t]+/m)?.[0] ?? 2)}\n`,
    summary,
  };
}

export function sourceFiles(folder: string, extension = /\.ts$/): string[] {
  return fs
    .readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => extension.test(file) && !/\.(spec|d)\.ts$/.test(file) && !file.includes('node_modules'))
    .map((file) => path.join(folder, file));
}

/** The file whose `providers` configure the application, standalone or NgModule based. */
export function findProvidersFile(app: App): string | undefined {
  const isRoot = (file: string) =>
    /ApplicationConfig|NgModule\(|bootstrapApplication\(/.test(fs.readFileSync(file, 'utf8'));

  return ['app/app.config.ts', 'app.config.ts', 'app/app.module.ts', 'app/app-module.ts', 'main.ts']
    .map((file) => path.join(app.sourceRoot, file))
    .find((file) => fs.existsSync(file) && isRoot(file));
}

export function dependencyRange(workspace: Workspace, name: string): string | undefined {
  return workspace.packageJson.dependencies?.[name] ?? workspace.packageJson.devDependencies?.[name];
}

export function majorVersion(range: string | undefined): number | undefined {
  const match = range?.match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

export function installedVersion(cwd: string, name: string): string | undefined {
  const folder = packageFolder(cwd, name);
  return folder && readJson<{ version: string }>(path.join(folder, 'package.json')).version;
}

/** Folder of an installed package, also when it is hoisted to a parent folder. */
export function packageFolder(cwd: string, name: string): string | undefined {
  for (let folder = cwd; ; folder = path.dirname(folder)) {
    const candidate = path.join(folder, 'node_modules', name);

    if (fs.existsSync(path.join(candidate, 'package.json'))) {
      return candidate;
    }

    if (folder === path.dirname(folder)) {
      return undefined;
    }
  }
}

/** Accepts comments and trailing commas, which angular.json may contain. */
export function readJson<T>(file: string): T {
  const { config, error } = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, 'utf8'));

  if (error) {
    throw new Error(
      `${path.basename(file)} is not valid: ${ts.flattenDiagnosticMessageText(error.messageText, ' ')}`,
    );
  }

  return config as T;
}
