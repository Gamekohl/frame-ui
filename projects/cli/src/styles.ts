import type { Theme } from './args.js';

export const COMPONENT_STYLES = '@frame-ui-ng/components/styles.css';
export const CHART_STYLES = '@frame-ui-ng/charts/styles.css';

const MARKER = '/* FrameUI theme */';
const TOKENS = [
  'background',
  'foreground',
  'muted',
  'muted-foreground',
  'border',
  'surface',
  'surface-foreground',
  'primary',
  'primary-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'input',
  'ring',
];

export function usesTailwind(css: string): boolean {
  return /@import\s+['"]tailwindcss['"]/.test(css);
}

export function importsStyles(css: string, styles: string): boolean {
  return css.includes(`'${styles}'`) || css.includes(`"${styles}"`);
}

/** Tailwind apps mostly switch with a `.dark` class; FrameUI alone uses `data-theme`. */
export function detectTheme(css: string): Theme {
  const variant = css.match(/@custom-variant\s+dark[^;]*/)?.[0];

  return variant ? (variant.includes('data-theme') ? 'data-theme' : 'class') : usesTailwind(css) ? 'class' : 'data-theme';
}

export function addStyleImports(css: string, styles: string[]): string {
  const missing = styles.filter((file) => !importsStyles(css, file));

  if (missing.length === 0) {
    return css;
  }

  const quote = css.match(/@import\s+(['"])/)?.[1] ?? "'";
  // Unlayered styles beat every Tailwind utility, so `class="w-full"` on a component would do nothing.
  const layer = usesTailwind(css) ? ' layer(components)' : '';
  const lines = missing.map((file) => `@import ${quote}${file}${quote}${layer};`).join('\n');
  const imports = [...css.matchAll(/^@import[^;]+;/gm)];
  const last = imports.at(-1);

  if (!last) {
    return css.trim() ? `${lines}\n\n${css}` : `${lines}\n`;
  }

  const end = last.index + last[0].length;
  return `${css.slice(0, end)}\n${lines}${css.slice(end)}`;
}

/** First setup: page colors, and Tailwind colors connected in the direction the app already defines. */
export function addTheme(css: string, theme: Theme): string {
  if (css.includes(MARKER)) {
    return css;
  }

  const blocks = [MARKER, ...(usesTailwind(css) ? tailwindBlocks(css, theme) : [])];

  // Without it the page behind the components stays white in dark mode.
  if (!/(^|[\s,}])body\b[^{]*\{[^}]*background/.test(css)) {
    blocks.push('body {\n  background: var(--frame-background);\n  color: var(--frame-foreground);\n}');
  }

  return blocks.length > 1 ? `${css.trimEnd()}\n\n${blocks.join('\n\n')}\n` : css;
}

function tailwindBlocks(css: string, theme: Theme): string[] {
  const isDefined = (name: string) => new RegExp(`${name}\\s*:`).test(css);
  const fromApp = TOKENS.filter(
    (token) => isDefined(`--color-${token}`) && !isDefined(`--frame-${token}`),
  );
  const fromFrame = TOKENS.filter((token) => !isDefined(`--color-${token}`));
  const blocks: string[] = [];

  if (!/@custom-variant\s+dark/.test(css)) {
    blocks.push(
      theme === 'class'
        ? '@custom-variant dark (&:where(.dark, .dark *));'
        : '@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));',
    );
  }

  if (fromFrame.length > 0) {
    blocks.push(
      `@theme inline {\n${fromFrame.map((token) => `  --color-${token}: var(--frame-${token});`).join('\n')}\n}`,
    );
  }

  if (fromApp.length > 0) {
    blocks.push(
      `:root {\n${fromApp.map((token) => `  --frame-${token}: var(--color-${token});`).join('\n')}\n}`,
    );
  }

  return blocks;
}
