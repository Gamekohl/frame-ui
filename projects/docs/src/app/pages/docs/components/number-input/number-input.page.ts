import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { DocsComponentPageComponent } from '../../shared/components/docs-component-page/docs-component-page';
import { ComponentsCatalogService } from '../../shared/services/components-catalog.service';
import { NUMBER_INPUT_DOC } from './number-input.doc';

@Component({
  selector: 'docs-number-input-page',
  imports: [DocsComponentPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<docs-component-page [doc]="doc" [component]="component()" />`,
})
export class NumberInputPageComponent {
  private readonly componentsCatalog = inject(ComponentsCatalogService);

  readonly doc = NUMBER_INPUT_DOC;
  readonly component = toSignal(this.componentsCatalog.entryBySlug(this.doc.slug), {
    initialValue: undefined,
  });
}
