import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrFileRejection, FrFileUploadModule } from '@frame-ui-ng/components/file-upload';

export type FileUploadPreviewMode = 'disabled' | 'multiple' | 'single';

export type FileUploadPreviewConfig = {
  mode: FileUploadPreviewMode;
};

@Component({
  selector: 'docs-file-upload-preview',
  host: {
    class: 'block w-full',
  },
  imports: [FrFieldModule, FrFileUploadModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('multiple') {
        <div frField class="upload">
          <label frFieldLabel>Attachments</label>
          <frame-file-upload
            multiple
            accept="image/*,.pdf"
            [maxSize]="2_000_000"
            [maxFiles]="3"
            [(value)]="files"
            (valueChange)="message.set('')"
            (rejected)="explain($event)"
          />
          <p frFieldDescription>Up to 3 images or PDFs with 2 MB each.</p>
          <p frFieldError>{{ message() }}</p>
        </div>
      }

      @case ('single') {
        <div class="upload">
          <frame-file-upload accept=".csv">Drop a CSV file here</frame-file-upload>
        </div>
      }

      @case ('disabled') {
        <div class="upload">
          <frame-file-upload disabled />
        </div>
      }
    }
  `,
  styles: `
    .upload {
      width: min(100%, 28rem);
      margin-inline: auto;
    }
  `,
})
export class DocsFileUploadPreviewComponent {
  readonly config = input.required<FileUploadPreviewConfig>();

  protected readonly files = signal<readonly File[] | null>([]);
  protected readonly message = signal('');

  protected explain(rejections: readonly FrFileRejection[]): void {
    const reasons = {
      type: 'is not an image or PDF',
      size: 'is larger than 2 MB',
      count: 'is one file too many',
    };

    this.message.set(
      rejections.map(({ file, reason }) => `${file.name} ${reasons[reason]}.`).join(' '),
    );
  }
}
