import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FrButton, FrCornerHandles } from '@frame-ui-ng/components';

import { DocsCodeBlockComponent } from '../shared/components/docs-code-block/docs-code-block';
import { DocsTocComponent } from '../shared/components/docs-toc/docs-toc';
import { DocsTocItem } from '../shared/components/docs-toc/docs-toc.types';

@Component({
  selector: 'app-installation',
  imports: [DocsCodeBlockComponent, DocsTocComponent, RouterLink, FrButton, FrCornerHandles],
  templateUrl: './installation.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './installation.scss',
})
export class Installation {
  protected readonly toc: DocsTocItem[] = [
    { id: 'cli', title: 'Set up with the CLI' },
    { id: 'packages', title: 'Install packages' },
    { id: 'styles', title: 'Add styles' },
    { id: 'local-styles', title: 'Load only the styles you use' },
    { id: 'imports', title: 'Import primitives' },
    { id: 'generate', title: 'Blocks and generators' },
    { id: 'what-next', title: 'What next' },
  ];

  protected readonly cliCode = `npx @frame-ui-ng/cli init`;

  protected readonly generateCode = `# ready-made screens
npx @frame-ui-ng/cli add login signup

# typed components from a list of fields
npx @frame-ui-ng/cli generate form customer --fields "name,email:email,plan:select:free/pro"
npx @frame-ui-ng/cli generate table customer --fields "name,email:email,plan:select:free/pro"

# find missing imports and setup mistakes
npx @frame-ui-ng/cli doctor --fix`;

  protected readonly tailwindCode = `/* styles.css */
@import 'tailwindcss';
@import '@frame-ui-ng/components/styles.css' layer(components);`;

  protected readonly installCode = `npm install @frame-ui-ng/components @angular/cdk @angular/forms`;

  protected readonly stylesCode = `/* styles.css */
@import '@frame-ui-ng/components/styles.css';`;

  protected readonly localStylesCode = `npx @frame-ui-ng/cli styles`;

  protected readonly prebuildCode = `"scripts": {
  "prebuild": "npx @frame-ui-ng/cli styles"
}`;

  protected readonly singleStylesCode = `/* tokens first, corner handles last */
@import '@frame-ui-ng/components/styles/theme.css';
@import '@frame-ui-ng/components/styles/button.css';
@import '@frame-ui-ng/components/styles/spinner.css';
@import '@frame-ui-ng/components/styles/corner-handles.css';`;

  readonly codeImportSnippet = `import { FrSidebarModule } from '@frame-ui-ng/components/sidebar';`;

  readonly codePrimitiveImportSnippet = `import { FrSidebar, FrSidebarContent, FrSidebarHeader } from '@frame-ui-ng/components/sidebar';`;
}
