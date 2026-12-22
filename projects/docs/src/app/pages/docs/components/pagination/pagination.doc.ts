import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsPaginationPreviewComponent } from './previews/pagination-preview';

const importsCode = `import { FrPaginationModule } from '@frame-ui-ng/components/pagination';`;

const basicHtml = `<p>Showing page {{ currentPage() }} of {{ totalPages }}</p>

<nav
  frPagination
  #pagination="frPagination"
  aria-label="Pagination"
  [(page)]="currentPage"
  [totalPages]="totalPages"
>
  <ul frPaginationContent>
    <li frPaginationItem>
      <button frPaginationPrevious type="button"></button>
    </li>

    @for (page of pagination.pages(); track $index) {
      <li frPaginationItem>
        @if (page === 'ellipsis') {
          <span frPaginationEllipsis></span>
        } @else {
          <button frPaginationLink type="button" [page]="page">
            {{ page }}
          </button>
        }
      </li>
    }

    <li frPaginationItem>
      <button frPaginationNext type="button"></button>
    </li>
  </ul>
</nav>`;

const basicTs = `import { signal } from '@angular/core';
${importsCode}

readonly totalPages = 12;
readonly currentPage = signal(6);`;

const simpleHtml = `<nav frPagination aria-label="Simple pagination">
  <ul frPaginationContent>
    <li frPaginationItem><a frPaginationLink href="#">1</a></li>
    <li frPaginationItem><a frPaginationLink href="#">2</a></li>
    <li frPaginationItem><a frPaginationLink active href="#">3</a></li>
    <li frPaginationItem><a frPaginationLink href="#">4</a></li>
    <li frPaginationItem><a frPaginationLink href="#">5</a></li>
  </ul>
</nav>`;

const iconsOnlyHtml = `<nav frPagination aria-label="Table pagination">
  <ul frPaginationContent>
    <li frPaginationItem>
      <button frPaginationPrevious iconOnly type="button">
        <ng-icon frPaginationIcon name="tablerChevronLeft" size="16" />
      </button>
    </li>
    <li frPaginationItem>
      <button frPaginationNext iconOnly type="button">
        <ng-icon frPaginationIcon name="tablerChevronRight" size="16" />
      </button>
    </li>
  </ul>
</nav>`;

const iconsOnlyTs = `${importsCode}
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerChevronLeft, tablerChevronRight } from '@ng-icons/tabler-icons';

@Component({
  imports: [NgIcon, FrPaginationModule],
  viewProviders: [provideIcons({ tablerChevronLeft, tablerChevronRight })],
  template: \`...\`,
})
export class PaginationDemo {}`;


const dropdownHtml = `<div class="pagination-toolbar">
  <div frDropdownMenu>
    <button frButton appearance="outline" size="sm" [frDropdownMenuTrigger]="rowsMenu" type="button">
      20 / page
    </button>

    <ng-template #rowsMenu="frDropdownMenuContent" frDropdownMenuContent>
      <div frDropdownMenuPanel>
        <button frDropdownMenuItem type="button">10 rows</button>
        <button frDropdownMenuItem type="button">20 rows</button>
        <button frDropdownMenuItem type="button">50 rows</button>
      </div>
    </ng-template>
  </div>

  <nav frPagination aria-label="Pagination with rows per page">
    <ul frPaginationContent>
      <li frPaginationItem><button frPaginationPrevious type="button"></button></li>
      <li frPaginationItem><button frPaginationLink type="button">1</button></li>
      <li frPaginationItem><button frPaginationLink active type="button">2</button></li>
      <li frPaginationItem><button frPaginationNext type="button"></button></li>
    </ul>
  </nav>
</div>`;

const disabledHtml = `<nav frPagination aria-label="Disabled pagination">
  <ul frPaginationContent>
    <li frPaginationItem>
      <button frPaginationPrevious disabled type="button"></button>
    </li>
    <li frPaginationItem>
      <button frPaginationLink active type="button">1</button>
    </li>
    <li frPaginationItem>
      <button frPaginationLink type="button">2</button>
    </li>
    <li frPaginationItem>
      <button frPaginationNext type="button"></button>
    </li>
  </ul>
</nav>`;

const customStylingCss = `.product-pagination {
  --frame-pagination-radius: var(--frame-radius-full);
  --frame-pagination-active-bg: var(--frame-primary);
  --frame-pagination-active-border: var(--frame-primary);
  --frame-pagination-active-color: var(--frame-primary-foreground);
}`;

const rtlHtml = `<div dir="rtl">
  <nav frPagination aria-label="ترقيم الصفحات">
    <ul frPaginationContent>
      <li frPaginationItem>
        <a frPaginationPrevious href="#" text="السابق" aria-label="الانتقال إلى الصفحة السابقة"></a>
      </li>
      <li frPaginationItem><a frPaginationLink href="#">١</a></li>
      <li frPaginationItem><a frPaginationLink active href="#">٢</a></li>
      <li frPaginationItem><span frPaginationEllipsis label="صفحات إضافية"></span></li>
      <li frPaginationItem>
        <a frPaginationNext href="#" text="التالي" aria-label="الانتقال إلى الصفحة التالية"></a>
      </li>
    </ul>
  </nav>
</div>`;

export const PAGINATION_DOC: ComponentDoc = {
  slug: 'pagination',
  breadcrumb: 'Components / Pagination',

  hero: {
    id: 'pagination-hero',
    title: 'Preview',
    description: 'Pagination with page navigation, next and previous links.',
    preview: {
      component: DocsPaginationPreviewComponent,
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info pagination',
    },
    manual: {
      steps: [
        {
          title: 'Import the pagination primitives your template needs.',
          code: {
            language: 'ts',
            code: importsCode,
          },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: basicTs },
    { language: 'html', code: basicHtml },
  ],

  composition: `Pagination
└── PaginationContent
    ├── PaginationItem
    │   └── PaginationPrevious
    ├── PaginationItem
    │   └── PaginationLink
    ├── PaginationItem
    │   └── PaginationEllipsis
    └── PaginationItem
        └── PaginationNext`,

  tokenInspector: {
    id: 'pagination-tokens',
    title: 'Token Inspector',
    description: 'Hover a region to see the variables that style it. Click it to pin the list.',
    preview: {
      component: DocsPaginationPreviewComponent,
      inputs: {
        config: { mode: 'inspector' },
      },
      inspectorTargets: [
        {
          id: 'pagination-root',
          label: 'Root',
          selector: '[data-token-target="pagination-root"]',
          tokens: [
            '--frame-pagination-color',
          ],
        },
        {
          id: 'pagination-content',
          label: 'Content',
          selector: '[data-token-target="pagination-content"]',
          tokens: [
            '--frame-pagination-gap',
          ],
        },
        {
          id: 'pagination-link',
          label: 'Link',
          selector: '[data-token-target="pagination-link"]',
          tokens: [
            '--frame-pagination-size',
            '--frame-pagination-radius',
            '--frame-pagination-color',
          ],
        },
        {
          id: 'pagination-active-link',
          label: 'Active link',
          selector: '[data-token-target="pagination-active-link"]',
          tokens: [
            '--frame-pagination-active-bg',
            '--frame-pagination-active-color',
            '--frame-pagination-active-border',
          ],
        },
        {
          id: 'pagination-previous',
          label: 'Previous',
          selector: '[data-token-target="pagination-previous"]',
          tokens: [
            '--frame-pagination-size',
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
        component: DocsPaginationPreviewComponent,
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
          code: `<nav frPagination class="product-pagination">
  ...
</nav>`,
        },
        {
          language: 'css',
          code: customStylingCss,
        },
      ],
    },
  },

  examples: [
    {
      id: 'pagination-basic',
      title: 'Basic',
      description:
        'Keep page state in your component and render a small window around the current page with ellipsis gaps.',
      preview: {
        component: DocsPaginationPreviewComponent,
      },
      code: [
        { language: 'ts', code: basicTs },
        { language: 'html', code: basicHtml },
      ],
    },
    {
      id: 'pagination-simple',
      title: 'Simple',
      description: 'A simple pagination with only page numbers.',
      preview: {
        component: DocsPaginationPreviewComponent,
        inputs: { config: { mode: 'simple' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: simpleHtml },
      ],
    },
    {
      id: 'pagination-icons-only',
      title: 'Icons Only',
      description: 'Project custom icons into previous and next controls for compact table pagination.',
      preview: {
        component: DocsPaginationPreviewComponent,
        inputs: { config: { mode: 'icons-only' } },
      },
      code: [
        { language: 'ts', code: iconsOnlyTs },
        { language: 'html', code: iconsOnlyHtml },
      ],
    },
    {
      id: 'pagination-dropdown',
      title: 'Rows per page',
      description: 'Pair pagination with the dropdown menu primitive for rows-per-page controls.',
      preview: {
        component: DocsPaginationPreviewComponent,
        inputs: { config: { mode: 'dropdown' } },
      },
      code: [
        {
          language: 'ts',
          code: `${importsCode}
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrDropdownMenuModule } from '@frame-ui-ng/components/dropdown-menu';`,
        },
        { language: 'html', code: dropdownHtml },
      ],
    },
    {
      id: 'pagination-disabled',
      title: 'Disabled',
      description: 'Disable unavailable page controls with the disabled input.',
      preview: {
        component: DocsPaginationPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
    {
      id: 'pagination-rtl',
      title: 'RTL support',
      description: 'Override previous and next text for localized RTL pagination.',
      preview: {
        component: DocsPaginationPreviewComponent,
        inputs: { config: { mode: 'rtl' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: rtlHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokensDescription:
    'Pagination defines tokens for layout spacing, link sizing, active and hover states, disabled opacity, focus ring, and ellipsis color.',
  tokens: `
  --frame-pagination-gap: var(--frame-density-gap-sm);
  --frame-pagination-size: var(--frame-density-control-height-md);
  --frame-pagination-radius: var(--frame-radius-md);
  --frame-pagination-active-bg: var(--frame-surface);
  --frame-pagination-active-color: var(--frame-foreground);
  --frame-pagination-active-border: var(--frame-border);
  `,
};

