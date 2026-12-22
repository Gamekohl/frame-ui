/** Scrolls a list or tab row that is longer than the screen to its marked entry. */
export function revealActive(entry: HTMLElement | null): void {
  const scroller = entry?.closest('.docs-side, .docs-tabs');

  // The server has no layout.
  if (!entry || !scroller?.scrollBy) return;

  const a = entry.getBoundingClientRect();
  const b = scroller.getBoundingClientRect();

  if (a.top < b.top || a.bottom > b.bottom || a.left < b.left || a.right > b.right) {
    scroller.scrollBy({
      top: a.top + a.height / 2 - b.top - b.height / 2,
      left: a.left + a.width / 2 - b.left - b.width / 2,
      behavior: 'smooth',
    });
  }
}
