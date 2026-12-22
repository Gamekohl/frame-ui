import { ComponentDoc } from '../../shared/models/component-doc.model';
import { BreadcrumbPreviewConfig, DocsBreadcrumbPreviewComponent } from './previews/breadcrumb-preview';

const breadcrumbImportsCode = `import { FrBreadcrumbModule } from '@frame-ui-ng/components/breadcrumb';`;

const customStylingConfig: BreadcrumbPreviewConfig = {
  className: 'w-full rounded-3xl border p-6',
  style: `--frame-breadcrumb-color: color-mix(in srgb, var(--frame-primary) 42%, var(--frame-muted-foreground));
--frame-breadcrumb-active-color: var(--frame-primary);
--frame-breadcrumb-gap: 0.5rem;`,
};

export const BREADCRUMB_DOC: ComponentDoc = {
  slug: 'breadcrumb',
  breadcrumb: 'Components / Breadcrumb',

  hero: {
    id: 'breadcrumb-hero',
    title: 'Preview',
    preview: {
      component: DocsBreadcrumbPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info breadcrumb',
    },
    manual: {
      steps: [
        {
          title: 'Import the breadcrumb primitives you need for the navigation trail.',
          code: {
            language: 'ts',
            code: breadcrumbImportsCode,
          },
        },
      ],
    },
  },

  usage: [
    {
      language: 'ts',
      code: breadcrumbImportsCode,
    },
    {
      language: 'html',
      code: `<nav frBreadcrumb aria-label="Breadcrumb">
  <ol frBreadcrumbList>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/">Home</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/docs/components">Components</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <span frBreadcrumbPage>Breadcrumb</span>
    </li>
  </ol>
</nav>`,
    },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsBreadcrumbPreviewComponent,
      inputs: {
        config: {
          tokenPrefix: 'breadcrumb',
        },
      },
      inspectorTargets: [
        {
          id: 'root',
          label: 'Root',
          selector: '[data-token-target="breadcrumb-root"]',
          tokens: [
            '--frame-breadcrumb-color',
          ],
        },
        {
          id: 'list',
          label: 'List',
          selector: '[data-token-target="breadcrumb-list"]',
          tokens: [
            '--frame-breadcrumb-gap',
          ],
        },
        {
          id: 'link',
          label: 'Link',
          selector: '[data-token-target="breadcrumb-link"]',
          tokens: [
            '--frame-breadcrumb-color',
            '--frame-breadcrumb-active-color',
          ],
        },
        {
          id: 'page',
          label: 'Current page',
          selector: '[data-token-target="breadcrumb-page"]',
          tokens: [
            '--frame-breadcrumb-active-color',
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
        component: DocsBreadcrumbPreviewComponent,
        inputs: {
          config: customStylingConfig,
        },
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<div class="brand-breadcrumb">
  <nav frBreadcrumb aria-label="Breadcrumb">
    <!-- breadcrumb list -->
  </nav>
</div>`,
        },
        {
          language: 'css',
          code: `.brand-breadcrumb {
${customStylingConfig.style}
}`,
        },
      ],
    },
  },

  examples: [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'Use a nav landmark with an ordered list so the trail has clear navigation semantics and predictable screen reader output.',
      preview: {
        component: DocsBreadcrumbPreviewComponent,
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<nav frBreadcrumb aria-label="Breadcrumb">
  <ol frBreadcrumbList>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/">Home</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/docs/components">Components</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <span frBreadcrumbPage>Breadcrumb</span>
    </li>
  </ol>
</nav>`,
        },
      ],
    },
    {
      id: 'custom-separator',
      title: 'Custom separator',
      description:
        'Place content inside FrBreadcrumbSeparator when the default slash should be replaced by a product-specific glyph.',
      preview: {
        component: DocsBreadcrumbPreviewComponent,
        inputs: {
          config: { mode: 'custom-separator' },
        },
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<nav frBreadcrumb aria-label="Breadcrumb">
  <ol frBreadcrumbList>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/">Docs</a>
    </li>
    <li frBreadcrumbSeparator>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6"></path>
      </svg>
    </li>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/docs/components">Components</a>
    </li>
    <li frBreadcrumbSeparator>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m9 18 6-6-6-6"></path>
      </svg>
    </li>
    <li frBreadcrumbItem>
      <span frBreadcrumbPage>Breadcrumb</span>
    </li>
  </ol>
</nav>`,
        },
      ],
    },
    {
      id: 'collapsed',
      title: 'Collapsed',
      description:
        'Use FrBreadcrumbEllipsis to represent omitted levels while keeping an accessible label for assistive technology.',
      preview: {
        component: DocsBreadcrumbPreviewComponent,
        inputs: {
          config: { mode: 'collapsed' },
        },
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<nav frBreadcrumb aria-label="Breadcrumb">
  <ol frBreadcrumbList>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/">Home</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <span frBreadcrumbEllipsis label="More documentation pages"></span>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <a frBreadcrumbLink href="/docs/components">Components</a>
    </li>
    <li frBreadcrumbSeparator></li>
    <li frBreadcrumbItem>
      <span frBreadcrumbPage>Breadcrumb</span>
    </li>
  </ol>
</nav>`,
        },
      ],
    },
    {
      id: 'responsive',
      title: 'Responsive',
      description:
        'Hide lower-value ancestors at smaller breakpoints and truncate long current pages to preserve layout stability.',
      preview: {
        component: DocsBreadcrumbPreviewComponent,
        containerClass: 'block w-full',
        inputs: {
          config: { mode: 'responsive' },
        },
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<div class="responsive-breadcrumb">
  <nav frBreadcrumb aria-label="Breadcrumb">
    <ol frBreadcrumbList class="responsive-breadcrumb__list">
      <li frBreadcrumbItem class="responsive-breadcrumb__optional-sm">
        <a frBreadcrumbLink href="/">FrameUI</a>
      </li>
      <li frBreadcrumbSeparator class="responsive-breadcrumb__optional-sm"></li>
      <li frBreadcrumbItem class="responsive-breadcrumb__optional-md">
        <a frBreadcrumbLink href="/docs">Documentation</a>
      </li>
      <li frBreadcrumbSeparator class="responsive-breadcrumb__optional-md"></li>
      <li frBreadcrumbItem>
        <a frBreadcrumbLink href="/docs/components">Components</a>
      </li>
      <li frBreadcrumbSeparator></li>
      <li frBreadcrumbItem class="responsive-breadcrumb__current-item">
        <span frBreadcrumbPage class="responsive-breadcrumb__current">
          Breadcrumb with a long current page
        </span>
      </li>
    </ol>
  </nav>
</div>`,
        },
        {
          language: 'css',
          code: `.responsive-breadcrumb {
  container-type: inline-size;
  inline-size: 100%;
  min-inline-size: 0;
}

.responsive-breadcrumb__list {
  flex-wrap: nowrap;
  min-inline-size: 0;
}

.responsive-breadcrumb__optional-sm,
.responsive-breadcrumb__optional-md {
  display: none;
}

.responsive-breadcrumb__current-item {
  flex: 1 1 auto;
  min-inline-size: 0;
}

.responsive-breadcrumb__current {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@container (min-width: 28rem) {
  .responsive-breadcrumb__optional-sm {
    display: inline-flex;
  }
}

@container (min-width: 38rem) {
  .responsive-breadcrumb__optional-md {
    display: inline-flex;
  }
}`,
        },
      ],
    },
    {
      id: 'rtl',
      title: 'RTL support',
      description:
        'Breadcrumb layout follows document direction, so separators, spacing, and wrapping work in right-to-left contexts too.',
      preview: {
        component: DocsBreadcrumbPreviewComponent,
        inputs: {
          config: { mode: 'rtl' },
        },
      },
      code: [
        {
          language: 'ts',
          code: breadcrumbImportsCode,
        },
        {
          language: 'html',
          code: `<div dir="rtl">
  <nav frBreadcrumb aria-label="Breadcrumb">
    <ol frBreadcrumbList>
      <li frBreadcrumbItem>
        <a frBreadcrumbLink href="/">الرئيسية</a>
      </li>
      <li frBreadcrumbSeparator></li>
      <li frBreadcrumbItem>
        <a frBreadcrumbLink href="/docs/components">المكونات</a>
      </li>
      <li frBreadcrumbSeparator></li>
      <li frBreadcrumbItem>
        <span frBreadcrumbPage>مسار التنقل</span>
      </li>
    </ol>
  </nav>
</div>`,
        },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens: `
  --frame-breadcrumb-color: var(--frame-muted-foreground);
  --frame-breadcrumb-gap: var(--frame-density-gap-md);
  --frame-breadcrumb-active-color: var(--frame-foreground);
  `,
};

