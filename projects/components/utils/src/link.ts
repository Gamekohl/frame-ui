import { DestroyRef, ElementRef, Renderer2, inject } from '@angular/core';

/**
 * Stops unavailable links from navigating. Links have no native `disabled`, and RouterLink ignores
 * `preventDefault()`, so the click must be caught before any other listener. Call in a constructor.
 */
export function blockUnavailableLink(isUnavailable: () => boolean): void {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  if (element.tagName !== 'A') {
    return;
  }

  const stopListening = inject(Renderer2).listen(
    element,
    'click',
    (event: Event) => {
      if (isUnavailable()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  inject(DestroyRef).onDestroy(stopListening);
}
