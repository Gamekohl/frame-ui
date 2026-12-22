import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FrKbdModule } from '@frame-ui-ng/components/kbd';

export type KbdPreviewMode = 'basic' | 'combination';

export type KbdPreviewConfig = {
  mode: KbdPreviewMode;
};

@Component({
  selector: 'docs-kbd-preview',
  host: {
    class: 'block',
  },
  imports: [FrKbdModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('basic') {
        <p>Press <kbd frKbd>Esc</kbd> to close the dialog.</p>
      }

      @case ('combination') {
        <span class="keys">
          <kbd frKbd>Ctrl</kbd>
          <kbd frKbd>Shift</kbd>
          <kbd frKbd>P</kbd>
        </span>
      }
    }
  `,
  styles: `
    .keys {
      display: inline-flex;
      gap: 0.25rem;
    }
  `,
})
export class DocsKbdPreviewComponent {
  readonly config = input.required<KbdPreviewConfig>();
}
