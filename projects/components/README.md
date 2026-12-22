# FrameUI Components

Accessible Angular UI primitives for FrameUI.

## Install

```bash
npm install @frame-ui-ng/components
```

## Styles

Import the bundled FrameUI styles once in your global stylesheet:

```css
@import '@frame-ui-ng/components/styles.css';
```

This includes the design tokens and all component styles. To load only what your app uses, run
`npx @frame-ui-ng/cli styles`, or import single files such as
`@frame-ui-ng/components/styles/button.css` after `styles/theme.css`.

## Usage

```ts
import { FrButton } from '@frame-ui-ng/components/button';
```

```html
<button frButton>Save changes</button>
```

## Theme

```ts
import { provideFrameUI } from '@frame-ui-ng/components/theme';

export const appConfig = { providers: [provideFrameUI({ density: 'compact' })] };
```

Documentation: https://frame-ui.com
