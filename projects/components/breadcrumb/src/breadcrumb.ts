import { Component, Directive, inject, input, ChangeDetectionStrategy } from '@angular/core';

import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

/** Breadcrumb navigation landmark. */
@Directive({
  selector: 'nav[frBreadcrumb], [frBreadcrumb]',
  host: {
    class: 'frame-breadcrumb',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class FrBreadcrumb {
  readonly ariaLabel = input('breadcrumb', { alias: 'aria-label' });
}

/** List slot for breadcrumb. */
@Directive({
  selector: 'ol[frBreadcrumbList], ul[frBreadcrumbList], [frBreadcrumbList]',
  host: {
    class: 'frame-breadcrumb__list',
  },
})
export class FrBreadcrumbList {}

/** Item slot for breadcrumb. */
@Directive({
  selector: 'li[frBreadcrumbItem], [frBreadcrumbItem]',
  host: {
    class: 'frame-breadcrumb__item',
  },
})
export class FrBreadcrumbItem {}

/** Navigable link inside a breadcrumb item. */
@Directive({
  selector: 'a[frBreadcrumbLink], [frBreadcrumbLink]',
  host: {
    class: 'frame-breadcrumb__link',
  },
})
export class FrBreadcrumbLink {}

/** Page slot for breadcrumb. */
@Directive({
  selector: '[frBreadcrumbPage]',
  host: {
    class: 'frame-breadcrumb__page',
    'aria-current': 'page',
  },
})
export class FrBreadcrumbPage {}

/** Separator slot for breadcrumb. */
@Directive({
  selector: '[frBreadcrumbSeparator]',
  host: {
    class: 'frame-breadcrumb__separator',
    'aria-hidden': 'true',
    role: 'presentation',
  },
})
export class FrBreadcrumbSeparator {}

/** Ellipsis slot for breadcrumb. */
@Component({
  selector: '[frBreadcrumbEllipsis], frame-breadcrumb-ellipsis',
  host: {
    class: 'frame-breadcrumb__ellipsis',
    role: 'presentation',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.75"></circle>
      <circle cx="12" cy="12" r="1.75"></circle>
      <circle cx="19" cy="12" r="1.75"></circle>
    </svg>
    <span class="frame-breadcrumb__sr-only">{{ label() }}</span>
  `,
})
export class FrBreadcrumbEllipsis {
  readonly label = input(inject(FRAME_UI_CONFIG).labels.morePages);
}
