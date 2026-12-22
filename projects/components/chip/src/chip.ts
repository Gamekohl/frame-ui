import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  inject,
  input,
  output,
} from '@angular/core';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

let nextChipId = 0;

/** Compact entry such as an active filter or a tag, with an optional remove button. */
@Component({
  selector: '[frChip], frame-chip',
  exportAs: 'frChip',
  host: {
    class: 'frame-chip',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="frame-chip__label" [id]="id"><ng-content /></span>
    @if (removable()) {
      <button
        class="frame-chip__remove"
        type="button"
        [id]="id + '-remove'"
        [attr.aria-label]="removeLabel"
        [attr.aria-labelledby]="id + '-remove ' + id"
        [disabled]="disabled()"
        (click)="removed.emit()"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M18 6 6 18"></path>
          <path d="m6 6 12 12"></path>
        </svg>
      </button>
    }
  `,
})
export class FrChip {
  protected readonly id = `frame-chip-${nextChipId++}`;
  protected readonly removeLabel = inject(FRAME_UI_CONFIG).labels.remove;

  readonly removable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The chip stays until you take it out of your list. */
  readonly removed = output<void>();
}
