import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsCalendarPreviewComponent } from './previews/calendar-preview';

const calendarImportsCode = `import { FrCalendarModule } from '@frame-ui-ng/components/calendar';`;

export const CALENDAR_DOC: ComponentDoc = {
  slug: 'calendar',
  breadcrumb: 'Components / Calendar',

  hero: {
    id: 'calendar-hero',
    title: 'Preview',
    preview: {
      component: DocsCalendarPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info calendar',
    },
    manual: {
      steps: [
        {
          title: 'Import the calendar component.',
          code: {
            language: 'ts',
            code: calendarImportsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: `import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FrCalendarModule } from '@frame-ui-ng/components/calendar';

date = new FormControl<Date | null>(new Date());`,
    },
    {
      language: 'html',
      code: `<frame-calendar [formControl]="date" />`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsCalendarPreviewComponent,
      inputs: {
        config: {
          mode: 'inspector',
        },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Calendar',
          selector: '.docs-calendar-inspector-demo',
          tokens: [
            '--frame-calendar-bg',
            '--frame-calendar-color',
            '--frame-calendar-border',
            '--frame-calendar-radius',
            '--frame-calendar-padding',
            '--frame-calendar-cell-size',
          ],
        },
        {
          id: 'caption',
          label: 'Caption',
          selector: '.docs-calendar-inspector-demo .frame-calendar__caption',
          tokens: [
            '--frame-calendar-color',
          ],
        },
        {
          id: 'weekday',
          label: 'Weekday',
          selector: '.docs-calendar-inspector-demo .frame-calendar__weekday',
          tokens: [
            '--frame-calendar-cell-size',
          ],
        },
        {
          id: 'day',
          label: 'Day Cell',
          selector: '.docs-calendar-inspector-demo .frame-calendar__day',
          tokens: [
            '--frame-calendar-cell-size',
            '--frame-calendar-cell-radius',
          ],
        },
        {
          id: 'selected',
          label: 'Selected Day',
          selector: '.docs-calendar-inspector-demo [data-range-start] .frame-calendar__day',
          tokens: [
            '--frame-calendar-selected-bg',
            '--frame-calendar-selected-color',
          ],
        },
        {
          id: 'range',
          label: 'Range Fill',
          selector: '.docs-calendar-inspector-demo [data-range-middle]',
          tokens: [
            '--frame-calendar-range-bg',
          ],
        },
        {
          id: 'metadata',
          label: 'Date Label',
          selector: '.docs-calendar-inspector-demo .frame-calendar__day-meta',
          tokens: [
            '--frame-calendar-cell-size',
          ],
        },
      ],
    },
  },

  styling: {
    description: 'Set the variables on a wrapper, so only the components inside it change.',
    preview: {
      id: 'custom-styling-preview',
      title: 'Custom Styling Preview',
      description: 'The same component with a few variables set.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: {
          config: { mode: 'custom-size' },
        },
      },
      code: [
        {
          language: 'css',
          code: `.booking-calendar {
  --frame-calendar-cell-size: 3rem;
  --frame-calendar-selected-bg: var(--frame-primary);
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'A single-date calendar with native button cells and month navigation.',
      preview: {
        component: DocsCalendarPreviewComponent,
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

date: Date | null = new Date();`,
        },
        {
          language: 'html',
          code: `<frame-calendar [selected]="date" (selectedChange)="date = $any($event)" />`,
        },
      ],
    },
    {
      id: 'range',
      title: 'Range Calendar',
      description: 'Set mode="range" and optionally render multiple months for start and end date selection.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'range' } },
      },
      code: [
        {
          language: 'ts',
          code: `import { FrCalendarDateRange, FrCalendarModule } from '@frame-ui-ng/components/calendar';

month = new Date(2026, 5, 1);
range: FrCalendarDateRange = {
  from: new Date(2026, 5, 8),
  to: new Date(2026, 5, 13),
};`,
        },
        {
          language: 'html',
          code: `<frame-calendar
  locale="de-DE"
  mode="range"
  [firstDayOfWeek]="1"
  [month]="month"
  [selected]="range"
  (selectedChange)="range = $any($event)"
/>`,
        },
      ],
    },
    {
      id: 'dropdown',
      title: 'Month and Year Selector',
      description: 'Use captionLayout="dropdown" with fromYear and toYear to expose month and year selects.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'dropdown' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

month = new Date(2026, 5, 1);`,
        },
        {
          language: 'html',
          code: `<frame-calendar
  captionLayout="dropdown"
  [month]="month"
  [fromYear]="1926"
  [toYear]="2026"
/>`,
        },
      ],
    },
    {
      id: 'presets',
      title: 'Presets',
      description: 'Compose preset buttons around the calendar and update the selected date from application state.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'presets' } },
      },
      code: [
        {
          language: 'ts',
          code: `import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCalendarModule } from '@frame-ui-ng/components/calendar';

date: Date | null = new Date();
tomorrow = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  new Date().getDate() + 1,
);`,
        },
        {
          language: 'html',
          code: `<frame-calendar [selected]="date" (selectedChange)="date = $any($event)" />

<button frButton appearance="outline" type="button" (click)="date = tomorrow">
  Tomorrow
</button>`,
        },
      ],
    },
    {
      id: 'date-time',
      title: 'Date and Time Picker',
      description: 'Pair the calendar with native time inputs when the flow needs a date and time range.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'date-time' } },
      },
      code: [
        {
          language: 'ts',
          code: `import { FormsModule } from '@angular/forms';
import { FrCalendarModule } from '@frame-ui-ng/components/calendar';

date: Date | null = new Date();
startTime = '09:00';
endTime = '17:00';`,
        },
        {
          language: 'html',
          code: `<frame-calendar [selected]="date" (selectedChange)="date = $any($event)" />
<input type="time" [(ngModel)]="startTime" />
<input type="time" [(ngModel)]="endTime" />`,
        },
      ],
    },
    {
      id: 'disabled-dates',
      title: 'Disabled dates',
      description: 'Pass disabledDates to prevent selection and style unavailable dates.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'disabled-dates' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

disabledDates = [
  new Date(2026, 1, 6),
  new Date(2026, 1, 13),
  new Date(2026, 1, 20),
];`,
        },
        {
          language: 'html',
          code: `<frame-calendar [disabledDates]="disabledDates" />`,
        },
      ],
    },
    {
      id: 'custom-size',
      title: 'Custom Cell Size',
      description: 'Use --frame-calendar-cell-size to resize the day grid, including custom date labels.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'custom-size' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

dateLabels = {
  '2026-12-01': '$100',
  '2026-12-05': '$120',
};`,
        },
        {
          language: 'html',
          code: `<frame-calendar class="booking-calendar" [dateLabels]="dateLabels" />`,
        },
        {
          language: 'css',
          code: `.booking-calendar {
  --frame-calendar-cell-size: 3rem;
}`,
        },
      ],
    },
    {
      id: 'select-trigger',
      title: 'Open from select',
      description:
        'Use the select trigger and panel primitives to present a compact date-picker style calendar.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'select-trigger', className: 'inline-block' } },
      },
      code: [
        {
          language: 'ts',
          code: `import { computed, signal } from '@angular/core';
import { FrCalendarModule } from '@frame-ui-ng/components/calendar';
import { FrSelectModule } from '@frame-ui-ng/components/select';

date = signal<Date | null>(new Date());
dateLabel = computed(() =>
  this.date()
    ? new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(this.date()!)
    : null,
);`,
        },
        {
          language: 'html',
          code: `<button [frSelect]="calendarSelect" [value]="dateLabel()" type="button">
  <frame-select-value placeholder="Pick a date"></frame-select-value>
  <span frSelectIcon>
    <ng-icon name="tablerChevronDown" size="16" />
  </span>
</button>

<ng-template #calendarSelect="frSelectContent" frSelectContent position="popper">
  <div frSelectPanel>
    <frame-calendar [selected]="date()" (selectedChange)="date.set($any($event))" />
  </div>
</ng-template>`,
        },
      ],
    },
    {
      id: 'week-numbers',
      title: 'Week Numbers',
      description: 'Use showWeekNumber to display ISO week numbers at the start of each row.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'week-numbers' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

month = new Date(2026, 1, 1);`,
        },
        {
          language: 'html',
          code: `<frame-calendar [month]="month" showWeekNumber />`,
        },
      ],
    },
    {
      id: 'timezone',
      title: 'Selected Date With Time Zone',
      description: 'Pass timeZone when date labels and selected dates should be formatted for a specific zone.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'timezone' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

date: Date | null = null;
timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;`,
        },
        {
          language: 'html',
          code: `<frame-calendar [timeZone]="timeZone" [selected]="date" />`,
        },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL support',
      description: 'Pass dir="rtl" and an RTL locale to mirror layout and localize month and weekday labels.',
      preview: {
        component: DocsCalendarPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        {
          language: 'ts',
          code: `${calendarImportsCode}

date: Date | null = new Date();`,
        },
        {
          language: 'html',
          code: `<div dir="rtl">
  <frame-calendar dir="rtl" locale="ar-SA" />
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-calendar-bg: var(--frame-surface);
  --frame-calendar-color: var(--frame-surface-foreground);
  --frame-calendar-border: var(--frame-border);
  --frame-calendar-radius: var(--frame-radius-lg);
  --frame-calendar-padding: var(--frame-density-control-padding-x-md);
  --frame-calendar-cell-size: var(--frame-density-control-height-md);
  --frame-calendar-cell-radius: var(--frame-radius-md);
  --frame-calendar-selected-bg: var(--frame-primary);
  --frame-calendar-selected-color: var(--frame-primary-foreground);
  --frame-calendar-range-bg: color-mix(in srgb, var(--frame-primary) 14%, transparent);
  `,
};

