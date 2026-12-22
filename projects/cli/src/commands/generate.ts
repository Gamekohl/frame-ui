import path from 'node:path';

import type { Options } from '../args.js';
import { newFile, type Plan } from '../changes.js';
import { kebabCase, labelOf, parseFields, pascalCase, type Field } from '../fields.js';
import { dependencyRange, readWorkspace, resolveApp } from '../workspace.js';

const GENERATORS = { form: formTemplate, table: tableTemplate, modal: modalTemplate };

interface Names {
  /** `Customer` */
  type: string;
  /** `Customer` as text: `customer` */
  label: string;
  /** `CustomerForm` */
  component: string;
  selector: string;
}

export function runGenerate([kind, target, ...rest]: string[], options: Options): Plan {
  if (!Object.hasOwn(GENERATORS, kind ?? '') || !target || rest.length > 0) {
    throw new Error('Use "npx @frame-ui-ng/cli generate form|table|modal <name> --fields <list>".');
  }

  const workspace = readWorkspace(options.cwd);
  const app = resolveApp(workspace, options);

  if (!dependencyRange(workspace, '@frame-ui-ng/components')) {
    throw new Error('FrameUI is not set up here. Run "npx @frame-ui-ng/cli init" first.');
  }

  // Like `ng generate`: folders in front of the name are kept.
  const segments = target.split(/[\\/]/);
  const name = kebabCase(segments.pop()!).replace(new RegExp(`-${kind}$`), '');

  if (!/^[a-z][a-z\d-]*$/.test(name)) {
    throw new Error(`"${target}" is not a valid name. Use letters, digits, and dashes.`);
  }

  const fields = parseFields(options.fields);
  const id = `${name}-${kind}`;
  const names: Names = {
    type: pascalCase(name),
    label: labelOf(name).toLowerCase(),
    component: pascalCase(id),
    selector: `${app.prefix}-${id}`,
  };
  const file = path.join(app.sourceRoot, 'app', options.path ?? '', ...segments, id, `${id}.ts`);

  return {
    changes: [
      newFile(file, GENERATORS[kind as keyof typeof GENERATORS](names, fields), `${names.component}`, options),
    ],
    notes: [usage(kind as keyof typeof GENERATORS, names)],
  };
}

function usage(kind: keyof typeof GENERATORS, { type, component, selector }: Names): string {
  switch (kind) {
    case 'form':
      return `Use it: <${selector} (submitted)="save($event)" />  Pass [value] to edit an existing record.`;
    case 'table':
      return `Use it: <${selector} [rows]="rows()" />`;
    case 'modal':
      return `Use it: private readonly edit${type} = inject${component}();\n        this.edit${type}(record).subscribe((value) => { if (value) { ... } });`;
  }
}

const isBoolean = ({ type }: Field) => type === 'checkbox' || type === 'switch';
const isEmptyable = ({ type }: Field) => type === 'number' || type === 'select' || type === 'date';

function valueType(field: Field): string {
  if (isBoolean(field)) return 'boolean';
  if (field.type === 'number') return 'number';
  if (field.type === 'date') return 'Date';
  if (field.type === 'select') return field.options.map((option) => `'${option}'`).join(' | ');
  return 'string';
}

function interfaceCode(name: string, fields: Field[], nullable: (field: Field) => boolean): string {
  return `export interface ${name} {
${fields.map((field) => `  ${field.name}: ${valueType(field)}${nullable(field) ? ' | null' : ''};`).join('\n')}
}`;
}

function indent(text: string, spaces: number): string {
  return text.replace(/^(?=.)/gm, ' '.repeat(spaces));
}

function frameImports(modules: Record<string, boolean>): { names: string[]; code: string } {
  const used = Object.keys(modules).filter((slug) => modules[slug]);
  const nameOf = (slug: string) => `Fr${pascalCase(slug)}Module`;

  return {
    names: used.map(nameOf),
    code: used.map((slug) => `import { ${nameOf(slug)} } from '@frame-ui-ng/components/${slug}';`).join('\n'),
  };
}

function formModules(fields: Field[], extra: string[] = []) {
  const has = (...types: string[]) => fields.some(({ type }) => types.includes(type));

  return frameImports({
    button: true,
    checkbox: has('checkbox'),
    'date-picker': has('date'),
    field: true,
    input: has('text', 'email', 'password', 'url', 'tel', 'number'),
    modal: extra.includes('modal'),
    select: has('select'),
    switch: has('switch'),
    textarea: has('textarea'),
  });
}

function controlCode(field: Field): string {
  const validators = [
    // A checkbox that must be ticked is the exception; the default lets it be off.
    ...(field.required && !isBoolean(field) ? ['Validators.required'] : []),
    ...(field.type === 'email' ? ['Validators.email'] : []),
  ];
  const type = isEmptyable(field) ? `${valueType(field)} | null` : '';
  const initial = isBoolean(field) ? 'false' : isEmptyable(field) ? 'null' : "''";
  const rules = validators.length > 1 ? `[${validators.join(', ')}]` : validators[0];

  return `${field.name}: this.builder.control${type ? `<${type}>` : ''}(${initial}${rules ? `, ${rules}` : ''}),`;
}

function fieldTemplate(field: Field): string {
  const { name, label, type } = field;

  if (type === 'checkbox') {
    return `<label frCheckboxField>
  <input frCheckbox type="checkbox" formControlName="${name}" />
  <span frCheckboxContent><span frCheckboxLabel>${label}</span></span>
</label>`;
  }

  if (type === 'switch') {
    return `<label frSwitchField>
  <input frSwitch type="checkbox" formControlName="${name}" />
  <span frSwitchContent><span frSwitchLabel>${label}</span></span>
</label>`;
  }

  const control = {
    select: `<button type="button" [frSelect]="${name}Options" formControlName="${name}">
  <frame-select-value placeholder="Select" />
  <span frSelectIcon>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </span>
</button>`,
    date: `<frame-date-picker formControlName="${name}" />`,
    textarea: `<textarea frTextarea rows="4" formControlName="${name}"></textarea>`,
  }[type as string] ?? `<input frInput type="${type}"${autocomplete(field)} formControlName="${name}" />`;
  const errors = [
    ...(field.required ? [[`required`, `${label} is required.`]] : []),
    ...(type === 'email' ? [['email', 'Enter a valid email address.']] : []),
  ];
  const messages = errors
    .map(
      ([error, message]) => `
  @if (form.controls.${name}.touched && form.controls.${name}.hasError('${error}')) {
    <p frFieldError>${message}</p>
  }`,
    )
    .join('');
  const menu =
    type === 'select'
      ? `
<ng-template #${name}Options="frSelectContent" frSelectContent>
  <frame-select-panel>
${field.options.map((option) => `    <button type="button" frSelectItem value="${option}">${labelOf(option)}</button>`).join('\n')}
  </frame-select-panel>
</ng-template>`
      : '';

  // The field connects label, control, and errors by itself, so no ids are needed.
  return `<div frField>
  <label frFieldLabel>${label}</label>
  <div frFieldContent>
${indent(control, 4)}
  </div>${messages}
</div>${menu}`;
}

function autocomplete({ name, type }: Field): string {
  const value =
    type === 'password' ? 'current-password' : type === 'email' || type === 'tel' ? type : kebabCase(name) === 'name' ? 'name' : '';
  return value ? ` autocomplete="${value}"` : '';
}

function formGroup(fields: Field[]): string {
  return `  private readonly builder = inject(NonNullableFormBuilder);

  protected readonly form = this.builder.group({
${fields.map((field) => `    ${controlCode(field)}`).join('\n')}
  });`;
}

function angularFormImports(fields: Field[]): string {
  const validates = fields.some((field) => controlCode(field).includes('Validators'));
  return `import { NonNullableFormBuilder, ReactiveFormsModule${validates ? ', Validators' : ''} } from '@angular/forms';`;
}

/** Required numbers, dates, and choices start as null but never leave a valid form that way. */
const needsCast = (fields: Field[]) => fields.some((field) => field.required && isEmptyable(field));
const castCode = (fields: Field[], type: string) => (needsCast(fields) ? ` as ${type}` : '');
const castComment = (fields: Field[]) =>
  needsCast(fields) ? '// The form is valid here, so required values are set.\n    ' : '';

function formTemplate(names: Names, fields: Field[]): string {
  const modules = formModules(fields);
  const value = `${names.type}FormValue`;

  return `import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
${angularFormImports(fields)}
${modules.code}

${interfaceCode(value, fields, (field) => isEmptyable(field) && !field.required)}

@Component({
  selector: '${names.selector}',
  imports: [ReactiveFormsModule, ${modules.names.join(', ')}],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
${indent(fields.map(fieldTemplate).join('\n\n'), 6)}

      <button frButton type="submit" [loading]="saving()">{{ submitLabel() }}</button>
    </form>
  \`,
  styles: \`
    form {
      display: grid;
      gap: 1.25rem;
    }

    [type='submit'] {
      justify-self: start;
    }
  \`,
})
export class ${names.component} {
  /** Fills the form, e.g. to edit an existing record. */
  readonly value = input<Partial<${value}>>();
  readonly saving = input(false);
  readonly submitLabel = input('Save');
  readonly submitted = output<${value}>();

${formGroup(fields)}

  constructor() {
    effect(() => this.form.reset(this.value()));
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    ${castComment(fields)}this.submitted.emit(this.form.getRawValue()${castCode(fields, value)});
  }
}
`;
}

function modalTemplate(names: Names, fields: Field[]): string {
  const modules = formModules(fields, ['modal']);
  const value = `${names.type}ModalValue`;
  const imports = modules.code.replace(
    '{ FrModalModule }',
    '{ FR_MODAL_DATA, FrModalModule, FrModalRef, FrModalService }',
  );

  return `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
${angularFormImports(fields)}
${imports}
import { Observable } from 'rxjs';

${interfaceCode(value, fields, (field) => isEmptyable(field) && !field.required)}

/**
 * Call in a field initializer. The returned function opens the modal, optionally with a record to
 * edit, and emits the saved value or \`undefined\` when it was dismissed.
 */
export function inject${names.component}(): (
  record?: Partial<${value}>,
) => Observable<${value} | undefined> {
  const modal = inject(FrModalService);

  return (record) => modal.open<${value}>(${names.component}, { data: record ?? null }).closed;
}

@Component({
  selector: '${names.selector}',
  imports: [ReactiveFormsModule, ${modules.names.join(', ')}],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form frModalPanel [formGroup]="form" (ngSubmit)="submit()">
      <div frModalHeader>
        <h2 frModalTitle>{{ record ? 'Edit' : 'New' }} ${names.label}</h2>
      </div>

      <div frModalBody class="fields">
${indent(fields.map(fieldTemplate).join('\n\n'), 8)}
      </div>

      <div frModalFooter>
        <button frButton appearance="outline" type="button" frModalClose>Cancel</button>
        <button frButton type="submit">Save</button>
      </div>
    </form>
  \`,
  styles: \`
    .fields {
      display: grid;
      gap: 1.25rem;
    }
  \`,
})
export class ${names.component} {
  private readonly modalRef = inject<FrModalRef<unknown, ${value}>>(FrModalRef);
  protected readonly record = inject<Partial<${value}> | null>(FR_MODAL_DATA);
${formGroup(fields)}

  constructor() {
    this.form.reset(this.record ?? undefined);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    ${castComment(fields)}this.modalRef.close(this.form.getRawValue()${castCode(fields, value)});
  }
}
`;
}

function tableTemplate(names: Names, fields: Field[]): string {
  const modules = frameImports({
    badge: fields.some(({ type }) => type === 'select'),
    empty: true,
    input: true,
    pagination: true,
    table: true,
  });
  const pipes = [
    ...(fields.some(({ type }) => type === 'date') ? ['DatePipe'] : []),
    ...(fields.some(({ type }) => type === 'number') ? ['DecimalPipe'] : []),
  ];
  const row = `${names.type}Row`;
  const optional = (field: Field) => !field.required;

  return `${pipes.length ? `import { ${pipes.join(', ')} } from '@angular/common';\n` : ''}import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
${modules.code}

${interfaceCode(row, fields, optional)}

@Component({
  selector: '${names.selector}',
  imports: [${[...pipes, ...modules.names].join(', ')}],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <input
      #search
      frInput
      type="search"
      placeholder="Search"
      aria-label="Search ${names.label}"
      (input)="filter(search.value)"
    />

    <div frTableContainer>
      <table frTable variant="outline" [dataSource]="visibleRows()">
${indent(fields.map(columnTemplate).join('\n\n'), 8)}

        <tr frHeaderRow *frHeaderRowDef="columns"></tr>
        <tr frRow *frRowDef="let row; columns: columns"></tr>

        <ng-template frNoDataRow>
          <tr>
            <td [attr.colspan]="columns.length">
              <div frEmpty>
                <div frEmptyHeader>
                  <h3 frEmptyTitle>Nothing found</h3>
                  <p frEmptyDescription>{{ query() ? 'Try another search.' : 'There are no entries yet.' }}</p>
                </div>
              </div>
            </td>
          </tr>
        </ng-template>
      </table>
    </div>

    @if (totalPages() > 1) {
      <nav
        frPagination
        #pagination="frPagination"
        [page]="currentPage()"
        (pageChange)="page.set($event)"
        [totalPages]="totalPages()"
      >
        <ul frPaginationContent>
          <li frPaginationItem><button frPaginationPrevious type="button"></button></li>
          @for (item of pagination.pages(); track $index) {
            <li frPaginationItem>
              @if (item === 'ellipsis') {
                <span frPaginationEllipsis></span>
              } @else {
                <button frPaginationLink type="button" [page]="item">{{ item }}</button>
              }
            </li>
          }
          <li frPaginationItem><button frPaginationNext type="button"></button></li>
        </ul>
      </nav>
    }
  \`,
  styles: \`
    :host {
      display: grid;
      gap: 1rem;
    }

    input {
      max-width: 20rem;
    }

    .sort {
      border: 0;
      padding: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }

    [aria-sort='ascending'] .sort::after {
      content: ' \\\\2191';
    }

    [aria-sort='descending'] .sort::after {
      content: ' \\\\2193';
    }
  \`,
})
export class ${names.component} {
  readonly rows = input.required<readonly ${row}[]>();
  readonly pageSize = input(10);

  protected readonly columns: Array<keyof ${row}> = [${fields.map(({ name }) => `'${name}'`).join(', ')}];
  protected readonly query = signal('');
  protected readonly page = signal(1);
  private readonly sort = signal<{ column: keyof ${row}; direction: 1 | -1 } | null>(null);

  // shortcut: filters and sorts in the browser, move both to the server beyond a few thousand rows.
  private readonly matches = computed(() => {
    const query = this.query().trim().toLowerCase();
    const sort = this.sort();
    const rows = this.rows().filter((row) =>
      this.columns.some((column) => String(row[column] ?? '').toLowerCase().includes(query)),
    );

    return sort
      ? rows.sort((a, b) => sort.direction * compare(a[sort.column], b[sort.column]))
      : rows;
  });
  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.matches().length / this.pageSize())),
  );
  protected readonly currentPage = computed(() => Math.min(this.page(), this.totalPages()));
  protected readonly visibleRows = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.matches().slice(start, start + this.pageSize());
  });

  protected filter(query: string): void {
    this.query.set(query);
    this.page.set(1);
  }

  protected sortBy(column: keyof ${row}): void {
    const sort = this.sort();
    this.sort.set({ column, direction: sort?.column === column && sort.direction === 1 ? -1 : 1 });
  }

  protected sortState(column: keyof ${row}): 'ascending' | 'descending' | 'none' {
    const sort = this.sort();
    return sort?.column !== column ? 'none' : sort.direction === 1 ? 'ascending' : 'descending';
  }
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'string' && typeof b === 'string') {
    return a.localeCompare(b, undefined, { numeric: true });
  }

  return Number(a ?? 0) - Number(b ?? 0);
}
`;
}

function columnTemplate(field: Field): string {
  const { name, label, type } = field;
  const numeric = type === 'number' ? ' frTableNumeric' : '';
  const value = `row.${name}`;
  const cell =
    type === 'date'
      ? `{{ ${value} | date }}`
      : type === 'number'
        ? `{{ ${value} | number }}`
        : isBoolean(field)
          ? `{{ ${value} ? 'Yes' : 'No' }}`
          : type === 'select'
            ? `<span frBadge variant="secondary">{{ ${value} }}</span>`
            : `{{ ${value} }}`;

  return `<ng-container frColumnDef="${name}">
  <th frHeaderCell${numeric} *frHeaderCellDef [attr.aria-sort]="sortState('${name}')">
    <button class="sort" type="button" (click)="sortBy('${name}')">${label}</button>
  </th>
  <td frCell${numeric} *frCellDef="let row">${cell}</td>
</ng-container>`;
}
