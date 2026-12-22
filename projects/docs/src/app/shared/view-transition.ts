import { inject } from '@angular/core';
import { Router, type ViewTransitionsFeatureOptions } from '@angular/router';

import { isFrontPage, pageArea } from './page-area';

/** Runs a change on the page as a view transition. `type` picks its look in styles.css. */
export function runViewTransition(
  document: Document,
  type: 'theme' | 'filter',
  update: () => void,
): void {
  if (!document.startViewTransition) {
    update();
    return;
  }

  const transition = document.startViewTransition(update);

  transition.types?.add(type);
  // A newer transition cancels this one. The change itself is applied either way.
  transition.ready.catch(() => undefined);
}

export const onViewTransitionCreated: ViewTransitionsFeatureOptions['onViewTransitionCreated'] = ({
  transition,
}) => {
  const router = inject(Router);
  const from = router.url;
  const to = router.currentNavigation()?.finalUrl?.toString() ?? from;

  // Links to a section of the same page only scroll.
  if (from.split('#')[0] === to.split('#')[0]) {
    transition.skipTransition();
    return;
  }

  const types = (transition as unknown as Partial<Pick<ViewTransition, 'types'>>).types;

  if (isFrontPage(from) && !isFrontPage(to)) {
    types?.add('leave-front');
  }

  // Every page in these two areas has the same heading.
  if (['charts', 'blocks'].includes(pageArea(from)) && pageArea(from) === pageArea(to)) {
    types?.add('same-front');
  }

  const index = '/docs/components';
  if (
    (from === index && to.startsWith(index + '/')) ||
    (to === index && from.startsWith(index + '/'))
  ) {
    types?.add('stage');
  }
};
