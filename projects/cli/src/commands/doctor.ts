import fs from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import type { Options } from '../args.js';
import { readCatalog, type Entry } from '../catalog.js';
import { applyPlan, type Change, type Plan } from '../changes.js';
import { RENAMED_VARIABLES } from '../renamed-variables.js';
import { addNamedImport, addToArrayProperty, findNode, findProperty, parseSource } from '../source.js';
import { COMPONENT_STYLES, usesTailwind } from '../styles.js';
import {
  dependencyRange,
  findProvidersFile,
  majorVersion,
  packageFolder,
  readJson,
  readWorkspace,
  resolveApp,
  sourceFiles,
  type App,
} from '../workspace.js';
import { ANGULAR_MAJOR, hasStyles, planSetup } from './init.js';
import { localStyles, missingStyles, updateStyles } from './styles.js';

const FOUNDATION = '@frame-ui-ng/foundation';
const VARIABLE = /--frame-[\w-]+/g;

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

export function runDoctor(options: Options): void {
  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);
  const problems: string[] = [];
  const hints: string[] = [];
  const version = (name: string) => {
    const folder = packageFolder(options.cwd, name);
    return folder && readJson<{ version: string }>(path.join(folder, 'package.json')).version;
  };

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
    hints.push(`${path.relative(options.cwd, file)}: ${name} no longer exists. Style the .frame-* class instead.`);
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

  const missing = components ? findMissingImports(app.sourceRoot, readCatalog(options.cwd)) : [];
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
      () => planSetup(workspace, app, options),
      () => ({ changes: planImports(missing), notes: [] }),
    ];
    for (const fix of fixes) {
      const plan = fix();
      if (plan.changes.length > 0 || plan.install || plan.notes.length > 0) applyPlan(plan, options);
    }
    updateStyles(options);
  } else {
    console.log(`\n${problems.length} problem(s). "npx @frame-ui-ng/cli doctor --fix" solves missing setup and imports.`);
    process.exitCode = 1;
  }
}

/** Finds FrameUI selectors in templates whose directive the component does not import. */
export function findMissingImports(folder: string, catalog: Entry[]): MissingImport[] {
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

  return sourceFiles(folder).flatMap((file) => {
    const text = fs.readFileSync(file, 'utf8');

    if (!text.includes('@Component(')) {
      return [];
    }

    const source = parseSource(text);

    return source.statements.filter(ts.isClassDeclaration).flatMap((node) => {
      const metadata = componentMetadata(node);
      const imported = metadata && importedNames(metadata, source);

      if (!metadata || !imported) {
        return [];
      }

      const template = readTemplate(file, metadata, source);
      const reported = new Set<string>();

      return template.tokens.flatMap(({ token, line }) => {
        const provider = providers.get(token);

        if (!provider || reported.has(provider.name) || [...provider.names].some((name) => imported.has(name))) {
          return [];
        }

        reported.add(provider.name);
        return [{ file: template.file, line, token, name: provider.name, from: provider.from, component: file, className: node.name?.text }];
      });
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

/** Component variables the app sets although the installed styles do not read them. */
function removedVariables(cwd: string, app: App): Map<string, string> {
  const folder = path.join(packageFolder(cwd, '@frame-ui-ng/components')!, 'styles');
  const sheets = fs.existsSync(folder) ? fs.readdirSync(folder).filter((file) => file.endsWith('.css')) : [];
  const css = sheets.map((file) => fs.readFileSync(path.join(folder, file), 'utf8')).join('');
  const known = new Set(css.match(VARIABLE));
  const removed = new Map<string, string>();

  for (const file of codeFiles(app)) {
    for (const name of fs.readFileSync(file, 'utf8').match(VARIABLE) ?? []) {
      const ofComponent = sheets.some((sheet) => name.startsWith(`--frame-${path.basename(sheet, '.css')}-`));
      if (ofComponent && !known.has(name) && !RENAMED_VARIABLES[name.slice(8)]) removed.set(name, file);
    }
  }

  return removed;
}

function codeFiles(app: App): string[] {
  const stylesheets = app.styles.filter((file) => path.isAbsolute(file) && fs.existsSync(file));

  return [...new Set([...sourceFiles(app.sourceRoot, /\.(ts|html|css|scss)$/), ...stylesheets])];
}

/** FrameUI 1 had a package for the theme, asked who controls it, and used longer variable names. */
function planMigration(app: App): Change[] {
  return codeFiles(app).flatMap((file) => {
    const before = fs.readFileSync(file, 'utf8');
    const after = before
      .replace(new RegExp(`(['"])${FOUNDATION}\\1`, 'g'), '$1@frame-ui-ng/components/theme$1')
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
): { file: string; tokens: Array<{ token: string; line: number }> } {
  const inline = findProperty(metadata, 'template')?.initializer;

  if (inline) {
    const start = source.getLineAndCharacterOfPosition(inline.getStart()).line;
    return { file, tokens: templateTokens(inline.getText(), start + 1) };
  }

  const url = findProperty(metadata, 'templateUrl')?.initializer;
  const html = url && ts.isStringLiteralLike(url) ? path.join(path.dirname(file), url.text) : '';

  return html && fs.existsSync(html)
    ? { file: html, tokens: templateTokens(fs.readFileSync(html, 'utf8'), 1) }
    : { file, tokens: [] };
}

export function templateTokens(html: string, firstLine: number): Array<{ token: string; line: number }> {
  const text = html.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '));
  const tokens: Array<{ token: string; line: number }> = [];

  for (const tag of text.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g)) {
    const attributes = tag[2].replace(/"[^"]*"|'[^']*'/g, '').matchAll(/[\s[(*]((?:fr|frame)[A-Z]\w*)/g);
    const line = firstLine + text.slice(0, tag.index).split('\n').length - 1;

    for (const token of [tag[1], ...[...attributes].map((match) => match[1])]) {
      if (/^(frame-|fr[A-Z]|frame[A-Z])/.test(token)) tokens.push({ token, line });
    }
  }

  return tokens;
}

function selectorTokens(selector: string): string[] {
  const plain = selector.replace(/:not\([^)]*\)/g, '');
  return [...plain.matchAll(/\[((?:fr|frame)[A-Z]\w*)|(?:^|[\s,])(frame-[\w-]+)/g)].map((match) => match[1] ?? match[2]);
}
