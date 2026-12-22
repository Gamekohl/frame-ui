import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FrButtonModule } from '@frame-ui-ng/components/button';
import { FrNavigationMenuModule } from '@frame-ui-ng/components/navigation-menu';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { tablerPalette, tablerRocket, tablerTerminal2 } from '@ng-icons/tabler-icons';

export type NavigationMenuPreviewMode = 'basic' | 'content' | 'inspector' | 'mega' | 'rtl';

export type NavigationMenuPreviewConfig = {
  mode?: NavigationMenuPreviewMode;
  className?: string;
};

@Component({
  selector: 'docs-navigation-menu-preview',
  imports: [FrButtonModule, FrNavigationMenuModule, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideIcons({ tablerPalette, tablerRocket, tablerTerminal2 })],
  template: `
    <div class="flex min-h-72 items-start justify-center">
      @switch (config().mode ?? 'mega') {
        @case ('basic') {
          <nav frNavigationMenu aria-label="Basic example">
            <button [frNavigationMenuTrigger]="learn">Learn</button>
            <a frNavigationMenuLink href="/docs/components" aria-current="page">Components</a>
            <a frNavigationMenuLink href="/docs/theming">Theming</a>

            <ng-template #learn>
              <section>
                <a frNavigationMenuLink href="/docs/overview">Introduction</a>
                <a frNavigationMenuLink href="/docs/installation">Installation</a>
                <a frNavigationMenuLink href="/docs/changelog">Changelog</a>
              </section>
            </ng-template>
          </nav>
        }

        @case ('content') {
          <nav frNavigationMenu aria-label="Example with own content">
            <button [frNavigationMenuTrigger]="start">Get started</button>

            <ng-template #start>
              <section>
                <h3>Guides</h3>
                @for (link of guides; track link.title) {
                  <a frNavigationMenuLink [href]="link.href">
                    <ng-icon [name]="link.icon" size="18" aria-hidden="true" />
                    {{ link.title }}
                    <small>{{ link.description }}</small>
                  </a>
                }
              </section>
              <div class="grid content-end gap-3 rounded-md bg-muted p-4">
                <strong>Ready to build?</strong>
                <p>Set up FrameUI in an existing app with one command.</p>
                <a frButton href="/docs/installation">Install FrameUI</a>
              </div>
            </ng-template>
          </nav>
        }

        @case ('rtl') {
          <nav frNavigationMenu dir="rtl" aria-label="القائمة الرئيسية">
            <button [frNavigationMenuTrigger]="startRtl">البدء</button>
            <a frNavigationMenuLink href="/docs/components">المكونات</a>

            <ng-template #startRtl>
              <section>
                <h3>الدليل</h3>
                <a frNavigationMenuLink href="/docs/overview">
                  نظرة عامة
                  <small>تعرف على المكتبة ومبادئها.</small>
                </a>
                <a frNavigationMenuLink href="/docs/installation">
                  التثبيت
                  <small>أضف المكونات إلى مشروع Angular.</small>
                </a>
              </section>
              <section>
                <h3>المكونات</h3>
                <a frNavigationMenuLink href="/docs/components/button">
                  زر
                  <small>إجراءات بأحجام وحالات متعددة.</small>
                </a>
                <a frNavigationMenuLink href="/docs/components/card">
                  بطاقة
                  <small>سطح محتوى قابل للتركيب.</small>
                </a>
              </section>
            </ng-template>
          </nav>
        }

        @case ('inspector') {
          <div
            class="grid w-full grid-cols-1 justify-items-center gap-2"
            data-token-target="navigation-menu"
          >
            <nav frNavigationMenu aria-label="Token example">
              <button
                class="frame-navigation-menu__trigger"
                type="button"
                data-state="open"
                data-token-target="navigation-menu-trigger"
              >
                Products
              </button>
              <a frNavigationMenuLink href="/docs/overview">Docs</a>
            </nav>
            <!-- The same markup the trigger renders, so the panel stays visible here. -->
            <div class="frame-navigation-menu__panel" data-token-target="navigation-menu-panel">
              @for (group of groups.slice(0, 2); track group.title) {
                <section>
                  <h3>{{ group.title }}</h3>
                  @for (link of group.links; track link.title) {
                    <a frNavigationMenuLink [href]="link.href">
                      {{ link.title }}
                      <small>{{ link.description }}</small>
                    </a>
                  }
                </section>
              }
            </div>
          </div>
        }

        @default {
          <nav frNavigationMenu aria-label="Example" [class]="config().className ?? ''">
            <button [frNavigationMenuTrigger]="products">Products</button>
            <button [frNavigationMenuTrigger]="resources">Resources</button>
            <a frNavigationMenuLink href="/docs/overview">Docs</a>

            <ng-template #products>
              @for (group of groups; track group.title) {
                <section>
                  <h3>{{ group.title }}</h3>
                  @for (link of group.links; track link.title) {
                    <a frNavigationMenuLink [href]="link.href">
                      {{ link.title }}
                      <small>{{ link.description }}</small>
                    </a>
                  }
                </section>
              }
            </ng-template>

            <ng-template #resources>
              <section>
                <h3>Guides</h3>
                @for (link of guides; track link.title) {
                  <a frNavigationMenuLink [href]="link.href">
                    <ng-icon [name]="link.icon" size="18" aria-hidden="true" />
                    {{ link.title }}
                    <small>{{ link.description }}</small>
                  </a>
                }
              </section>
            </ng-template>
          </nav>
        }
      }
    </div>
  `,
  styles: `
    .docs-navigation-menu-custom {
      --frame-navigation-menu-active-bg: color-mix(in srgb, var(--frame-primary) 14%, transparent);
      --frame-navigation-menu-active-color: var(--frame-primary);
      --frame-navigation-menu-panel-width: 60rem;
      --frame-navigation-menu-panel-bg: var(--frame-background);
    }
  `,
})
export class DocsNavigationMenuPreviewComponent {
  readonly config = input<NavigationMenuPreviewConfig>({});

  protected readonly guides = [
    {
      title: 'Installation',
      description: 'Add the library and its styles.',
      href: '/docs/installation',
      icon: 'tablerRocket',
    },
    {
      title: 'Theming',
      description: 'Match the tokens to your brand.',
      href: '/docs/theming',
      icon: 'tablerPalette',
    },
    {
      title: 'MCP server',
      description: 'Give AI tools the component API.',
      href: '/docs/mcp',
      icon: 'tablerTerminal2',
    },
  ];

  protected readonly groups = [
    {
      title: 'Actions',
      links: [
        {
          title: 'Button',
          description: 'Variants, sizes, and loading.',
          href: '/docs/components/button',
        },
        {
          title: 'Dropdown Menu',
          description: 'Actions behind one trigger.',
          href: '/docs/components/dropdown-menu',
        },
      ],
    },
    {
      title: 'Forms',
      links: [
        {
          title: 'Field',
          description: 'Labels, hints, and errors.',
          href: '/docs/components/field',
        },
        {
          title: 'Select',
          description: 'Pick one or many values.',
          href: '/docs/components/select',
        },
      ],
    },
    {
      title: 'Data',
      links: [
        {
          title: 'Table',
          description: 'Sorting, selection, and pages.',
          href: '/docs/components/table',
        },
        {
          title: 'Charts',
          description: 'Lines, bars, pies, and more.',
          href: '/charts/introduction',
        },
      ],
    },
  ];
}
