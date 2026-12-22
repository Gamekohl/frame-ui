/**
 * Overlays are rendered at the end of the body, so tokens scoped to the trigger do not reach them.
 *
 * Copies only what differs from the page root: defaults stay live (theme switches keep working) and
 * tokens set on the panel itself still win, because the pane is just its ancestor.
 */
export function mirrorCustomProperties(
  source: Element,
  pane: HTMLElement,
  prefixes: readonly string[],
  names: readonly string[] = [],
): void {
  if (typeof getComputedStyle === 'undefined') {
    return;
  }

  const styles = getComputedStyle(source);
  const rootStyles = getComputedStyle(source.ownerDocument.documentElement);
  const tokens = Array.from(styles).filter((name) =>
    prefixes.some((prefix) => name.startsWith(prefix)),
  );

  for (const token of new Set([...names, ...tokens])) {
    const value = styles.getPropertyValue(token);

    if (!value.trim() || value === rootStyles.getPropertyValue(token)) {
      pane.style.removeProperty(token);
    } else {
      pane.style.setProperty(token, value);
    }
  }
}
