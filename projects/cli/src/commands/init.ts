import fs from 'node:fs';
import path from 'node:path';

import type { Options } from '../args.js';
import { printPlan, type Change, type Plan } from '../changes.js';
import { planInstall } from '../package-manager.js';
import { PromptSession } from '../prompt.js';
import {
  addNamedImport,
  addToArrayProperty,
  findProvidersObject,
  parseSource,
} from '../source.js';
import {
  addStyleImports,
  addTheme,
  CHART_STYLES,
  COMPONENT_STYLES,
  importsStyles,
} from '../styles.js';
import {
  applicationNames,
  dependencyRange,
  editBuildStyles,
  findProvidersFile,
  installedVersion,
  majorVersion,
  readJson,
  readWorkspace,
  resolveApp,
  type App,
  type Workspace,
} from '../workspace.js';
import { localStyles, usesCharts } from './styles.js';

/** The CLI and the libraries share their major version. */
export const FRAME_VERSION = readJson<{ version: string }>(
  path.join(import.meta.dirname, '../../package.json'),
).version.split('.')[0];
export const ANGULAR_MAJOR = 22;

export async function runInit(options: Options): Promise<Plan | null> {
  const workspace = readWorkspace(options.cwd);
  requireAngular(workspace);

  if (options.yes || options.dryRun) {
    return planSetup(workspace, resolveApp(workspace, options), options);
  }

  if (!process.stdin.isTTY) {
    throw new Error('No terminal to ask in. Pass --yes to use the detected settings.');
  }

  const prompt = new PromptSession();

  try {
    const names = applicationNames(workspace);
    const project =
      options.project ??
      (names.length > 1
        ? await prompt.select('Which application?', names.map((name) => ({ value: name, label: name })), names[0])
        : undefined);
    const answers = { ...options, project };
    const plan = planSetup(workspace, resolveApp(workspace, answers), answers);

    if (plan.changes.length === 0 && !plan.install) {
      return plan;
    }

    console.log('\nFrameUI will make these changes:');
    printPlan(plan, options);

    return (await prompt.confirm('Apply them?', true)) ? plan : null;
  } finally {
    prompt.close();
  }
}

export function requireAngular(workspace: Workspace): void {
  const angular = majorVersion(dependencyRange(workspace, '@angular/core'));

  if (angular === undefined || angular === ANGULAR_MAJOR) {
    return;
  }

  const packages = ['@angular/core', '@angular/cli', '@angular/cdk']
    .filter((name) => dependencyRange(workspace, name))
    .map((name) => `${name}@${ANGULAR_MAJOR}`);
  // FrameUI 1 does not allow Angular 22, so `ng update` refuses without the option.
  const force = isOutdated(workspace) ? ' --force' : '';

  throw new Error(
    `FrameUI ${FRAME_VERSION} needs Angular ${ANGULAR_MAJOR}, this workspace uses ${angular}.` +
      (angular < ANGULAR_MAJOR ? ` Run "ng update ${packages.join(' ')}${force}" first.` : ''),
  );
}

/** Everything a working setup needs and the app does not have yet. */
export function planSetup(workspace: Workspace, app: App, options: Options): Plan {
  const css = findStylesheet(app);
  const cssText = css && fs.existsSync(css) ? fs.readFileSync(css, 'utf8') : '';
  const styles = neededStyles(app, options.charts || usesCharts(workspace, app));
  const notes: string[] = [];

  if (isOutdated(workspace)) {
    notes.push('This app used FrameUI 1. Run "npx @frame-ui-ng/cli doctor --fix" to move its code to FrameUI 2.');
  }

  const changes = [
    planProvider(app, notes),
    ...(css
      ? [planStylesheet(css, cssText, styles, options)]
      : [planAngularJson(workspace, app, styles), planSassColors(workspace, app, styles, options, notes)]),
  ].filter((change) => change !== undefined);

  return {
    changes,
    notes,
    install: planInstall(workspace, options, {
      '@frame-ui-ng/components': FRAME_VERSION,
      // An older charts package would block the new components.
      ...(styles.includes(CHART_STYLES) || dependencyRange(workspace, '@frame-ui-ng/charts')
        ? { '@frame-ui-ng/charts': FRAME_VERSION }
        : {}),
      // Peer dependencies, which not every package manager installs by itself.
      '@angular/cdk': String(ANGULAR_MAJOR),
      '@angular/forms': String(ANGULAR_MAJOR),
    }),
  };
}

export function isOutdated({ cwd }: Workspace): boolean {
  const major = majorVersion(installedVersion(cwd, '@frame-ui-ng/components'));
  return major !== undefined && major < Number(FRAME_VERSION);
}

export function hasStyles(app: App, styles: string): boolean {
  return app.styles.some(
    (file) =>
      file === styles ||
      file.replaceAll('\\', '/').endsWith(`node_modules/${styles}`) ||
      (fs.existsSync(file) && importsStyles(fs.readFileSync(file, 'utf8'), styles)),
  );
}

function planProvider(app: App, notes: string[]): Change | undefined {
  const file = findProvidersFile(app);

  if (!file) {
    notes.push('No application config was found. Add provideFrameUI() to your root providers yourself.');
    return undefined;
  }

  const before = fs.readFileSync(file, 'utf8');

  if (before.includes('provideFrameUI(')) {
    return undefined;
  }

  const provider = 'provideFrameUI()';
  const withImport = addNamedImport(before, 'provideFrameUI', '@frame-ui-ng/components/theme');
  const object = findProvidersObject(parseSource(withImport));

  if (!object) {
    notes.push(`Add ${provider} to the root providers in ${path.basename(file)} yourself.`);
    return undefined;
  }

  return {
    file,
    before,
    after: addToArrayProperty(withImport, object, 'providers', provider),
    summary: 'register provideFrameUI()',
  };
}

function planStylesheet(
  file: string,
  text: string,
  styles: string[],
  options: Options,
): Change | undefined {
  const imported = addStyleImports(text, styles);
  // Only on first setup: an app that already runs FrameUI has made its choice about colors.
  const after =
    options.tokens && styles.includes(COMPONENT_STYLES) ? addTheme(imported) : imported;

  return after === text
    ? undefined
    : { file, before: fs.existsSync(file) ? text : null, after, summary: 'add the FrameUI styles' };
}

/** Sass and Less cannot import CSS files as they are, so the build loads them next to the stylesheet. */
function planAngularJson(workspace: Workspace, app: App, styles: string[]): Change | undefined {
  if (styles.length === 0) {
    return undefined;
  }

  return editBuildStyles(workspace, app, 'load the FrameUI styles', (existing) => [...styles, ...existing]);
}

/** Page colors on first setup, as in CSS apps. Without them the page stays white in dark mode. */
function planSassColors(
  workspace: Workspace,
  app: App,
  styles: string[],
  options: Options,
  notes: string[],
): Change | undefined {
  if (!options.tokens || !styles.includes(COMPONENT_STYLES)) {
    return undefined;
  }

  if (dependencyRange(workspace, 'bootstrap')) {
    notes.push('Bootstrap sets the page colors. Connect them with FrameUI, or dark mode is hard to read: https://frame-ui.com/docs/theming#bootstrap-and-other-css-frameworks');
    return undefined;
  }

  const file = app.styles.find((style) => path.isAbsolute(style) && /\.(scss|less)$/.test(style));

  if (!file) {
    notes.push('Give the page the FrameUI colors, or it stays white in dark mode: https://frame-ui.com/docs/theming');
    return undefined;
  }

  const before = fs.readFileSync(file, 'utf8');
  const after = addTheme(before);

  return after === before ? undefined : { file, before, after, summary: 'add the page colors' };
}

/** FrameUI stylesheets the app does not load yet. The generated one brings the chart styles itself. */
function neededStyles(app: App, charts: boolean): string[] {
  return (localStyles(app) ? [] : [COMPONENT_STYLES, ...(charts ? [CHART_STYLES] : [])]).filter((style) => !hasStyles(app, style));
}

function findStylesheet(app: App): string | undefined {
  const local = app.styles.filter((file) => path.isAbsolute(file) && !file.includes('node_modules'));

  return local.length === 0
    ? path.join(app.sourceRoot, 'styles.css')
    : local.find((file) => file.endsWith('.css'));
}
