import fs from 'node:fs';
import path from 'node:path';

import type { Options, Theme } from '../args.js';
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
  detectTheme,
  importsStyles,
} from '../styles.js';
import {
  applicationNames,
  dependencyRange,
  editBuildStyles,
  findProvidersFile,
  majorVersion,
  readJson,
  readWorkspace,
  resolveApp,
  type App,
  type Workspace,
} from '../workspace.js';
import { localStyles } from './styles.js';

/** The CLI and the libraries share their major version. */
const FRAME_VERSION = readJson<{ version: string }>(
  path.join(import.meta.dirname, '../../package.json'),
).version.split('.')[0];
export const ANGULAR_MAJOR = 22;

export async function runInit(options: Options): Promise<Plan | null> {
  const workspace = readWorkspace(options.cwd);
  const angular = majorVersion(dependencyRange(workspace, '@angular/core'));

  if (angular !== undefined && angular !== ANGULAR_MAJOR) {
    throw new Error(
      `FrameUI ${FRAME_VERSION} needs Angular ${ANGULAR_MAJOR}, this workspace uses ${angular}.` +
        (angular < ANGULAR_MAJOR ? ` Run "ng update @angular/core@${ANGULAR_MAJOR}" first.` : ''),
    );
  }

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

/** Everything a working setup needs and the app does not have yet. */
export function planSetup(workspace: Workspace, app: App, options: Options): Plan {
  const css = findStylesheet(app);
  const cssText = css && fs.existsSync(css) ? fs.readFileSync(css, 'utf8') : '';
  const theme = options.theme ?? detectTheme(cssText);
  const notes: string[] = [];
  const changes = [
    planProvider(app, theme, notes),
    css ? planStylesheet(app, css, cssText, theme, options) : planAngularJson(workspace, app, options),
  ].filter((change) => change !== undefined);

  return {
    changes,
    notes,
    install: planInstall(workspace, options, {
      '@frame-ui-ng/components': FRAME_VERSION,
      ...(options.charts ? { '@frame-ui-ng/charts': FRAME_VERSION } : {}),
      // Peer dependencies, which not every package manager installs by itself.
      '@angular/cdk': String(ANGULAR_MAJOR),
      '@angular/forms': String(ANGULAR_MAJOR),
    }),
  };
}

export function hasStyles(app: App, styles: string): boolean {
  return app.styles.some(
    (file) =>
      file === styles ||
      file.replaceAll('\\', '/').endsWith(`node_modules/${styles}`) ||
      (fs.existsSync(file) && importsStyles(fs.readFileSync(file, 'utf8'), styles)),
  );
}

function planProvider(app: App, theme: Theme, notes: string[]): Change | undefined {
  const file = findProvidersFile(app);

  if (!file) {
    notes.push('No application config was found. Add provideFrameUI() to your root providers yourself.');
    return undefined;
  }

  const before = fs.readFileSync(file, 'utf8');

  if (before.includes('provideFrameUI(')) {
    return undefined;
  }

  const provider =
    theme === 'class' ? "provideFrameUI({ theme: { using: 'class' } })" : 'provideFrameUI()';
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
  app: App,
  file: string,
  text: string,
  theme: Theme,
  options: Options,
): Change | undefined {
  const styles = neededStyles(app, options);
  const imported = addStyleImports(text, styles);
  // Only on first setup: an app that already runs FrameUI has made its choice about colors.
  const after =
    options.tokens && styles.includes(COMPONENT_STYLES) ? addTheme(imported, theme) : imported;

  return after === text
    ? undefined
    : { file, before: fs.existsSync(file) ? text : null, after, summary: 'add the FrameUI styles' };
}

/** Sass and Less stylesheets stay untouched; the build loads the CSS next to them. */
function planAngularJson(workspace: Workspace, app: App, options: Options): Change | undefined {
  const styles = neededStyles(app, options);

  if (styles.length === 0) {
    return undefined;
  }

  return editBuildStyles(workspace, app, 'load the FrameUI styles', (existing) => [...styles, ...existing]);
}

/** FrameUI stylesheets the app does not load yet. */
function neededStyles(app: App, options: Options): string[] {
  return [
    ...(localStyles(app) ? [] : [COMPONENT_STYLES]),
    ...(options.charts ? [CHART_STYLES] : []),
  ].filter((style) => !hasStyles(app, style));
}

function findStylesheet(app: App): string | undefined {
  const local = app.styles.filter((file) => path.isAbsolute(file) && !file.includes('node_modules'));

  return local.length === 0
    ? path.join(app.sourceRoot, 'styles.css')
    : local.find((file) => file.endsWith('.css'));
}
