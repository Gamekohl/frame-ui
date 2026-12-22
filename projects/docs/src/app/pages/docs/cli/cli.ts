import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsTocComponent } from '../shared/components/docs-toc/docs-toc';
import { DocsTocItem } from '../shared/components/docs-toc/docs-toc.types';

@Component({
  selector: 'app-cli-page',
  imports: [DocsCodeBlockComponent, DocsTocComponent, RouterLink],
  templateUrl: './cli.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CliPage {
  protected readonly toc: DocsTocItem[] = [
    { id: 'installation', title: 'Installation' },
    { id: 'commands', title: 'Commands' },
    { id: 'init', title: 'init' },
    { id: 'add', title: 'add' },
    { id: 'generate', title: 'generate' },
    { id: 'fields', title: 'Fields' },
    { id: 'styles', title: 'styles' },
    { id: 'info', title: 'info' },
    { id: 'doctor', title: 'doctor' },
    { id: 'mcp', title: 'mcp' },
    { id: 'options', title: 'Options' },
  ];

  protected readonly commands = [
    { id: 'init', description: 'Install and connect FrameUI in an app.' },
    { id: 'add', description: 'Copy finished screens into the app.' },
    { id: 'generate', description: 'Write a typed form, table, or modal.' },
    { id: 'styles', description: 'Load only the CSS of the components in use.' },
    { id: 'info', description: 'Show how to import and use a component.' },
    { id: 'doctor', description: 'Find setup mistakes and missing imports.' },
    { id: 'mcp', description: 'Let AI tools look up components and blocks.' },
  ];

  protected readonly options = [
    { name: '--dry-run', description: 'Shows what would change and writes nothing.' },
    { name: '--project <name>', description: 'Picks the application in a workspace with several.' },
    { name: '--cwd <path>', description: 'Runs in another workspace folder.' },
    {
      name: '--package-manager <name>',
      description: 'npm, pnpm, yarn, or bun. Detected from your project by default.',
    },
    { name: '--skip-install', description: 'Does not install packages.' },
    { name: '--path <folder>', description: 'Target folder inside src/app, for add and generate.' },
    { name: '--force', description: 'Replaces existing files, for add and generate.' },
    { name: '--yes, -y', description: 'Does not ask before it writes, for init.' },
    { name: '--charts', description: 'Also sets up the charts package, for init.' },
    { name: '--no-tokens', description: 'Leaves page and Tailwind colors alone, for init.' },
  ];

  protected readonly npxCode = `npx @frame-ui-ng/cli init`;

  protected readonly installCode = `npm install --save-dev @frame-ui-ng/cli
npx frame help`;

  protected readonly initCode = `npx frame init

# also set up @frame-ui-ng/charts
npx frame init --charts

# only show the changes
npx frame init --dry-run

# no questions, for scripts
npx frame init --yes`;

  protected readonly initOutput = `Planned changes (nothing was written):
  run     npm install @frame-ui-ng/components@2 @angular/cdk@22 @angular/forms@22
  update  src/app/app.config.ts  register provideFrameUI()
  update  src/styles.css  add the FrameUI styles`;

  protected readonly addCode = `# list all blocks
npx frame add

# copy one or several
npx frame add login signup two-factor

# into src/app/admin
npx frame add workspace-shell --path admin`;

  protected readonly addOutput = `  create  src/app/login/login.ts  login

Route: { path: 'login', loadComponent: () => import('./login/login').then((m) => m.Login) }`;

  protected readonly generateCode = `npx frame generate form customers/customer --fields "name,email:email,plan:select:free/pro"
npx frame generate table customers/customer --fields "name,email:email,plan:select:free/pro"
npx frame generate modal customers/customer --fields "name,email:email,plan:select:free/pro"`;

  protected readonly customersCode = `import { Component, signal } from '@angular/core';
import { FrButton } from '@frame-ui-ng/components/button';

import { injectCustomerModal } from './customer-modal/customer-modal';
import { CustomerRow, CustomerTable } from './customer-table/customer-table';

@Component({
  selector: 'app-customers',
  imports: [CustomerTable, FrButton],
  template: \`
    <button frButton type="button" (click)="create()">New customer</button>
    <app-customer-table [rows]="customers()" />
  \`,
})
export class Customers {
  protected readonly customers = signal<CustomerRow[]>([]);
  private readonly editCustomer = injectCustomerModal();

  protected create(): void {
    this.editCustomer().subscribe((customer) => {
      if (customer) this.customers.update((list) => [...list, customer]);
    });
  }
}`;

  protected readonly fieldsCode = `npx frame generate form booking \\
  --fields "name,email:email,guests:number,room:select:single/double,arrival:date,notes:textarea:optional"`;

  protected readonly stylesCode = `npx frame styles`;

  protected readonly prebuildCode = `"scripts": {
  "prebuild": "frame styles"
}`;

  protected readonly infoCode = `npx frame info spinner`;

  protected readonly infoOutput = `import { FrSpinnerModule } from '@frame-ui-ng/components/spinner';

FrSpinner  [frSpinner], frame-spinner
  Spinner indicator with size variants.
  #ref="frSpinner"
  [sizeValue]  string | null
  [decorative]  boolean
  [duration]  string | null
  [label]  string
  [size]  "xs" | "sm" | "md" | "lg" | "xl"
  [stroke]  string | null

Example

import { FrSpinnerModule } from '@frame-ui-ng/components/spinner';

<span frSpinner label="Loading project data"></span>

https://frame-ui.com/docs/components/spinner`;

  protected readonly doctorCode = `npx frame doctor

# repair what it can
npx frame doctor --fix`;

  protected readonly doctorOutput = `✗ src/app/app.ts:5 uses frButton without importing FrButtonModule. Angular ignores it silently.

1 problem(s). "npx @frame-ui-ng/cli doctor --fix" solves missing setup and imports.`;
}
