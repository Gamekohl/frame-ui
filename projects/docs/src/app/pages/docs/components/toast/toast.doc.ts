import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsToastPreviewComponent } from './previews/toast-preview';

const importsCode = `import { FrToastModule, FrToastService } from '@frame-ui-ng/components/toast';`;

const basicTs = `import { inject } from '@angular/core';
${importsCode}

private readonly toast = inject(FrToastService);

notify(): void {
  this.toast.show('Workspace synced', {
    description: 'All local changes are now available on the server.',
  });
}`;

const viewportHtml = `<ng-template #toastCloseIcon>
  <ng-icon name="tablerX" />
</ng-template>

<frame-toast-viewport [closeIcon]="toastCloseIcon" />`;

const variantsTs = `this.toast.success('Release promoted');
this.toast.info('Preview refreshed');
this.toast.warning('Storage almost full');
this.toast.error('Deploy failed');`;

const actionTs = `this.toast.show('Comment archived', {
  description: 'You can restore it before leaving this page.',
  action: {
    label: 'Undo',
    handler: () => this.toast.success('Comment restored'),
  },
});`;

const loadingTs = `const id = this.toast.loading('Uploading package', {
  description: 'This toast stays open while work is pending.',
});

this.toast.update(id, {
  title: 'Package uploaded',
  description: 'The artifact is ready to attach to a release.',
  variant: 'success',
  loading: false,
  duration: 3200,
});`;

const dismissibleTs = `this.toast.show('Manual review required', {
  description: 'This toast has no close button.',
  duration: 0,
  dismissible: false,
  variant: 'warning',
});

this.toast.dismissAll();`;

const positionTs = `this.toast.info('Position: top-center', {
  position: 'top-center',
});`;

const customCss = `.branded-toasts {
  --frame-toast-bg: color-mix(in srgb, var(--frame-primary) 10%, var(--frame-surface));
  --frame-toast-border: color-mix(in srgb, var(--frame-primary) 38%, var(--frame-border));
  --frame-toast-radius: var(--frame-radius-lg);
  --frame-toast-shadow: 0 24px 70px color-mix(in srgb, var(--frame-primary) 22%, transparent);
  --frame-toast-status-color: var(--frame-primary);
}`;

const tokens = `--frame-toast-bg: var(--frame-surface);
--frame-toast-color: var(--frame-foreground);
--frame-toast-border: var(--frame-border);
--frame-toast-radius: var(--frame-radius-lg);
--frame-toast-shadow: var(--frame-shadow-md);
--frame-toast-padding: var(--frame-density-gap-lg) var(--frame-density-gap-md) var(--frame-density-gap-lg) var(--frame-density-gap-lg);
--frame-toast-width: min(100vw - 2rem, 26rem);
--frame-toast-inset: var(--frame-density-gap-xl);
--frame-toast-status-color: var(--frame-muted-foreground);`;

export const TOAST_DOC: ComponentDoc = {
  slug: 'toast',
  breadcrumb: 'Components / Toast',

  hero: {
    id: 'toast-hero',
    title: 'Preview',
    preview: {
      component: DocsToastPreviewComponent,
      inputs: {
        config: { mode: 'basic' },
      },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info toast',
    },
    manual: {
      steps: [
        {
          title: 'Import the toast viewport and service.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
        {
          title: 'Place one viewport near the application root.',
          description:
            'The service can be injected anywhere. The viewport is responsible for rendering queued notifications.',
          code: {
            language: 'html',
            code: viewportHtml,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'html',
      code: viewportHtml,
    },
    {
      language: 'ts',
      code: basicTs,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsToastPreviewComponent,
      containerClass: 'block',
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Toast root',
          selector: '[data-token-target="toast-root"]',
          tokens: [
            '--frame-toast-padding',
            '--frame-toast-radius',
            '--frame-toast-bg',
            '--frame-toast-color',
            '--frame-toast-border',
            '--frame-toast-shadow',
          ],
        },
        {
          id: 'status',
          label: 'Status marker',
          selector: '[data-token-target="toast-status"]',
          tokens: [
            '--frame-toast-status-color',
          ],
        },
        {
          id: 'title',
          label: 'Title',
          selector: '[data-token-target="toast-title"]',
          tokens: [
            '--frame-toast-color',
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
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'custom-styling' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<ng-template #toastCloseIcon>
  <ng-icon name="tablerX" />
</ng-template>

<div class="branded-toasts">
  <frame-toast-viewport [closeIcon]="toastCloseIcon" />
</div>`,
        },
        {
          language: 'css',
          code: customCss,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Trigger a short notification from any component that can inject the service.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'basic' },
        },
      },
      code: [
        { language: 'html', code: viewportHtml },
        { language: 'ts', code: basicTs },
      ],
    },
    {
      id: 'variants',
      title: 'Variants',
      description: 'Use semantic variants for neutral, success, info, warning, and error states.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'variants' },
        },
      },
      code: [{ language: 'ts', code: variantsTs }],
    },
    {
      id: 'stackable',
      title: 'Card stack',
      description: 'Multiple calls layer into a compact card stack instead of replacing the previous message.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'stack' },
        },
      },
      code: [
        {
          language: 'ts',
          code: `this.toast.info('Import started', { duration: 0 });
this.toast.success('Assets optimized', { duration: 0 });
this.toast.warning('Two rows need review', { duration: 0 });`,
        },
      ],
    },
    {
      id: 'action',
      title: 'Action',
      description: 'Attach one optional action for undo, retry, open, or review flows.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'action' },
        },
      },
      code: [{ language: 'ts', code: actionTs }],
    },
    {
      id: 'loading',
      title: 'Loading',
      description: 'Create a persistent loading toast and update it when the async work completes.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'loading' },
        },
      },
      code: [{ language: 'ts', code: loadingTs }],
    },
    {
      id: 'dismissible',
      title: 'Dismissible',
      description: 'Disable the close button for pinned notices and dismiss them from code.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'dismissible' },
        },
      },
      code: [{ language: 'ts', code: dismissibleTs }],
    },
    {
      id: 'position',
      title: 'Position',
      description: 'Choose one of six viewport positions per toast.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'position' },
        },
      },
      code: [{ language: 'ts', code: positionTs }],
    },
    {
      id: 'rtl',
      title: 'RTL',
      description: 'The toast viewport inherits text direction from its surrounding container.',
      preview: {
        component: DocsToastPreviewComponent,
        inputs: {
          config: { mode: 'rtl' },
        },
      },
      code: [
        {
          language: 'ts',
          code: importsCode,
        },
        {
          language: 'html',
          code: `<ng-template #toastCloseIcon>
  <ng-icon name="tablerX" />
</ng-template>

<div dir="rtl" lang="ar">
  <frame-toast-viewport [closeIcon]="toastCloseIcon" />
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design tokens',
  tokensDescription:
    'Toast tokens control viewport placement, stack rhythm, panel surface, text, actions, close button, variants, and motion.',
  tokens,
};
