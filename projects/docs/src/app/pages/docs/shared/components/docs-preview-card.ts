import { NgComponentOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { DocsExample } from '../models/component-doc.model';
import { DocsCodeBlockComponent } from './docs-code-block/docs-code-block';

@Component({
  selector: 'docs-preview-card',
  imports: [NgComponentOutlet, DocsCodeBlockComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="border border-(--frame-border-strong)">
      @if (example().preview; as preview) {
        <div class="docs-stage px-6 py-8" [class.docs-stage--shared]="shared()">
          <div [class]="preview.containerClass ?? 'flex min-h-75 items-center justify-center'">
            <ng-container
              [ngComponentOutlet]="preview.component"
              [ngComponentOutletInputs]="preview.inputs ?? {}"
            />
          </div>
        </div>
      }

      @if (example().code?.length) {
        <div class="border-t border-(--frame-border-strong) px-6 py-2">
          <button
            class="docs-link"
            type="button"
            [attr.aria-expanded]="codeOpen()"
            (click)="toggleCode()"
          >
            {{ codeOpen() ? 'Hide code' : 'Show code' }}
          </button>
        </div>

        @if (codeOpen()) {
          <div animate.enter="docs-unfold" animate.leave="docs-fold">
            <div>
              @for (codeBlock of example().code!; track codeBlock.code) {
                <docs-code-block [code]="codeBlock.code" [language]="codeBlock.language" />
              }
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class DocsPreviewCardComponent implements OnInit {
  readonly example = input.required<DocsExample>();
  /** The preview the component index shows too. It moves over when the page opens. */
  readonly shared = input(false, { transform: booleanAttribute });
  readonly initialCodeOpen = input(false);

  readonly codeOpen = signal(false);

  ngOnInit(): void {
    this.codeOpen.set(this.initialCodeOpen());
  }

  toggleCode(): void {
    this.codeOpen.update((value) => !value);
  }
}
