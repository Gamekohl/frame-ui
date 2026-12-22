import { isFrontPage, pageArea } from './page-area';

describe('page area', () => {
  it('colors front pages only', () => {
    for (const url of [
      '/',
      '/?ref=x',
      '/docs/components',
      '/docs/components#top',
      '/charts/bar',
      '/templates/store/orders',
    ]) {
      expect(isFrontPage(url), url).toBe(true);
    }
    for (const url of ['/docs/overview', '/docs/components/button', '/404', '/chartsy']) {
      expect(isFrontPage(url), url).toBe(false);
    }
  });

  it('separates components from the other docs', () => {
    expect(pageArea('/docs/components/button#usage')).toBe('components');
    expect(pageArea('/docs/theming')).toBe('docs');
    expect(pageArea('/blocks/dashboard#analytics')).toBe('blocks');
    expect(pageArea('/')).toBe('');
  });
});
