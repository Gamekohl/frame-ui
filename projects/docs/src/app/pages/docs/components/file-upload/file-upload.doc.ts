import { ComponentDoc } from '../../shared/models/component-doc.model';
import { DocsFileUploadPreviewComponent } from './previews/file-upload-preview';

const importsCode = `import { FrFileUploadModule } from '@frame-ui-ng/components/file-upload';`;

const usageTs = `import { signal } from '@angular/core';
${importsCode}

files = signal<readonly File[] | null>([]);`;

const usageHtml = `<frame-file-upload multiple accept="image/*,.pdf" [(value)]="files" />`;

const multipleTs = `import { signal } from '@angular/core';
import { FrFieldModule } from '@frame-ui-ng/components/field';
import { FrFileRejection, FrFileUploadModule } from '@frame-ui-ng/components/file-upload';

files = signal<readonly File[] | null>([]);
message = signal('');

explain(rejections: readonly FrFileRejection[]): void {
  const reasons = {
    type: 'is not an image or PDF',
    size: 'is larger than 2 MB',
    count: 'is one file too many',
  };

  this.message.set(rejections.map(({ file, reason }) => \`\${file.name} \${reasons[reason]}.\`).join(' '));
}`;

const multipleHtml = `<div frField class="upload">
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
</div>`;

const singleHtml = `<div class="upload">
  <frame-file-upload accept=".csv">Drop a CSV file here</frame-file-upload>
</div>`;

const disabledHtml = `<div class="upload">
  <frame-file-upload disabled />
</div>`;

const tokens = `--frame-file-upload-height: 8rem;
--frame-file-upload-bg: var(--frame-surface);
--frame-file-upload-border: var(--frame-border-strong);
--frame-file-upload-radius: var(--frame-radius-md);`;

export const FILE_UPLOAD_DOC: ComponentDoc = {
  slug: 'file-upload',
  breadcrumb: 'Components / File Upload',

  hero: {
    id: 'file-upload-hero',
    title: 'Preview',
    description:
      'The component only collects files. To send them, append them to a FormData object and post it with HttpClient.',
    preview: {
      component: DocsFileUploadPreviewComponent,
      inputs: { config: { mode: 'multiple' } },
    },
  },

  installation: {
    cli: {
      language: 'bash',
      code: 'npx @frame-ui-ng/cli info file-upload',
    },
    manual: {
      steps: [
        {
          title: 'Import the file upload module.',
          code: { language: 'ts', code: importsCode },
        },
      ],
    },
  },

  usage: [
    { language: 'ts', code: usageTs },
    { language: 'html', code: usageHtml },
  ],

  tokenInspector: {
    id: 'token-inspector',
    title: 'Token inspector',
    preview: {
      component: DocsFileUploadPreviewComponent,
      inputs: { config: { mode: 'multiple' } },
      inspectorTargets: [
        {
          id: 'zone',
          label: 'Drop zone',
          selector: '.frame-file-upload',
          tokens: [
            '--frame-file-upload-height',
            '--frame-file-upload-bg',
            '--frame-file-upload-border',
            '--frame-file-upload-radius',
          ],
        },
      ],
    },
  },

  examples: [
    {
      id: 'multiple',
      title: 'Several files with limits',
      description:
        'Files that do not fit are left out. The rejected event says which ones and why.',
      preview: {
        component: DocsFileUploadPreviewComponent,
        inputs: { config: { mode: 'multiple' } },
      },
      code: [
        { language: 'ts', code: multipleTs },
        { language: 'html', code: multipleHtml },
      ],
    },
    {
      id: 'single',
      title: 'Single file',
      description: 'Without multiple, a new file replaces the old one.',
      preview: {
        component: DocsFileUploadPreviewComponent,
        inputs: { config: { mode: 'single' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: singleHtml },
      ],
    },
    {
      id: 'disabled',
      title: 'Disabled',
      description: 'A disabled upload takes no files, neither by click nor by drop.',
      preview: {
        component: DocsFileUploadPreviewComponent,
        inputs: { config: { mode: 'disabled' } },
      },
      code: [
        { language: 'ts', code: importsCode },
        { language: 'html', code: disabledHtml },
      ],
    },
  ],

  tokensTitle: 'Design Tokens',
  tokens,
};
