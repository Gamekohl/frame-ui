import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsCollapsiblePreviewComponent } from './previews/collapsible-preview';

const collapsibleImportsCode = `import { FrBadgeModule } from '@frame-ui-ng/components/badge';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrCollapsibleModule } from '@frame-ui-ng/components/collapsible';
import { FrInputModule } from '@frame-ui-ng/components/input';`;

export const COLLAPSIBLE_DOC: ComponentDoc = {
  slug: 'collapsible',
  breadcrumb: 'Components / Collapsible',

  hero: {
    id: 'collapsible-hero',
    title: 'Preview',
    preview: {
      component: DocsCollapsiblePreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info collapsible',
    },
    manual: {
      steps: [
        {
          title: 'Import the collapsible primitives into your component.',
          code: {
            language: 'ts',
            code: collapsibleImportsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: collapsibleImportsCode,
    },
    {
      language: 'html',
      code: `<section frCollapsible>
  <button frCollapsibleTrigger type="button">
    <span>Can I use this in my project?</span>
    <ng-icon name="tablerChevronDown" size="18" />
  </button>
  <div frCollapsibleContent>
    Yes. Use collapsible when a short answer or supporting details should stay one click away.
  </div>
</section>`,
    },
  ],

  composition: `FrCollapsible
+-- FrCollapsibleTrigger
+-- FrCollapsibleContent`,

  tokensTitle: 'Styling',
  tokensDescription:
    'Collapsible has no variables of its own. Style the classes frame-collapsible__trigger and frame-collapsible__content with plain CSS.',

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'A compact disclosure row for short answers and supporting details.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
      },
      code: [
        {
          language: 'ts',
          code: collapsibleImportsCode,
        },
        {
          language: 'html',
          code: `<section frCollapsible>
  <button frCollapsibleTrigger type="button">
    <span>Can I use this in my project?</span>
    <ng-icon name="tablerChevronDown" size="18" />
  </button>

  <div frCollapsibleContent>
    Yes. Use collapsible when a short answer or supporting details should stay one click away
    without sending people to a new page.
  </div>
</section>`,
        },
      ],
    },
    {
      id: 'controlled-state',
      title: 'Controlled State',
      description: 'Use open and openChange when the surrounding component owns the expanded state.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
        inputs: { config: { mode: 'controlled' } },
      },
      code: [
        {
          language: 'ts',
          code: `import { signal } from '@angular/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrCardModule } from '@frame-ui-ng/components/card';
import { FrCollapsibleModule } from '@frame-ui-ng/components/collapsible';

readonly detailsOpen = signal(false);`,
        },
        {
          language: 'html',
          code: `<section
  frCollapsible
  [open]="detailsOpen()"
  (openChange)="detailsOpen.set($event)"
>
  <div>
    <div>
      <p>Support handoff</p>
      <h3>Escalate checkout issue</h3>
    </div>
    <button frButton frCollapsibleTrigger appearance="outline" size="sm" type="button">
      {{ detailsOpen() ? 'Hide notes' : 'Show notes' }}
    </button>
  </div>

  <div frCollapsibleContent>
    Customer already tried a second card. Ask billing to verify the latest payment attempt.
  </div>
</section>`,
        },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'Disable the root when the disclosure should stay visible but not interactive.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        {
          language: 'ts',
          code: collapsibleImportsCode,
        },
        {
          language: 'html',
          code: `<section frCollapsible disabled>
  <button frCollapsibleTrigger type="button">
    <span>Can the rules be changed right now?</span>
    <ng-icon name="tablerChevronDown" size="18" />
  </button>

  <div frCollapsibleContent>
    This disclosure is disabled while the workspace policy is locked by an active deployment.
  </div>
</section>`,
        },
      ],
    },
    {
      id: 'settings-panel',
      title: 'Settings Panel',
      description: 'Reveal advanced controls without making the default form feel heavy.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
        inputs: { config: { mode: 'settings' } },
      },
      code: [
        {
          language: 'ts',
          code: collapsibleImportsCode,
        },
        {
          language: 'html',
          code: `<section frCollapsible defaultOpen>
  <button
    frButton
    frCollapsibleTrigger
    appearance="ghost"
    type="button"
  >
    <span>Advanced radius settings</span>
    <ng-icon name="tablerChevronDown" size="16" />
  </button>
  <div frCollapsibleContent>
    <div>
      <label>
        <span>Radius X</span>
        <input frInput value="12px" />
      </label>
      <label>
        <span>Radius Y</span>
        <input frInput value="16px" />
      </label>
    </div>
  </div>
</section>`,
        },
      ],
    },
    {
      id: 'metadata-card',
      title: 'Metadata card',
      description: 'Use a collapsible card when secondary metadata should stay available but quiet.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
        inputs: { config: { mode: 'metadata' } },
      },
      code: [
        {
          language: 'ts',
          code: collapsibleImportsCode,
        },
        {
          language: 'html',
          code: `<section frCollapsible defaultOpen>
  <button frCollapsibleTrigger type="button">
    <span>
      <span>Release metadata</span>
      <span>Build target, owner, and rollout gate for the current deploy.</span>
    </span>
    <ng-icon name="tablerChevronDown" size="18" />
  </button>

  <div frCollapsibleContent>
    <dl>
      <div>
        <dt>Environment</dt>
        <dd>Production</dd>
      </div>
      <div>
        <dt>Owner</dt>
        <dd>Platform team</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd><span frBadge variant="success">Ready</span></dd>
      </div>
    </dl>
  </div>
</section>`,
        },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL support',
      description: 'Collapsible uses logical properties, so spacing and nested content adapt in RTL.',
      preview: {
        component: DocsCollapsiblePreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        {
          language: 'ts',
          code: collapsibleImportsCode,
        },
        {
          language: 'html',
          code: `<section frCollapsible defaultOpen dir="rtl">
  <button frCollapsibleTrigger type="button">
    <span>هل يمكن استخدامه داخل لوحة إعدادات؟</span>
    <ng-icon name="tablerChevronDown" size="18" />
  </button>

  <div frCollapsibleContent>
    نعم، تستخدم المسافات خصائص منطقية حتى تتكيف مع اتجاه النص.
  </div>
</section>`,
        },
      ],
    },
  ],

};

