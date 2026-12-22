import fs from 'node:fs';
import path from 'node:path';

import type { Options } from '../args.js';
import { applyPlan, type Change, type Plan } from '../changes.js';
import { CHART_STYLES, COMPONENT_STYLES, importsStyles } from '../styles.js';
import {
  editBuildStyles,
  packageFolder,
  readJson,
  readWorkspace,
  resolveApp,
  sourceFiles,
  type App,
  type Workspace,
} from '../workspace.js';
import { hasStyles } from './init.js';

const FILE = 'frame-ui.css';
const HEADER = `/* Written by "npx @frame-ui-ng/cli styles": the FrameUI styles this app uses. Do not edit. */`;

export function runStyles(options: Options): void {
  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);

  if (!localStyles(app) && !hasStyles(app, COMPONENT_STYLES)) {
    throw new Error('The app does not load the FrameUI styles yet. Run "npx @frame-ui-ng/cli init" first.');
  }

  applyPlan(planStyles(workspace, app), options);
}

/** Keeps the file current after a command that adds components. */
export function updateStyles(options: Options): void {
  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);

  if (localStyles(app)) {
    const plan = planStyles(workspace, app);
    if (plan.changes.length > 0) applyPlan(plan, options);
  }
}

/** The generated stylesheet, if the app uses one instead of the full FrameUI styles. */
export function localStyles(app: App): string | undefined {
  for (const file of app.styles.filter((style) => path.isAbsolute(style))) {
    if (path.basename(file) === FILE) {
      return file;
    }

    if (fs.existsSync(file) && importsStyles(fs.readFileSync(file, 'utf8'), `./${FILE}`)) {
      return path.join(path.dirname(file), FILE);
    }
  }

  return undefined;
}

export function planStyles(workspace: Workspace, app: App): Plan {
  const changes: Change[] = [];
  const existing = localStyles(app);
  const stylesheet = app.styles.find(
    (file) => path.isAbsolute(file) && importsStyles(fs.readFileSync(file, 'utf8'), COMPONENT_STYLES),
  );
  const file = existing ?? path.join(stylesheet ? path.dirname(stylesheet) : app.sourceRoot, FILE);
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  const elsewhere = { ...app, styles: app.styles.filter((style) => style !== file) };
  const used = usedStyles(workspace, app);
  const after = `${[
    HEADER,
    ...used.map((name) => `@import '@frame-ui-ng/components/styles/${name}.css';`),
    ...(usesCharts(workspace, app) && !hasStyles(elsewhere, CHART_STYLES) ? [`@import '${CHART_STYLES}';`] : []),
  ].join('\n')}\n`;

  if (before?.replaceAll('\r\n', '\n') !== after) {
    changes.push({ file, before, after, summary: `load the styles of ${used.length} parts instead of all` });
  }

  if (!existing && stylesheet) {
    const css = fs.readFileSync(stylesheet, 'utf8');
    changes.push({
      file: stylesheet,
      before: css,
      after: css.replace(COMPONENT_STYLES, `./${FILE}`),
      summary: `import ${FILE}`,
    });
  } else if (!existing) {
    const local = path.relative(workspace.cwd, file).replaceAll('\\', '/');
    changes.push(
      editBuildStyles(workspace, app, `load ${FILE}`, (styles) =>
        styles.map((style) =>
          typeof style === 'string' && style.endsWith(COMPONENT_STYLES) ? local : style,
        ),
      ),
    );
  }

  return {
    changes,
    notes: existing
      ? []
      : ['Run this command again when you use a new component. To make sure no build misses one, add this npm script: "prebuild": "npx @frame-ui-ng/cli styles".'],
  };
}

/** Stylesheets the app needs but the generated file does not load. */
export function missingStyles(workspace: Workspace, app: App): string[] {
  const file = localStyles(app);

  if (!file) {
    return [];
  }

  const css = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  return [
    ...usedStyles(workspace, app).filter((name) => !css.includes(`/styles/${name}.css'`)),
    ...(usesCharts(workspace, app) && !css.includes(CHART_STYLES) && !hasStyles(app, CHART_STYLES) ? ['charts'] : []),
  ];
}

function usedStyles(workspace: Workspace, app: App): string[] {
  const library = packageFolder(workspace.cwd, '@frame-ui-ng/components');
  const map = library && path.join(library, 'styles/entries.json');

  if (!map || !fs.existsSync(map)) {
    throw new Error('Single stylesheets need @frame-ui-ng/components 2.0.0 or newer. Run "npx @frame-ui-ng/cli init".');
  }

  const entries = readJson<Record<string, string[]>>(map);
  const names = new Set(['theme', 'corner-handles']);
  let exported: Map<string, string> | undefined;

  for (const text of sources(workspace, app)) {
    for (const [, entry] of text.matchAll(/['"]@frame-ui-ng\/components\/([\w-]+)['"]/g)) {
      entries[entry]?.forEach((name) => names.add(name));
    }

    for (const [, bindings] of text.matchAll(
      /(?:import|export)\s+(?:type\s+)?([^;'"]*?)\s*from\s*['"]@frame-ui-ng\/components['"]/g,
    )) {
      exported ??= exportedNames(library!, Object.keys(entries));
      const found = [...bindings.matchAll(/(\w+)(?:\s+as\s+\w+)?\s*(?=[,}])/g)].map(([, name]) => exported!.get(name));
      const used = bindings.includes('*') ? Object.keys(entries) : found.filter((entry) => entry !== undefined);
      used.forEach((entry) => entries[entry].forEach((name) => names.add(name)));
    }
  }

  // The library lists its stylesheets in the order they have to load in.
  const order = fs.readFileSync(path.join(library!, 'styles.css'), 'utf8').matchAll(/styles\/([\w-]+)\.css/g);
  return [...order].map((match) => match[1]).filter((name) => names.has(name));
}

export function usesCharts(workspace: Workspace, app: App): boolean {
  return sources(workspace, app).some((text) => /['"]@frame-ui-ng\/charts['"]/.test(text));
}

/** The app and the workspace libraries it may use. */
export function sources(workspace: Workspace, app: App): string[] {
  const libraries = Object.values(workspace.projects)
    .filter((project) => project.projectType === 'library')
    .map((project) => path.join(workspace.cwd, project.sourceRoot ?? project.root ?? ''));

  return [app.sourceRoot, ...libraries]
    .filter((folder) => fs.existsSync(folder))
    .flatMap((folder) => sourceFiles(folder))
    .map((file) => fs.readFileSync(file, 'utf8'));
}

/** Which entry point offers a name, for imports from the package root. */
function exportedNames(library: string, entries: string[]): Map<string, string> {
  const names = new Map<string, string>();

  for (const entry of entries) {
    const file = path.join(library, `types/frame-ui-ng-components-${entry}.d.ts`);
    const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';

    for (const [, list] of text.matchAll(/export (?:type )?\{([^}]*)\}/g)) {
      list.split(',').forEach((item) => names.set(item.trim().split(/\s+/).at(-1)!, entry));
    }
    for (const [, name] of text.matchAll(/export declare (?:abstract )?\w+ (\w+)/g)) {
      names.set(name, entry);
    }
  }

  return names;
}
