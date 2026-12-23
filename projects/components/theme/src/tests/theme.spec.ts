import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import {
  createFrameUIConfig,
  provideFrameUI,
  ThemeService,
} from '../theme';

describe('FrameUI', () => {
  afterEach(() => {
    const document = TestBed.inject(DOCUMENT);
    const root = document.documentElement;

    root.removeAttribute('data-theme');
    root.classList.remove('dark');

    for (const name of root.getAttributeNames()) {
      if (name.startsWith('data-')) {
        root.removeAttribute(name);
      }
    }

    TestBed.resetTestingModule();
  });

  it('creates a light/dark config', () => {
    const config = createFrameUIConfig({
      defaultTheme: 'dark',
    });

    expect(config.defaultTheme).toBe('dark');
    expect(config.density).toBeNull();
    expect(config.disableCornerHandles).toBe(false);
    expect(config.errorMarker).toBe(false);
  });

  it('creates a density config', () => {
    const config = createFrameUIConfig({
      density: 'compact',
    });

    expect(config.density).toBe('compact');
  });

  it('creates a shadow config', () => {
    const config = createFrameUIConfig({
      shadow: 'raised',
    });

    expect(config.shadow).toBe('raised');
  });

  function themeService(options?: Parameters<typeof provideFrameUI>[0]) {
    TestBed.configureTestingModule({ providers: [provideFrameUI(options)] });

    return TestBed.inject(ThemeService);
  }

  const root = document.documentElement;
  const page = () => [root.getAttribute('data-theme'), root.classList.contains('dark')];
  const mutations = () => new Promise((resolve) => setTimeout(resolve));

  it('leaves a light page alone and switches attribute and class', () => {
    const theme = themeService();

    expect(theme.theme()).toBe('light');
    expect(page()).toEqual([null, false]);

    expect(theme.toggleTheme()).toBe('dark');
    expect(theme.isDark()).toBe(true);
    expect(page()).toEqual(['dark', true]);

    theme.setTheme('light');
    expect(page()).toEqual(['light', false]);
  });

  it('prefers what the page already shows over the default', () => {
    root.setAttribute('data-theme', 'light');
    expect(themeService({ defaultTheme: 'dark' }).theme()).toBe('light');
    expect(page()).toEqual(['light', false]);
  });

  it('applies a dark default', () => {
    expect(themeService({ defaultTheme: 'dark' }).isDark()).toBe(true);
    expect(page()).toEqual(['dark', true]);
  });

  it.each([
    ['class', () => root.classList.toggle('dark'), () => root.classList.toggle('dark')],
    [
      'attribute',
      () => root.setAttribute('data-theme', 'dark'),
      () => root.setAttribute('data-theme', 'light'),
    ],
    [
      'removed attribute',
      () => root.setAttribute('data-theme', 'dark'),
      () => root.removeAttribute('data-theme'),
    ],
  ])('follows an app that switches by %s', async (_name, toDark, toLight) => {
    const theme = themeService();

    toDark();
    await mutations();
    expect(theme.theme()).toBe('dark');
    expect(page()).toEqual(['dark', true]);

    root.classList.add('unrelated');
    await mutations();
    expect(theme.theme()).toBe('dark');

    toLight();
    await mutations();
    expect(theme.theme()).toBe('light');
    expect(page()).toEqual(['light', false]);
    root.classList.remove('unrelated');
  });

  it('keeps theme names of other libraries', async () => {
    root.setAttribute('data-theme', 'midnight');
    const theme = themeService();

    theme.setTheme('dark');
    await mutations();
    expect(theme.isDark()).toBe(true);
    expect(page()).toEqual(['midnight', true]);
  });

  it('can disable component corner handles globally', () => {
    TestBed.configureTestingModule({
      providers: [
        provideFrameUI({
          disableCornerHandles: true,
        }),
      ],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.getAttribute('data-frame-corner-handles')).toBe(
      'false',
    );
  });

  it('does not write the corner handles attribute by default', () => {
    TestBed.configureTestingModule({
      providers: [provideFrameUI()],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.hasAttribute('data-frame-corner-handles')).toBe(
      false,
    );
  });

  it.each([
    [undefined, false],
    [true, true],
  ])('marks errors only on request (%s)', (errorMarker, marked) => {
    themeService({ errorMarker });

    expect(root.hasAttribute('data-frame-error-marker')).toBe(marked);
  });

  it('can apply density globally', () => {
    TestBed.configureTestingModule({
      providers: [
        provideFrameUI({
          density: 'comfortable',
        }),
      ],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.getAttribute('data-density')).toBe(
      'comfortable',
    );
  });

  it('does not write the density attribute by default', () => {
    TestBed.configureTestingModule({
      providers: [provideFrameUI()],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.hasAttribute('data-density')).toBe(false);
  });

  it('can apply shadow globally', () => {
    TestBed.configureTestingModule({
      providers: [
        provideFrameUI({
          shadow: 'flat',
        }),
      ],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.getAttribute('data-shadow')).toBe('flat');
  });

  it('does not write the shadow attribute by default', () => {
    TestBed.configureTestingModule({
      providers: [provideFrameUI()],
    });

    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(ThemeService);

    expect(document.documentElement.hasAttribute('data-shadow')).toBe(false);
  });
});
