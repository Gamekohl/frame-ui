/** The part of the site a URL belongs to. It decides the marked entry in the header. */
export function pageArea(url: string): string {
  const path = url.split(/[?#]/)[0];

  return path.startsWith('/docs/components') ? 'components' : path.split('/')[1];
}

/** Front pages start with a brand-colored area, all others are white. */
export function isFrontPage(url: string): boolean {
  return /^\/(docs\/components|(charts|blocks|templates)(\/.*)?)?$/.test(url.split(/[?#]/)[0]);
}
