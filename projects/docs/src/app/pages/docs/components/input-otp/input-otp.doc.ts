import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsInputOtpPreviewComponent } from './previews/input-otp-preview';

const importsCode = `import { FR_INPUT_OTP_PATTERN_DIGITS_AND_CHARS, FrInputOtpModule } from '@frame-ui-ng/components/input-otp';`;

const formImportsCode = `import { FormControl, Validators } from '@angular/forms';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrFieldModule } from '@frame-ui-ng/components/field';

readonly code = new FormControl('', {
  validators: [Validators.required, Validators.minLength(6)],
});`;

const basicTs = `import { FormControl } from '@angular/forms';

readonly code = new FormControl('');`;

const basicHtml = `<frame-input-otp [formControl]="code" [maxLength]="6">
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0"></div>
    <div frInputOtpSlot [index]="1"></div>
    <div frInputOtpSlot [index]="2"></div>
    <div frInputOtpSlot [index]="3"></div>
    <div frInputOtpSlot [index]="4"></div>
    <div frInputOtpSlot [index]="5"></div>
  </div>
</frame-input-otp>`;

const separatorHtml = `<frame-input-otp [formControl]="code" [maxLength]="6">
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0"></div>
    <div frInputOtpSlot [index]="1"></div>
    <div frInputOtpSlot [index]="2"></div>
  </div>

  <div frInputOtpSeparator></div>

  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="3"></div>
    <div frInputOtpSlot [index]="4"></div>
    <div frInputOtpSlot [index]="5"></div>
  </div>
</frame-input-otp>`;

const disabledTs = `import { FormControl } from '@angular/forms';

readonly code = new FormControl({
  value: '123456',
  disabled: true,
});`;

const disabledHtml = `<frame-input-otp [formControl]="code" [maxLength]="6">
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0"></div>
    <div frInputOtpSlot [index]="1"></div>
    <div frInputOtpSlot [index]="2"></div>
    <div frInputOtpSlot [index]="3"></div>
    <div frInputOtpSlot [index]="4"></div>
    <div frInputOtpSlot [index]="5"></div>
  </div>
</frame-input-otp>`;

const invalidTs = `import { FormControl, Validators } from '@angular/forms';

readonly code = new FormControl('123', {
  validators: [Validators.required, Validators.minLength(6)],
});`;

const invalidHtml = `<frame-input-otp [formControl]="code" [maxLength]="6">
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0"></div>
    <div frInputOtpSlot [index]="1"></div>
    <div frInputOtpSlot [index]="2"></div>
    <div frInputOtpSlot [index]="3"></div>
    <div frInputOtpSlot [index]="4"></div>
    <div frInputOtpSlot [index]="5"></div>
  </div>
</frame-input-otp>`;

const fourDigitsHtml = `<frame-input-otp [formControl]="pin" [maxLength]="4">
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0" placeholder="0"></div>
    <div frInputOtpSlot [index]="1" placeholder="0"></div>
    <div frInputOtpSlot [index]="2" placeholder="0"></div>
    <div frInputOtpSlot [index]="3" placeholder="0"></div>
  </div>
</frame-input-otp>`;

const alphanumericTs = `import { FR_INPUT_OTP_PATTERN_DIGITS_AND_CHARS } from '@frame-ui-ng/components/input-otp';

readonly inviteCode = new FormControl('');
readonly pattern = FR_INPUT_OTP_PATTERN_DIGITS_AND_CHARS;`;

const alphanumericHtml = `<frame-input-otp
  [formControl]="inviteCode"
  [maxLength]="6"
  [charPattern]="pattern"
>
  <div frInputOtpGroup>
    <div frInputOtpSlot [index]="0"></div>
    <div frInputOtpSlot [index]="1"></div>
    <div frInputOtpSlot [index]="2"></div>
    <div frInputOtpSlot [index]="3"></div>
    <div frInputOtpSlot [index]="4"></div>
    <div frInputOtpSlot [index]="5"></div>
  </div>
</frame-input-otp>`;

const formHtml = `<form (submit)="$event.preventDefault()">
  <div frField [invalid]="code.invalid && code.touched">
    <label frFieldLabel>Verification code</label>
    <div frFieldContent>
      <frame-input-otp [formControl]="code" [maxLength]="6">
        <div frInputOtpGroup>
          <div frInputOtpSlot [index]="0"></div>
          <div frInputOtpSlot [index]="1"></div>
          <div frInputOtpSlot [index]="2"></div>
        </div>
        <div frInputOtpSeparator></div>
        <div frInputOtpGroup>
          <div frInputOtpSlot [index]="3"></div>
          <div frInputOtpSlot [index]="4"></div>
          <div frInputOtpSlot [index]="5"></div>
        </div>
      </frame-input-otp>
    </div>
    <p frFieldDescription>Enter the verification code we sent to m@example.com.</p>

    @if (code.invalid && code.touched) {
      <p frFieldError>Enter all 6 digits.</p>
    }
  </div>

  <button frButton type="submit" [disabled]="code.invalid">Verify</button>
</form>`;

const rtlHtml = `<div dir="rtl">
  <label>رمز التحقق</label>
  <frame-input-otp [formControl]="code" [maxLength]="6" [charPattern]="anyCharacterPattern">
    <div frInputOtpGroup>
      <div frInputOtpSlot [index]="0"></div>
      <div frInputOtpSlot [index]="1"></div>
      <div frInputOtpSlot [index]="2"></div>
      <div frInputOtpSlot [index]="3"></div>
      <div frInputOtpSlot [index]="4"></div>
      <div frInputOtpSlot [index]="5"></div>
    </div>
  </frame-input-otp>
</div>`;

const rtlTs = `import { FormControl } from '@angular/forms';

readonly code = new FormControl('١٢٣٤٥٦');
readonly anyCharacterPattern = /^.$/u;`;

export const INPUT_OTP_DOC: ComponentDoc = {
  slug: 'input-otp',
  breadcrumb: 'Components / Input OTP',

  hero: {
    id: 'input-otp-hero',
    title: 'Preview',
    description: 'Accessible one-time password input with copy-paste support and Angular reactive forms compatibility.',
    preview: {
      component: DocsInputOtpPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info input-otp',
    },
    manual: {
      steps: [
        {
          title: 'Import the input OTP primitives.',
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
    { language: 'ts', code: basicTs },
    { language: 'html', code: basicHtml },
  ],

  composition: `InputOTP
├── InputOTPGroup
│   ├── InputOTPSlot
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
└── InputOTPGroup
    ├── InputOTPSlot
    ├── InputOTPSlot
    └── InputOTPSlot`,

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsInputOtpPreviewComponent,
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorLayout: 'popover',
      inspectorTargets: [
        {
          id: 'root',
          label: 'Root',
          selector: '[data-token-target="input-otp-root"]',
          tokens: [
            '--frame-input-otp-gap',
          ],
        },
        {
          id: 'slot',
          label: 'Slot',
          selector: '[data-token-target="input-otp-slot"]',
          tokens: [
            '--frame-input-otp-slot-size',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'separator',
      title: 'Separator',
      description: 'Use `FrInputOtpSeparator` to divide a code into readable groups.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'separator' } },
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: separatorHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'Disable the reactive form control to disable the OTP input.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: disabledTs },
        { language: 'html', code: disabledHtml },
      ],
    },
    {
      id: 'controlled',
      title: 'Reactive Forms',
      description: 'Input OTP implements ControlValueAccessor and works directly with Angular reactive forms.',
      preview: {
        component: DocsInputOtpPreviewComponent,
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'invalid',
      title: 'Invalid',
      description: 'Angular validation state drives the error treatment and clears when the value becomes valid.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'invalid' } },
      },
      code: [
        { language: 'ts', code: invalidTs },
        { language: 'html', code: invalidHtml },
      ],
    },
    {
      id: 'four-digits',
      title: 'Four Digits',
      description: 'Use a shorter `maxLength` for PIN-code patterns.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'four-digits' } },
      },
      code: [
        { language: 'ts', code: `import { FormControl } from '@angular/forms';

readonly pin = new FormControl("");` },
        { language: 'html', code: fourDigitsHtml },
      ],
    },
    {
      id: 'alphanumeric',
      title: 'Alphanumeric',
      description: 'Use `FR_INPUT_OTP_PATTERN_DIGITS_AND_CHARS` to accept letters and numbers.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'alphanumeric' } },
      },
      code: [
        { language: 'ts', code: alphanumericTs },
        { language: 'html', code: alphanumericHtml },
      ],
    },
    {
      id: 'form',
      title: 'Form',
      description: 'Pair Input OTP with Field and Angular validators for full form flows.',
      preview: {
        component: DocsInputOtpPreviewComponent,
        inputs: { config: { mode: 'form' } },
      },
      code: [
        { language: 'ts', code: formImportsCode },
        { language: 'html', code: formHtml },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'Input OTP inherits text direction from its container.',
      preview: {
        component: DocsInputOtpPreviewComponent,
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
    'Input OTP builds its visible slots on top of the same surface decisions as FrInput, then adds slot, group, and separator tokens for segmented code entry.',
  tokens: `
  --frame-input-otp-slot-size: var(--frame-density-control-height-lg);
  --frame-input-otp-gap: var(--frame-density-gap-md);
  --frame-input-height: var(--frame-density-control-height-lg);
  --frame-input-radius: var(--frame-radius-md);
  --frame-input-bg: var(--frame-surface);
  --frame-input-color: var(--frame-surface-foreground);
  --frame-input-border: var(--frame-border);
  --frame-input-padding-x: var(--frame-density-control-padding-x-md);
  `,
};

