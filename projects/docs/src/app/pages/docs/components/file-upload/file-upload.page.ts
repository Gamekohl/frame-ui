import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { DocsComponentPageComponent } from '../../shared/components/docs-component-page/docs-component-page';
import { ComponentsCatalogService } from '../../shared/services/components-catalog.service';
import { FILE_UPLOAD_DOC } from './file-upload.doc';

@Component({
  selector: 'docs-file-upload-page',
  imports: [DocsComponentPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<docs-component-page [doc]="doc" [component]="component()" />`,
})
export class FileUploadPageComponent {
  private readonly componentsCatalog = inject(ComponentsCatalogService);

  readonly doc = FILE_UPLOAD_DOC;
  readonly component = toSignal(this.componentsCatalog.entryBySlug(this.doc.slug), {
    initialValue: undefined,
  });
}
