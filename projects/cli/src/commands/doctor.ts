import fs from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import type { Options } from '../args.js';
import { readCatalog, type Entry } from '../catalog.js';
import { applyPlan, type Change, type Plan } from '../changes.js';
import { RENAMED_VARIABLES } from '../renamed-variables.js';
import { addNamedImport, addToArrayProperty, findNode, findProperty, parseSource } from '../source.js';
import { CHART_STYLES, COMPONENT_STYLES, usesTailwind } from '../styles.js';
import {
  dependencyRange,
  findProvidersFile,
  FOUNDATION,
  installedVersion,
  majorVersion,
  packageFolder,
  readJson,
  readWorkspace,
  resolveApp,
  sourceFiles,
  type App,
  type PackageJson,
  type Workspace,
} from '../workspace.js';
import { ANGULAR_MAJOR, FRAME_VERSION, hasStyles, isOutdated, planSetup, requireAngular } from './init.js';
import { localStyles, missingStyles, sources, updateStyles, usesCharts } from './styles.js';

const THEME = '@frame-ui-ng/components/theme';
const THEME_IMPORT = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]@frame-ui-ng\/(?:foundation|components\/theme)['"];?/g;
const VARIABLE = /--frame-[\w-]+/g;
/** Variables of FrameUI 1 that belong to no component of today. */
const OLD_VARIABLE = /^--frame-(chart|corner-handle|density|drag|drop-list|frame|spacing|surface-raised)(-|$)/;
/** Exports of the foundation package without a successor. */
const OLD_EXPORTS = [
  'cx',
  'withClassOverrides',
  'ClassDictionary',
  'ClassValue',
  'FrameUIThemeConfig',
  'FrameUIThemeController',
  'FrameUIThemeSelector',
  'SlotClassOverrides',
  'SlotClasses',
];

interface Template {
  /** The component or its HTML file. */
  file: string;
  tokens: Token[];
  buttons: PlainButton[];
  component: string;
  className?: string;
  /** Undefined when the imports cannot be read reliably. */
  imported?: Set<string>;
}

interface Token {
  token: string;
  line: number;
  /** Written without brackets, so Angular does not complain when nothing matches. */
  plain: boolean;
}

/** A native button or link that was clearly meant to be a FrameUI button. */
interface PlainButton {
  line: number;
  tag: string;
  /** What gives it away: `appearance`, `frButtonLabel`, or `frButtonIcon`. */
  sign: string;
  attributes: string[];
}

interface MissingImport {
  /** Where the selector is used: the component or its HTML file. */
  file: string;
  line: number;
  token: string;
  name: string;
  from: string;
  component: string;
  className?: string;
}

export function runDoctor(options: Options, isRecheck = false): void {
  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);
  const problems: string[] = [];
  const hints: string[] = [];
  const version = (name: string) => installedVersion(options.cwd, name);

  if (isOutdated(workspace)) {
    updateFrameUI(workspace, app, options);
    return;
  }

  const components = version('@frame-ui-ng/components');

  for (const name of ['@frame-ui-ng/components', '@angular/cdk', '@angular/forms']) {
    if (!version(name)) problems.push(`${name} is not installed. Run "npx @frame-ui-ng/cli init".`);
  }

  const charts = version('@frame-ui-ng/charts');
  if (components && charts && charts !== components) {
    problems.push(`@frame-ui-ng/charts ${charts} does not match @frame-ui-ng/components ${components}. Install the same version.`);
  }

  if (dependencyRange(workspace, FOUNDATION)) {
    hints.push(`${FOUNDATION} is part of @frame-ui-ng/components now. Remove it with "npm uninstall ${FOUNDATION}".`);
  }

  const outdated = planMigration(app);
  problems.push(
    ...outdated.map(
      ({ file }) => `${path.relative(options.cwd, file)} still uses names from FrameUI 1. "npx @frame-ui-ng/cli doctor --fix" replaces them.`,
    ),
  );

  for (const [name, file] of components ? removedVariables(workspace.cwd, app) : []) {
    const instead = /^--frame-(density|spacing|surface)-/.test(name) ? 'Use your own value' : 'Style the .frame-* class';
    hints.push(`${path.relative(options.cwd, file)}: ${name} no longer exists. ${instead} instead.`);
  }

  for (const file of codeFiles(app)) {
    const names = goneImports(fs.readFileSync(file, 'utf8'));
    if (names.length > 0) {
      problems.push(`${path.relative(options.cwd, file)} imports ${names.join(', ')}, which FrameUI 2 does not have. Replace it with your own code.`);
    }
  }

  for (const name of ['@angular/core', '@angular/cdk', '@angular/forms']) {
    const major = majorVersion(version(name));
    if (major && major !== ANGULAR_MAJOR) problems.push(`${name} is version ${major}, FrameUI needs ${ANGULAR_MAJOR}.`);
  }

  const unstyled = components ? missingStyles(workspace, app) : [];
  if (unstyled.length > 0) {
    problems.push(`The generated stylesheet lacks ${unstyled.join(', ')}. Run "npx @frame-ui-ng/cli styles".`);
  }

  if (!localStyles(app) && !hasStyles(app, COMPONENT_STYLES)) {
    problems.push(`The global styles do not load ${COMPONENT_STYLES}, so components look unstyled.`);
  }

  if (!localStyles(app) && usesCharts(workspace, app) && !hasStyles(app, CHART_STYLES)) {
    problems.push(`The global styles do not load ${CHART_STYLES}, so charts look unstyled.`);
  }

  const config = findProvidersFile(app);
  if (config && !fs.readFileSync(config, 'utf8').includes('provideFrameUI(')) {
    problems.push(`${path.relative(options.cwd, config)} does not register provideFrameUI().`);
  }

  for (const file of app.styles.filter((style) => fs.existsSync(style))) {
    const css = fs.readFileSync(file, 'utf8');
    if (usesTailwind(css) && /['"](@frame-ui-ng\/components\/styles\.css|\.\/frame-ui\.css)['"]\s*;/.test(css)) {
      hints.push(
        `${path.relative(options.cwd, file)}: import the FrameUI styles with "layer(components)" after tailwindcss, or utilities such as w-full cannot override components.`,
      );
    }
  }

  const catalog = components ? readCatalog(options.cwd) : [];
  const templates = components ? readTemplates(app.sourceRoot) : [];
  problems.push(
    ...findUnknown(workspace, app, templates, catalog).map(
      ({ file, line, token }) =>
        `${path.relative(options.cwd, file)}:${line} uses ${token}, which FrameUI 2 does not have. Angular ignores it silently.`,
    ),
  );

  problems.push(
    ...findPlainButtons(workspace, app, templates).map(
      ({ file, line, tag, sign }) =>
        `${path.relative(options.cwd, file)}:${line} has a <${tag}> with ${sign} but without frButton or frIconButton, so it looks unstyled.`,
    ),
  );

  const missing = findMissingImports(templates, catalog);
  problems.push(
    ...missing.map(
      (item) =>
        `${path.relative(options.cwd, item.file)}:${item.line} uses ${item.token} without importing ${item.name}. Angular ignores it silently.`,
    ),
  );

  problems.forEach((problem) => console.log(`✗ ${problem}`));
  hints.forEach((hint) => console.log(`! ${hint}`));

  if (problems.length === 0) {
    console.log(`✓ No problems found in ${app.name}.`);
  } else if (options.fix) {
    console.log('');
    // One after the other, because two fixes can touch the same file.
    const fixes: Array<() => Plan> = [
      () => ({ changes: planMigration(app), notes: [] }),
      () => ({ changes: planImports(missing), notes: [] }),
      // After the imports, because a new chart also needs its styles.
      () => planSetup(workspace, app, options),
    ];
    for (const fix of fixes) {
      const plan = fix();
      if (plan.changes.length > 0 || plan.install || plan.notes.length > 0) applyPlan(plan, options);
    }
    updateStyles(options);

    if (!options.dryRun) {
      console.log('');
      runDoctor({ ...options, fix: false }, true);
    }
  } else {
    console.log(
      `\n${problems.length} problem(s)${isRecheck ? ' left to solve by hand.' : '. "npx @frame-ui-ng/cli doctor --fix" solves missing setup and imports.'}`,
    );
    process.exitCode = 1;
  }
}

/** The other checks compare the app with the installed version, so they need the new one. */
function updateFrameUI(workspace: Workspace, app: App, options: Options): void {
  requireAngular(workspace);
  const installed = installedVersion(options.cwd, '@frame-ui-ng/components');
  const { install } = planSetup(workspace, app, options);
  console.log(`✗ @frame-ui-ng/components ${installed} is installed, this CLI is for FrameUI ${FRAME_VERSION}.`);

  if (options.fix && install) {
    console.log('');
    applyPlan({ changes: [], install, notes: [] }, options);
    if (!options.dryRun) runDoctor(options);
    return;
  }

  console.log(`\n"npx @frame-ui-ng/cli doctor --fix" installs FrameUI ${FRAME_VERSION} and moves your code to it.`);
  process.exitCode = 1;
}

/** Finds FrameUI selectors in templates whose directive the component does not import. */
function findMissingImports(templates: Template[], catalog: Entry[]): MissingImport[] {
  const providers = new Map<string, { names: Set<string>; name: string; from: string }>();

  for (const entry of catalog) {
    for (const primitive of entry.primitives) {
      for (const token of selectorTokens(primitive.selector)) {
        const provider = providers.get(token) ?? {
          names: new Set<string>(),
          name: entry.module ?? primitive.name,
          from: entry.importPath,
        };
        provider.names.add(primitive.name).add(provider.name);
        providers.set(token, provider);
      }
    }
  }

  return templates.flatMap(({ file, tokens, component, className, imported }) => {
    const reported = new Set<string>();

    return tokens.flatMap(({ token, line }) => {
      const provider = providers.get(token);

      if (!imported || !provider || reported.has(provider.name) || [...provider.names].some((name) => imported.has(name))) {
        return [];
      }

      reported.add(provider.name);
      return [{ file, line, token, name: provider.name, from: provider.from, component, className }];
    });
  });
}

/** Finds directives that no package and no file of the workspace has: typos and names from FrameUI 1. */
function findUnknown(
  workspace: Workspace,
  app: App,
  templates: Template[],
  catalog: Entry[],
): Array<Token & { file: string }> {
  const code = sources(workspace, app);
  const known = new Set([
    ...catalog
      .flatMap((entry) => entry.primitives)
      .flatMap((item) => [...selectorTokens(item.selector), ...item.inputs.map((input) => input.name)]),
    ...code.flatMap((text) => [...text.matchAll(/selector:\s*(['"`])([^'"`]*)\1/g)]).flatMap((match) => selectorTokens(match[2])),
    // Inputs of the app's own directives, for example `frLabel = input('')`, `@Input() frLabel`, or an alias.
    ...code
      .flatMap((text) => [...text.matchAll(/(\w+)\s*=\s*(?:input|model)\b|@Input\([^)]*\)\s*(\w+)|alias:\s*['"](\w+)/g)])
      .flatMap((match) => match.slice(1).filter(Boolean)),
  ]);

  const unknown = templates.flatMap(({ file, tokens }) =>
    tokens
      .filter((item) => item.plain && !known.has(item.token))
      .filter((item, index, all) => all.findIndex(({ token }) => token === item.token) === index)
      .map((item) => ({ ...item, file })),
  );

  if (unknown.length === 0) {
    return [];
  }

  const others = otherLibraries(workspace);
  return unknown.filter(({ token }) => !others.some((types) => new RegExp(`\\b${token}\\b`).test(types)));
}

/** Leaves out buttons with a directive of the app, which may bring FrButton along. */
function findPlainButtons(workspace: Workspace, app: App, templates: Template[]): Array<PlainButton & { file: string }> {
  const own = new Set(
    sources(workspace, app)
      .flatMap((text) => [...text.matchAll(/selector:\s*(['"`])([^'"`]*)\1/g)])
      .flatMap((match) => [...match[2].matchAll(/\[([\w-]+)/g)].map(([, name]) => name)),
  );

  return templates.flatMap(({ file, buttons }) =>
    buttons.filter(({ attributes }) => !attributes.some((name) => own.has(name))).map((item) => ({ ...item, file })),
  );
}

/** Type definitions of the other Angular libraries the app lists, which may have directives named `fr…` too. */
function otherLibraries({ cwd, packageJson }: Workspace): string[] {
  return Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies })
    .filter((name) => !/^@(angular|frame-ui-ng)\//.test(name))
    .map((name) => packageFolder(cwd, name))
    .filter((folder) => folder !== undefined)
    .filter((folder) => {
      const { dependencies, peerDependencies } = readJson<PackageJson>(path.join(folder, 'package.json'));
      return '@angular/core' in { ...dependencies, ...peerDependencies };
    })
    .flatMap((folder) => typeFiles(folder).map((file) => fs.readFileSync(file, 'utf8')));
}

function typeFiles(folder: string): string[] {
  return fs
    .readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.d.ts') && !file.includes('node_modules'))
    .map((file) => path.join(folder, file));
}

function readTemplates(folder: string): Template[] {
  return sourceFiles(folder).flatMap((file) => {
    const text = fs.readFileSync(file, 'utf8');

    if (!text.includes('@Component(')) {
      return [];
    }

    const source = parseSource(text);

    return source.statements.filter(ts.isClassDeclaration).flatMap((node) => {
      const metadata = componentMetadata(node);

      return metadata
        ? [{
            ...readTemplate(file, metadata, source),
            component: file,
            className: node.name?.text,
            imported: importedNames(metadata, source),
          }]
        : [];
    });
  });
}

function planImports(missing: MissingImport[]): Change[] {
  const byFile = new Map<string, Change>();

  for (const item of missing) {
    const before = fs.readFileSync(item.component, 'utf8');
    const change = byFile.get(item.component) ?? {
      file: item.component,
      before,
      after: before,
      summary: 'import the components it uses',
    };
    const text = addNamedImport(change.after, item.name, item.from);
    const node = parseSource(text).statements.find(
      (statement): statement is ts.ClassDeclaration =>
        ts.isClassDeclaration(statement) && statement.name?.text === item.className,
    );
    change.after = addToArrayProperty(text, componentMetadata(node!)!, 'imports', item.name);
    byFile.set(item.component, change);
  }

  return [...byFile.values()];
}

/** FrameUI variables the app uses although the installed styles do not know them. */
function removedVariables(cwd: string, app: App): Map<string, string> {
  const folder = path.join(packageFolder(cwd, '@frame-ui-ng/components')!, 'styles');
  const sheets = fs.existsSync(folder) ? fs.readdirSync(folder).filter((file) => file.endsWith('.css')) : [];
  const charts = packageFolder(cwd, '@frame-ui-ng/charts');
  const files = [
    ...sheets.map((file) => path.join(folder, file)),
    // Charts read some variables only in their code.
    ...(charts ? [path.join(charts, 'styles.css'), ...sourceFiles(charts, /\.mjs$/)] : []),
  ].filter((file) => fs.existsSync(file));
  const known = new Set(files.flatMap((file) => fs.readFileSync(file, 'utf8').match(VARIABLE) ?? []));
  const removed = new Map<string, string>();

  for (const file of codeFiles(app)) {
    for (const name of fs.readFileSync(file, 'utf8').match(VARIABLE) ?? []) {
      const isOurs =
        OLD_VARIABLE.test(name) || sheets.some((sheet) => name.startsWith(`--frame-${path.basename(sheet, '.css')}-`));
      // The chart colors, whose number the code adds.
      const isColor = /^--frame-chart-[1-5]$/.test(name);
      if (isOurs && !isColor && !known.has(name) && !RENAMED_VARIABLES[name.slice(8)]) removed.set(name, file);
    }
  }

  return removed;
}

function codeFiles(app: App): string[] {
  const stylesheets = app.styles.filter((file) => path.isAbsolute(file) && fs.existsSync(file));

  return [...new Set([...sourceFiles(app.sourceRoot, /\.(ts|html|css|scss)$/), ...stylesheets])];
}

const nameList = (names: string) => names.split(',').map((name) => name.trim()).filter(Boolean);
const isGone = (name: string) => OLD_EXPORTS.includes(name.replace(/^type\s+/, '').split(/\s/)[0]);

function goneImports(text: string): string[] {
  return [...text.matchAll(THEME_IMPORT)].flatMap((match) => nameList(match[1]).filter(isGone));
}

/** Imports what moved from its new place. Names without a successor stay, so the build points at them. */
function moveFoundation(text: string): string {
  return text.replace(new RegExp(`(['"])${FOUNDATION}\\1`, 'g'), `$1${THEME}$1`).replace(THEME_IMPORT, (statement, list: string) => {
    const names = nameList(list);
    const gone = names.filter(isGone);
    const moved = names.filter((name) => !isGone(name));
    const withNames = (items: string[]) => statement.replace(/\{[^}]*\}/, `{ ${items.join(', ')} }`);

    return gone.length === 0
      ? statement
      : [...(moved.length > 0 ? [withNames(moved)] : []), withNames(gone).replace(THEME, FOUNDATION)].join('\n');
  });
}

/** FrameUI 1 had a package for the theme, asked who controls it, and used longer variable names. */
function planMigration(app: App): Change[] {
  return codeFiles(app).flatMap((file) => {
    const before = fs.readFileSync(file, 'utf8');
    const after = moveFoundation(before)
      .replace(new RegExp(`^@import ['"]${FOUNDATION}/styles\\.css['"][^;]*;\\r?\\n?`, 'm'), '')
      .replace(/theme:\s*\{\s*(?:controlledBy|using)\b[^}]*\},?\s*/, '')
      .replace(/provideFrameUI\(\{\s*\}\)/, 'provideFrameUI()')
      .replace(VARIABLE, (name) => (RENAMED_VARIABLES[name.slice(8)] ? `--frame-${RENAMED_VARIABLES[name.slice(8)]}` : name));

    return after === before ? [] : [{ file, before, after, summary: 'move to the FrameUI 2 setup' }];
  });
}

function componentMetadata(node: ts.ClassDeclaration): ts.ObjectLiteralExpression | undefined {
  const decorator = ts.getDecorators(node)?.find((item) => /^@Component\(/.test(item.getText()));
  return (
    decorator &&
    findNode(decorator, (child): child is ts.ObjectLiteralExpression => ts.isObjectLiteralExpression(child))
  );
}

/** Undefined when the imports cannot be read reliably, e.g. a shared constant or an NgModule. */
function importedNames(metadata: ts.ObjectLiteralExpression, source: ts.SourceFile): Set<string> | undefined {
  if (findProperty(metadata, 'standalone')?.initializer.getText() === 'false') {
    return undefined;
  }

  const property = metadata.properties.find((item) => item.name?.getText() === 'imports');

  if (!property) {
    return new Set();
  }

  if (!ts.isPropertyAssignment(property) || !ts.isArrayLiteralExpression(property.initializer)) {
    return undefined;
  }

  const names = new Set<string>();

  for (const element of property.initializer.elements) {
    if (!ts.isIdentifier(element) || /^[A-Z0-9_]+$/.test(element.text) || isLocalModule(element.text, source)) {
      return undefined;
    }

    names.add(originalName(element.text, source));
  }

  return names;
}

function isLocalModule(name: string, source: ts.SourceFile): boolean {
  return name.endsWith('Module') && !/@(angular|frame-ui-ng|ng-icons)\//.test(importOf(name, source)?.from ?? '');
}

function originalName(name: string, source: ts.SourceFile): string {
  return importOf(name, source)?.original ?? name;
}

function importOf(name: string, source: ts.SourceFile): { from: string; original: string } | undefined {
  for (const statement of source.statements.filter(ts.isImportDeclaration)) {
    const bindings = statement.importClause?.namedBindings;
    const element =
      bindings && ts.isNamedImports(bindings)
        ? bindings.elements.find((item) => item.name.text === name)
        : undefined;

    if (element) {
      return {
        from: (statement.moduleSpecifier as ts.StringLiteral).text,
        original: element.propertyName?.text ?? name,
      };
    }
  }

  return undefined;
}

function readTemplate(
  file: string,
  metadata: ts.ObjectLiteralExpression,
  source: ts.SourceFile,
): Pick<Template, 'file' | 'tokens' | 'buttons'> {
  const inline = findProperty(metadata, 'template')?.initializer;

  if (inline) {
    const start = source.getLineAndCharacterOfPosition(inline.getStart()).line;
    return { file, ...parseTemplate(inline.getText(), start + 1) };
  }

  const url = findProperty(metadata, 'templateUrl')?.initializer;
  const html = url && ts.isStringLiteralLike(url) ? path.join(path.dirname(file), url.text) : '';

  return html && fs.existsSync(html)
    ? { file: html, ...parseTemplate(fs.readFileSync(html, 'utf8'), 1) }
    : { file, tokens: [], buttons: [] };
}

function parseTemplate(html: string, firstLine: number): Pick<Template, 'tokens' | 'buttons'> {
  const text = html.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '));
  const tokens: Token[] = [];
  const buttons: PlainButton[] = [];

  for (const tag of text.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g)) {
    const names = tag[2].replace(/"[^"]*"|'[^']*'/g, '');
    const attributes = names.matchAll(/[\s[(*]((?:fr|frame)[A-Z]\w*)/g);
    const line = firstLine + text.slice(0, tag.index).split('\n').length - 1;

    if (tag[1].startsWith('frame-')) tokens.push({ token: tag[1], line, plain: false });
    tokens.push(...[...attributes].map(([text, token]) => ({ token, line, plain: /^\s/.test(text) })));

    // A name without a value is a directive, for example of another library, or a boolean attribute.
    if (/^(a|button)$/.test(tag[1]) && !/[\s[(*]fr[A-Z]|\s(?!(?:disabled|hidden|autofocus|inert|download)\b)[a-zA-Z][\w-]*(?=[\s/]|$)/.test(names)) {
      const content = text.slice(tag.index + tag[0].length).split(`</${tag[1]}>`)[0];
      const sign = names.match(/[\s[](appearance)\b/)?.[1] ?? content.match(/\s(frButton(?:Label|Icon))\b/)?.[1];
      if (sign) buttons.push({ line, tag: tag[1], sign, attributes: names.match(/[a-zA-Z][\w-]*/g) ?? [] });
    }
  }

  return { tokens, buttons };
}

function selectorTokens(selector: string): string[] {
  const plain = selector.replace(/:not\([^)]*\)/g, '');
  return [...plain.matchAll(/\[((?:fr|frame)[A-Z]\w*)|(?:^|[\s,])(frame-[\w-]+)/g)].map((match) => match[1] ?? match[2]);
}
