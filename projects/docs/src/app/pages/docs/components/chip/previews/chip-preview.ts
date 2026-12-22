import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FrChipModule } from '@frame-ui-ng/components/chip';

export type ChipPreviewMode = 'basic' | 'disabled' | 'removable';

export type ChipPreviewConfig = {
  mode: ChipPreviewMode;
};

@Component({
  selector: 'docs-chip-preview',
  host: {
    class: 'block',
  },
  imports: [FrChipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (config().mode) {
      @case ('basic') {
        <div class="chips">
          <span frChip>Design</span>
          <span frChip>Engineering</span>
        </div>
      }

      @case ('removable') {
        <div class="chips">
          @for (filter of filters(); track filter) {
            <span frChip removable (removed)="remove(filter)">{{ filter }}</span>
          } @empty {
            <span>No filters</span>
          }
        </div>
      }

      @case ('disabled') {
        <span frChip removable disabled>Read only</span>
      }
    }
  `,
  styles: `
    .chips {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;
    }
  `,
})
export class DocsChipPreviewComponent {
  readonly config = input.required<ChipPreviewConfig>();

  protected readonly filters = signal(['Design', 'Engineering', 'Berlin']);

  protected remove(filter: string): void {
    this.filters.update((filters) => filters.filter((item) => item !== filter));
  }
}
