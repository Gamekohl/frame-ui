import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FrBadge } from '@frame-ui-ng/components';
import { ComponentCatalogEntry } from '../../models/component-catalog-entry.model';
import { ComponentDoc } from '../../models/component-doc.model';
import { createComponentDocToc } from '../../utils/create-component-doc-toc';
import { DocsCodeBlockComponent } from '../docs-code-block/docs-code-block';
import { DocsPreviewCardComponent } from '../docs-preview-card';
import { DocsTocComponent } from '../docs-toc/docs-toc';
import { DocsTokenInspectorComponent } from '../docs-token-inspector/docs-token-inspector';

@Component({
  selector: 'docs-component-page',
  imports: [
    DocsPreviewCardComponent,
    DocsCodeBlockComponent,
    DocsTocComponent,
    DocsTokenInspectorComponent,
    FrBadge,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './docs-component-page.html',
})
export class DocsComponentPageComponent {
  readonly doc = input.required<ComponentDoc>();
  readonly component = input<ComponentCatalogEntry | null | undefined>(undefined);

  readonly toc = computed(() => createComponentDocToc(this.doc()));
}
