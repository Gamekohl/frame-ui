import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';

import ts from 'typescript';

const CLI = path.join(import.meta.dirname, '../dist/index.js');
const folders = [];
after(() => folders.forEach((folder) => fs.rmSync(folder, { recursive: true, force: true })));

const CONFIG = `import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
  ],
};
`;
const TYPES = `import * as i0 from "@angular/core";
import { FrTone } from "@frame-ui-ng/components/theme";
type Unused = string;
/** Button control. */
export declare class FrButton {
  readonly size: import("@angular/core").InputSignal<"sm" | "md">;
  readonly tone: import("@angular/core").InputSignal<FrTone>;
  static ɵdir: i0.ɵɵDirectiveDeclaration<FrButton, "button[frButton], a[frButton]", ["frButton"], { "size": { "alias": "size"; "required": false; "isSignal": true; }; "tone": { "alias": "tone"; "required": false; "isSignal": true; }; }, { "pressed": "pressed"; }, never, never, true, never>;
}
export declare class FrButtonModule {
  static ɵmod: i0.ɵɵNgModuleDeclaration<FrButtonModule, never, [typeof FrButton], [typeof FrButton]>;
}`;

function workspace({ files = {}, angular = '^22.0.0', installed = true, styles = 'src/styles.css' } = {}) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'frame-cli-'));
  folders.push(cwd);
  const library = 'node_modules/@frame-ui-ng/components';
  const write = {
    'angular.json': `{
  // comments are allowed here
  "projects": { "shop": { "projectType": "application", "prefix": "shop", "sourceRoot": "src",
    "architect": { "build": { "options": { "styles": ["${styles}"] } } } } }
}`,
    'package.json': JSON.stringify({
      dependencies: { '@angular/core': angular, ...(installed ? { '@frame-ui-ng/components': '2.0.0' } : {}) },
    }),
    'src/app/app.config.ts': CONFIG,
    [styles]: "@import 'tailwindcss';\n",
    ...(installed
      ? {
          [`${library}/package.json`]: '{ "name": "@frame-ui-ng/components", "version": "2.0.0" }',
          [`${library}/types/frame-ui-ng-components-button.d.ts`]: TYPES,
          [`${library}/types/frame-ui-ng-components-theme.d.ts`]: 'export type FrTone = "calm" | "loud";',
          [`${library}/examples.json`]: '{ "button": "<button frButton>Save</button>" }',
          [`${library}/types/frame-ui-ng-components-modal.d.ts`]: 'declare class A {}\nexport { A as FrModalService };',
          [`${library}/styles.css`]: ['theme', 'button', 'spinner', 'modal', 'table', 'corner-handles']
            .map((name) => `@import './styles/${name}.css';`)
            .join('\n'),
          [`${library}/styles/entries.json`]:
            '{ "theme": ["theme"], "button": ["button", "spinner"], "modal": ["button", "spinner", "modal"], "table": ["table"] }',
        }
      : {}),
    ...files,
  };

  for (const [file, content] of Object.entries(write)) {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.writeFileSync(path.join(cwd, file), content);
  }

  return {
    write: (file, content) => fs.writeFileSync(path.join(cwd, file), content),
    read: (file) => fs.readFileSync(path.join(cwd, file), 'utf8'),
    exists: (file) => fs.existsSync(path.join(cwd, file)),
    cwd,
    run: (...args) => {
      const result = spawnSync(process.execPath, [CLI, ...args, '--cwd', cwd, '--skip-install'], { encoding: 'utf8' });
      return { code: result.status, output: result.stdout + result.stderr };
    },
  };
}

function assertParses(code) {
  const { diagnostics } = ts.transpileModule(code, { reportDiagnostics: true });
  assert.deepEqual(diagnostics.map((item) => item.messageText), []);
}

test('init connects provider, styles, and Tailwind once', () => {
  const app = workspace();
  assert.equal(app.run('init', '--yes').code, 0);

  const config = app.read('src/app/app.config.ts');
  assertParses(config);
  assert.match(config, /import \{ provideFrameUI \} from '@frame-ui-ng\/components\/theme';/);
  assert.match(config, /provideRouter\(\[\]\),\n    provideFrameUI\(\),/);

  const css = app.read('src/styles.css');
  assert.match(css, /^@import 'tailwindcss';\n@import '@frame-ui-ng\/components\/styles.css' layer\(components\);/);
  assert.match(css, /--color-primary: var\(--frame-primary\);/);

  assert.match(app.run('init', '--yes').output, /Nothing to change/);
  assert.equal(app.read('src/styles.css'), css);
});

test('init keeps colors the app already defines and Windows line endings', () => {
  const app = workspace({
    files: { 'src/styles.css': '@import "tailwindcss";\r\n@theme {\r\n  --color-primary: red;\r\n}\r\nbody { background: white; }\r\n' },
  });
  app.run('init', '--yes');

  const css = app.read('src/styles.css');
  assert.match(css, /--frame-primary: var\(--color-primary\);/);
  assert.doesNotMatch(css, /--color-primary: var/);
  assert.equal(css.match(/body/g).length, 1);
  assert.doesNotMatch(css, /[^\r]\n/);
});

test('init handles NgModule apps and Sass', () => {
  const app = workspace({
    styles: 'src/styles.scss',
    files: {
      'src/styles.scss': "@use 'theme';\n",
      'src/app/app.config.ts': '',
      'src/app/app.module.ts': 'import { NgModule } from "@angular/core";\n\n@NgModule({\n  declarations: [App],\n})\nexport class AppModule {}\n',
    },
  });
  app.run('init', '--yes');

  const module = app.read('src/app/app.module.ts');
  assertParses(module);
  assert.match(module, /from "@frame-ui-ng\/components\/theme"/);
  assert.match(module, /declarations: \[App\],\n  providers: \[provideFrameUI\(\)\]/);
  assert.match(app.read('src/styles.scss'), /^@use 'theme';\n[^]*body \{\n  background: var\(--frame-background\);/);
  assert.deepEqual(JSON.parse(app.read('angular.json')).projects.shop.architect.build.options.styles, [
    '@frame-ui-ng/components/styles.css',
    'src/styles.scss',
  ]);
});

test('init leaves the page colors to Bootstrap and says so', () => {
  const app = workspace({
    styles: 'src/styles.scss',
    files: {
      'src/styles.scss': "@import 'bootstrap/scss/bootstrap';\n",
      'package.json': '{ "dependencies": { "@angular/core": "^22.0.0", "bootstrap": "^5.3.0" } }',
    },
  });
  assert.match(app.run('init', '--yes').output, /theming#bootstrap/);
  assert.equal(app.read('src/styles.scss'), "@import 'bootstrap/scss/bootstrap';\n");
});

test('init and doctor replace version 1 before they touch the code', () => {
  const app = workspace({
    files: {
      'package.json': '{ "dependencies": { "@angular/core": "^22.0.0", "@frame-ui-ng/components": "^1.1.0", "@frame-ui-ng/charts": "^1.1.0", "@frame-ui-ng/foundation": "^1.1.0" } }',
      'node_modules/@frame-ui-ng/components/package.json': '{ "name": "@frame-ui-ng/components", "version": "1.1.0" }',
      'src/app/app.config.ts': `import { provideFrameUI } from '@frame-ui-ng/foundation';\n${CONFIG.replace('provideRouter([])', 'provideFrameUI()')}`,
    },
  });
  const run = (...args) => spawnSync(process.execPath, [CLI, ...args, '--cwd', app.cwd], { encoding: 'utf8' });

  assert.match(run('init', '--dry-run').stdout, /npm install @frame-ui-ng\/components@2 @frame-ui-ng\/charts@2[^]*doctor --fix/);
  assert.match(run('doctor', '--fix', '--dry-run').stdout, /1\.1\.0 is installed[^]*remove  @frame-ui-ng\/foundation[^]*npm install @frame-ui-ng\/components@2/);

  const { code, output } = app.run('doctor', '--fix');
  assert.equal(code, 1);
  assert.doesNotMatch(output, /No problems/);
  assert.match(app.read('src/app/app.config.ts'), /foundation/);
});

test('init refuses other Angular versions and writes nothing on a dry run', () => {
  assert.match(workspace({ angular: '^21.0.0' }).run('init', '--yes').output, /needs Angular 22.*ng update/);

  const app = workspace();
  assert.match(app.run('init', '--dry-run').output, /update {2}src/);
  assert.equal(app.read('src/app/app.config.ts'), CONFIG);
});

test('add writes a block with the app prefix and never overwrites silently', () => {
  const app = workspace();
  const result = app.run('add', 'login');
  assert.equal(result.code, 0, result.output);

  const code = app.read('src/app/login/login.ts');
  assertParses(code);
  assert.match(code, /selector: 'shop-login'/);
  assert.match(app.run('add', 'login').output, /already exists/);

  const charts = app.run('add', 'analytics', '--dry-run').output;
  assert.match(charts, /add the FrameUI styles|load the FrameUI styles/);
  assert.match(app.run('add', 'nope').output, /Unknown block "nope"/);
  assert.match(workspace({ installed: false }).run('add', 'login').output, /cli init/);
});

test('generate writes valid forms, tables, and modals for every field type', () => {
  const app = workspace();
  const fields =
    'firstName,email:email,secret:password,web:url,phone:tel,age:number,notes:textarea:optional,plan:select:free/pro,terms:checkbox,active:switch,born:date:optional';

  for (const kind of ['form', 'table', 'modal']) {
    const result = app.run('generate', kind, 'crm/customer', '--fields', fields);
    assert.equal(result.code, 0, result.output);
    const code = app.read(`src/app/crm/customer-${kind}/customer-${kind}.ts`);
    assertParses(code);
    assert.match(code, new RegExp(`selector: 'shop-customer-${kind}'`));
    assert.match(code, /plan: 'free' \| 'pro';/);
    assert.match(code, /born: Date \| null;/);
    assert.match(code, />First name</);
    assert.doesNotMatch(code, /frCheckboxContent/);
  }
});

test('generate explains wrong input', () => {
  const app = workspace();
  const error = (...args) => app.run('generate', ...args).output;

  assert.match(error('form', 'a'), /Pass the fields/);
  assert.match(error('form', 'a', '-f', 'x:nope'), /Unknown type "nope"/);
  assert.match(error('form', 'a', '-f', 'x:select'), /needs plain options/);
  assert.match(error('form', 'a', '-f', "x:select:it's"), /needs plain options/);
  assert.match(error('form', 'a', '-f', 'x,x'), /listed twice/);
  assert.match(error('constructor', 'a', '-f', 'x'), /form\|table\|modal/);
});

test('info reads the installed types', () => {
  const { output } = workspace().run('info', 'FrButton');
  assert.match(output, /import \{ FrButtonModule \} from '@frame-ui-ng\/components\/button';/);
  assert.match(output, /\[size\] {2}"sm" \| "md"/);
  assert.match(output, /\(pressed\)/);
  assert.match(output, /\ntype FrTone = "calm" \| "loud";\n/);
  assert.doesNotMatch(output, /Unused/);
  assert.match(output, /Example\n\n<button frButton>/);
  assert.equal(workspace().run('info', 'frame-button').output, output);
  assert.match(workspace().run('info', 'buttons').output, /Did you mean button\?/);

  const service = workspace({
    files: {
      'node_modules/@frame-ui-ng/components/types/frame-ui-ng-components-theme.d.ts': `export type FrTone = "calm" | "loud";
/** Reads and changes the theme. */
export declare class ThemeService {
  private readonly root;
  readonly tone: import("@angular/core").Signal<FrTone>;
  setTone(tone: FrTone): void;
  ngOnDestroy(): void;
  static ɵprov: i0.ɵɵInjectableDeclaration<any>;
}
export declare function provideFrameUI(options?: object): EnvironmentProviders;
export declare function internal(): void;`,
    },
  }).run('info', 'ThemeService').output;
  assert.match(service, /import \{ ThemeService, provideFrameUI \} from '@frame-ui-ng\/components\/theme';/);
  assert.match(service, /inject\(ThemeService\)\n  Reads and changes the theme\.\n  tone: Signal<FrTone>\n  setTone\(tone: FrTone\): void\n/);
  assert.match(service, /type FrTone = [^]*docs\/theming/);
  assert.doesNotMatch(service, /root|ngOnDestroy|internal/);
});

test('mcp answers one JSON message per line', () => {
  const messages = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' },
    { id: 3, method: 'tools/call', params: { name: 'get_component', arguments: { name: 'button' } } },
    { id: 4, method: 'tools/call', params: { name: 'get_component', arguments: { name: 'nope' } } },
    { id: 5, method: 'tools/call', params: { name: 'get_block', arguments: { name: 'login' } } },
    { id: 6, method: 'tools/call', params: { name: 'toString' } },
    { id: 7, method: 'nope' },
  ].map((message) => JSON.stringify({ jsonrpc: '2.0', ...message }));
  const { stdout, stderr, status } = spawnSync(process.execPath, [CLI, 'mcp', '--cwd', workspace().cwd], {
    encoding: 'utf8',
    input: [...messages, '{broken', ''].join('\n'),
  });
  const answers = stdout.trim().split('\n').map((line) => JSON.parse(line));

  assert.equal(status, 0, stderr);
  assert.deepEqual(answers.map(({ id }) => id), [1, 2, 3, 4, 5, 6, 7, null]);
  assert.equal(answers[0].result.protocolVersion, '2025-06-18');
  assert.ok(answers[1].result.tools.every(({ inputSchema }) => inputSchema.type === 'object'));
  assert.match(answers[2].result.content[0].text, /import \{ FrButtonModule \}/);
  assert.equal(answers[3].result.isError, true);
  assert.match(answers[4].result.content[0].text, /Tailwind CSS 4[^]*export class Login/);
  assert.equal(answers[5].error.code, -32602);
  assert.equal(answers[6].error.code, -32601);
  assert.equal(answers[7].error.code, -32700);
});

test('doctor finds and fixes missing imports', () => {
  const component = (template, rest = '') =>
    `import { Component } from '@angular/core';\n\n@Component({\n  selector: 'shop-x',${rest}\n  ${template},\n})\nexport class X {}\n`;
  const app = workspace({
    files: {
      'src/app/inline.ts': component('template: `\n    <!-- <a frButton></a> -->\n    <button frButton [size]="a > b">x</button>`'),
      'src/app/external.ts': component("templateUrl: './external.html'", '\n  imports: [],'),
      'src/app/external.html': '<p>text</p>\n<a frButton>x</a>\n',
      'src/app/shared.ts': component("template: '<a frButton>x</a>'", '\n  imports: [SHARED],'),
      'src/app/plain.ts': component("template: '<p title=\"frButton\">frButton</p>'"),
    },
  });
  app.run('init', '--yes');

  const { code, output } = app.run('doctor');
  assert.equal(code, 1);
  assert.match(output, /inline\.ts:7 uses frButton without importing FrButtonModule/);
  assert.match(output, /external\.html:2 uses frButton/);
  assert.doesNotMatch(output, /shared\.ts|plain\.ts/);

  assert.match(app.run('doctor', '--fix').output, /import the components it uses[^]*2 problem\(s\) left to solve by hand/);
  for (const file of ['inline', 'external']) {
    const text = app.read(`src/app/${file}.ts`);
    assertParses(text);
    assert.match(text, /imports: \[FrButtonModule\]/);
  }
  assert.doesNotMatch(app.run('doctor').output, /without importing/);
});

test('doctor names the way from Angular 21 instead of installing', () => {
  const app = workspace({
    files: {
      'package.json': '{ "dependencies": { "@angular/core": "^21.2.0", "@angular/cdk": "^21.2.0", "@frame-ui-ng/components": "^1.1.0" } }',
      'node_modules/@frame-ui-ng/components/package.json': '{ "name": "@frame-ui-ng/components", "version": "1.1.0" }',
    },
  });
  for (const command of [['doctor', '--fix'], ['init', '--yes']]) {
    const { code, output } = app.run(...command);
    assert.equal(code, 1);
    assert.match(output, /Run "ng update @angular\/core@22 @angular\/cdk@22 --force" first/);
  }
});

test('doctor finds directives that do not exist', () => {
  const template = `
    <button frButton frButon (frButtonGone)="x()">x</button>
    <ul frNavigationMenuList frButon></ul>
    <p frOwn frText="a" frOther title="frNope" [frBound]="1"></p>`;
  const app = workspace({
    files: {
      'src/app/a.ts': `import { Component } from '@angular/core';\nimport { FrButtonModule } from '@frame-ui-ng/components/button';\n\n@Component({\n  imports: [FrButtonModule],\n  template: \`${template}\`,\n})\nexport class A {}\n`,
      'src/app/own.ts': "import { Directive } from '@angular/core';\n@Directive({ selector: '[frOwn]' })\nexport class Own { frText = input(''); }\n",
      'package.json': '{ "dependencies": { "@angular/core": "^22.0.0", "@frame-ui-ng/components": "2.0.0", "other": "1.0.0" } }',
      'node_modules/other/package.json': '{ "name": "other", "version": "1.0.0", "peerDependencies": { "@angular/core": "22" } }',
      'node_modules/other/index.d.ts': 'static ɵdir: i0.ɵɵDirectiveDeclaration<Other, "[frOther]", never, {}, {}, never, never, true, never>;',
    },
  });
  const unknown = app.run('doctor').output.match(/a\.ts:\d+ uses \w+, which/g);
  assert.deepEqual(unknown, ['a.ts:7 uses frButon, which', 'a.ts:8 uses frNavigationMenuList, which']);
});

test('doctor finds buttons that lost frButton', () => {
  const template = `
    <button type="button" appearance="outline" [disabled]="busy" (click)="go()">x</button>
    <a routerLink="/x" #link><span frButtonLabel>x</span></a>
    <button frButton appearance="outline"><span frButtonLabel>x</span></button>
    <button type="submit" disabled>plain</button>
    <button mat-button appearance="outline">x</button>
    <button [appPrimary]="true"><i frButtonIcon></i></button>`;
  const app = workspace({
    files: {
      'src/app/a.ts': `import { Component } from '@angular/core';\nimport { FrButtonModule } from '@frame-ui-ng/components/button';\n\n@Component({\n  imports: [FrButtonModule],\n  template: \`${template}\`,\n})\nexport class A {}\n`,
      'src/app/own.ts': "import { Directive } from '@angular/core';\n@Directive({ selector: 'button[appPrimary]' })\nexport class Own {}\n",
    },
  });
  assert.deepEqual(app.run('doctor').output.match(/a\.ts:\d+ has a .* but/g), [
    'a.ts:7 has a <button> with appearance but',
    'a.ts:8 has a <a> with frButtonLabel but',
  ]);
});

test('doctor --fix loads the chart styles with the import', () => {
  const charts = 'node_modules/@frame-ui-ng/charts';
  const app = workspace({
    files: {
      [`${charts}/package.json`]: '{ "name": "@frame-ui-ng/charts", "version": "2.0.0" }',
      [`${charts}/types/frame-ui-ng-charts.d.ts`]:
        'export declare class FrChart {\n  static ɵcmp: i0.ɵɵComponentDeclaration<FrChart, "frame-chart", never, {}, {}, never, never, true, never>;\n}',
      'src/app/a.ts': "import { Component } from '@angular/core';\n\n@Component({\n  template: '<frame-chart />',\n})\nexport class A {}\n",
    },
  });
  app.run('init', '--yes');
  app.run('doctor', '--fix');
  assert.match(app.read('src/app/a.ts'), /imports: \[FrChart\]/);
  assert.match(app.read('src/styles.css'), /charts\/styles\.css/);

  app.write('src/styles.css', app.read('src/styles.css').replace(/.*charts.*\n/, ''));
  assert.match(app.run('doctor').output, /do not load @frame-ui-ng\/charts\/styles\.css/);
});

test('styles loads only what the app uses and stays current', () => {
  const app = workspace({
    files: {
      'src/app/a.ts': "import {\n  FrModalService as Modals,\n} from '@frame-ui-ng/components';\n",
      'src/app/b.spec.ts': "import { FrTable } from '@frame-ui-ng/components/table';\n",
    },
  });
  assert.match(app.run('styles').output, /cli init/);
  app.run('init', '--yes');
  assert.equal(app.run('styles').code, 0);

  const names = () => [...app.read('src/frame-ui.css').matchAll(/styles\/([\w-]+)\.css/g)].map((match) => match[1]);
  assert.deepEqual(names(), ['theme', 'button', 'spinner', 'modal', 'corner-handles']);
  assert.match(app.read('src/styles.css'), /@import '\.\/frame-ui\.css' layer\(components\);/);
  assert.doesNotMatch(app.read('src/styles.css'), /components\/styles\.css/);
  assert.match(app.run('init', '--yes').output, /Nothing to change/);

  app.write('src/app/c.ts', "import { FrTable } from '@frame-ui-ng/components/table';\nimport '@frame-ui-ng/charts';\n");
  assert.match(app.run('doctor').output, /lacks table, charts\. Run/);
  app.run('doctor', '--fix');
  assert.ok(names().includes('table'));
  assert.match(app.read('src/frame-ui.css'), /charts\/styles\.css/);
  assert.match(app.run('styles').output, /Nothing to change/);
});

test('styles works with Sass and reads workspace libraries', () => {
  const app = workspace({
    styles: 'src/styles.scss',
    files: {
      'src/styles.scss': '',
      'angular.json': JSON.stringify({
        projects: {
          shop: { projectType: 'application', sourceRoot: 'src', architect: { build: { options: { styles: ['src/styles.scss'] } } } },
          ui: { projectType: 'library', sourceRoot: 'libs/ui' },
        },
      }),
      'libs/ui/x.ts': "export * from '@frame-ui-ng/components/table';",
    },
  });
  app.run('init', '--yes');
  app.run('styles');

  assert.deepEqual(JSON.parse(app.read('angular.json')).projects.shop.architect.build.options.styles, [
    'src/frame-ui.css',
    'src/styles.scss',
  ]);
  assert.match(app.read('src/frame-ui.css'), /styles\/table\.css/);
  assert.match(app.run('styles').output, /Nothing to change/);
});

test('doctor moves apps from the foundation package', () => {
  const app = workspace({
    files: {
      'src/app/app.config.ts': CONFIG.replace('providers: [', "providers: [\n    provideFrameUI({\n      theme: {\n        controlledBy: 'app',\n        using: 'class',\n      },\n    }),").replace(
        /^/,
        "import { provideFrameUI } from '@frame-ui-ng/foundation';\n",
      ),
      'src/styles.css': "@import '@frame-ui-ng/foundation/styles.css';\n@import '@frame-ui-ng/components/styles.css';\n",
    },
  });
  assert.match(app.run('doctor').output, /app\.config\.ts still uses names from FrameUI 1/);
  app.run('doctor', '--fix');
  assert.match(app.read('src/app/app.config.ts'), /from '@frame-ui-ng\/components\/theme'/);
  assert.match(app.read('src/app/app.config.ts'), /provideFrameUI\(\),/);
  assert.doesNotMatch(app.read('src/styles.css'), /foundation/);
});

test('doctor keeps imports without a successor and names them', () => {
  const app = workspace({
    files: { 'src/app/a.ts': "import { cx, ThemeService as Theme } from '@frame-ui-ng/foundation';\nimport type { ClassValue } from '@frame-ui-ng/foundation';\n" },
  });
  app.run('doctor', '--fix');
  assert.equal(
    app.read('src/app/a.ts'),
    "import { ThemeService as Theme } from '@frame-ui-ng/components/theme';\nimport { cx } from '@frame-ui-ng/foundation';\nimport type { ClassValue } from '@frame-ui-ng/foundation';\n",
  );
  const { output } = app.run('doctor');
  assert.match(output, /a\.ts imports cx, ClassValue, which FrameUI 2 does not have/);
  assert.doesNotMatch(output, /still uses names/);
});

test('doctor renames variables and reports removed ones', () => {
  const app = workspace({
    files: {
      'src/app/page.css': '.a { --frame-button-root-height: 3rem; --frame-button-loading-size: 2rem; --frame-button-bg: red; --frame-spacing-md: 1rem; --frame-chart-1: red; --frame-own: 1; }',
      'node_modules/@frame-ui-ng/components/styles/button.css': '.frame-button{height:var(--frame-button-height);background:var(--frame-button-bg)}',
    },
  });
  const { output } = app.run('doctor');
  assert.match(output, /page\.css: --frame-button-loading-size no longer exists/);
  assert.match(output, /--frame-spacing-md no longer exists\. Use your own value/);
  assert.doesNotMatch(output, /--frame-(chart-1|own)/);
  app.run('doctor', '--fix');
  assert.match(app.read('src/app/page.css'), /--frame-button-height: 3rem; --frame-button-loading-size: 2rem; --frame-button-bg: red/);
});
