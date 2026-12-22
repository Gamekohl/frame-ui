import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsDatePickerPreviewComponent } from './previews/date-picker-preview';

const importsCode = `import { ReactiveFormsModule } from '@angular/forms';
import { FrDatePickerModule } from '@frame-ui-ng/components/date-picker';`;

const formCode = `import { FormControl } from '@angular/forms';

readonly date = new FormControl<Date | null>(new Date());`;

const basicHtml = `<frame-date-picker [formControl]="date" />`;

const rangeTs = `import { FormControl } from '@angular/forms';
import { FrCalendarDateRange } from '@frame-ui-ng/components/calendar';

readonly range = new FormControl<FrCalendarDateRange>({
  from: new Date(2026, 0, 20),
  to: new Date(2026, 1, 9),
});`;

const rangeHtml = `<frame-date-picker
  mode="range"
  [numberOfMonths]="2"
  [formControl]="range"
/>`;

const dobTs = `import { FormControl } from '@angular/forms';

readonly currentYear = new Date().getFullYear();
readonly birthday = new FormControl<Date | null>(null);`;

const dobHtml = `<frame-date-picker
  placeholder="Select date"
  [fromYear]="1926"
  [toYear]="currentYear"
  [formControl]="birthday"
/>`;

const inputTs = `import { FormControl } from '@angular/forms';

readonly subscriptionDate = new FormControl<Date | null>(null);`;

const inputHtml = `<frame-date-picker
  editable
  placeholder="Select date"
  [formControl]="subscriptionDate"
/>`;

const timeTs = `import { FormControl } from '@angular/forms';

readonly startsAt = new FormControl<Date | null>(new Date());`;

const timeHtml = `<frame-date-picker
  showTime
  placeholder="Select date"
  [formControl]="startsAt"
/>`;

const validationTs = `import { FormControl, Validators } from '@angular/forms';

readonly publishDate = new FormControl<Date | null>(null, {
  validators: Validators.required,
});`;

const validationHtml = `<div frField>
  <label frFieldLabel>Publish date</label>
  <div frFieldContent>
    <frame-date-picker
      placeholder="Select date"
      [formControl]="publishDate"
    />
  </div>
  <p frFieldDescription>Required date picker using Angular reactive forms.</p>

  @if (publishDate.hasError('required') && publishDate.touched) {
    <p frFieldError>Please select a date.</p>
  }
</div>`;

const customNavHtml = `<frame-date-picker
  [formControl]="date"
  [previousMonthTemplate]="previousIcon"
  [nextMonthTemplate]="nextIcon"
  previousMonthLabel="Previous calendar month"
  nextMonthLabel="Next calendar month"
/>

<ng-template #previousIcon>
  <ng-icon name="tablerChevronLeft" size="16" />
</ng-template>

<ng-template #nextIcon>
  <ng-icon name="tablerChevronRight" size="16" />
</ng-template>`;
const customNavTs = `${importsCode}
${formCode}`;

const presetsHtml = `<frame-date-picker
  [presets]="presets"
  [formControl]="date"
/>`;

const presetsTs = `import { FormControl } from '@angular/forms';
import { FrDatePickerPreset } from '@frame-ui-ng/components/date-picker';

const addDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

readonly date = new FormControl<Date | null>(new Date());

readonly presets: FrDatePickerPreset[] = [
  { label: 'Today', value: () => new Date() },
  { label: 'Tomorrow', value: () => addDays(1) },
  { label: 'In 7 days', value: () => addDays(7) },
];`;

const rtlTs = `import { FormControl } from '@angular/forms';

readonly date = new FormControl<Date | null>(new Date());`;

const rtlHtml = `<div dir="rtl">
  <frame-date-picker
    dir="rtl"
    locale="ar-SA"
    placeholder="اختر تاريخًا"
    [formControl]="date"
  />
</div>`;

export const DATE_PICKER_DOC: ComponentDoc = {
  slug: 'date-picker',
  breadcrumb: 'Components / Date Picker',

  hero: {
    id: 'date-picker-hero',
    title: 'Preview',
    description: 'A calendar-backed date picker with range selection, presets, editable input, time input, and reactive forms support.',
    preview: {
      component: DocsDatePickerPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info date-picker',
    },
    manual: {
      steps: [
        {
          title: 'Import the date picker component.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: importsCode },
    { language: 'ts', code: formCode },
    { language: 'html', code: basicHtml },
  ],

  composition: `DatePicker
└── Trigger / Editable input
    └── CDK Overlay
        ├── Calendar
        ├── Time input
        └── Presets`,

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsDatePickerPreviewComponent,
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'content',
          label: 'Panel',
          selector: '.docs-date-picker-inspector',
          tokens: [
            '--frame-date-picker-panel-bg',
          ],
        },
        {
          id: 'calendar',
          label: 'Calendar',
          selector: '.docs-date-picker-inspector .frame-calendar',
          tokens: [
            '--frame-calendar-bg',
            '--frame-calendar-cell-size',
            '--frame-calendar-selected-bg',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'A basic date picker with built-in month and year selection.',
      preview: {
        component: DocsDatePickerPreviewComponent,
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'ts', code: formCode },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'range',
      title: 'Range Picker',
      description: 'Use range mode with two visible months for selecting start and end dates.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'range' } },
      },
      code: [
        { language: 'ts', code: rangeTs },
        { language: 'html', code: rangeHtml },
      ],
    },
    {
      id: 'date-of-birth',
      title: 'Date of Birth',
      description: 'Constrain the available year range for birthday-style selection.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'dob' } },
      },
      code: [
        { language: 'ts', code: dobTs },
        { language: 'html', code: dobHtml },
      ],
    },
    {
      id: 'input',
      title: 'Input',
      description: 'Set `editable` when users should be able to type a date as well as pick it from the calendar. Typed dates follow the order of the locale: 03/04/2026 is the 4th of March in en-US and the 3rd of April in en-GB.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'input' } },
      },
      code: [
        { language: 'ts', code: inputTs },
        { language: 'html', code: inputHtml },
      ],
    },
    {
      id: 'time-picker',
      title: 'Time Picker',
      description: 'Set `showTime` to preserve hours and minutes on the selected Date value.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'time' } },
      },
      code: [
        { language: 'ts', code: timeTs },
        { language: 'html', code: timeHtml },
      ],
    },
    {
      id: 'reactive-forms-validation',
      title: 'Reactive Forms Validation',
      description: 'Use Date Picker directly with Angular validators such as `Validators.required`.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'validation' } },
      },
      code: [
        { language: 'ts', code: validationTs },
        { language: 'html', code: validationHtml },
      ],
    },
    {
      id: 'custom-navigation',
      title: 'Custom Navigation',
      description: 'Pass custom previous and next templates through Date Picker to customize the underlying calendar navigation buttons.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'custom-nav' } },
      },
      code: [
        { language: 'ts', code: customNavTs },
        { language: 'html', code: customNavHtml },
      ],
    },
    {
      id: 'presets',
      title: 'Presets',
      description: 'Preset buttons can set absolute values or lazily compute values such as today, tomorrow, and relative offsets.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'presets' } },
      },
      code: [
        { language: 'ts', code: presetsTs },
        { language: 'html', code: presetsHtml },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'The trigger, overlay, and calendar inherit direction and locale configuration.',
      preview: {
        component: DocsDatePickerPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: rtlTs },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokensDescription:
    'Date picker tokens style the trigger and overlay shell. The inner calendar keeps using the existing calendar token contract.',
  tokens: `
  --frame-date-picker-height: var(--frame-density-control-height-lg);
  --frame-date-picker-width: 17.5rem;
  --frame-date-picker-radius: var(--frame-radius-md);
  --frame-date-picker-bg: var(--frame-background);
  --frame-date-picker-border: var(--frame-border-strong);
  --frame-date-picker-color: var(--frame-foreground);
  --frame-date-picker-panel-bg: var(--frame-surface);
  `,
};

