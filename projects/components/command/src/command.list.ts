import { Directive, inject, input } from '@angular/core';
import { FRAME_UI_CONFIG } from '@frame-ui-ng/components/theme';

import { FR_COMMAND } from './command.tokens';

/** List slot for command. */
@Directive({
  selector: '[frCommandList]',
  standalone: true,
  host: {
    class: 'frame-command__list',
    role: 'listbox',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class FrCommandList {
  readonly ariaLabel = input(inject(FRAME_UI_CONFIG).labels.suggestions, { alias: 'aria-label' });
}

/** Empty-state slot for command results. */
@Directive({
  selector: '[frCommandEmpty]',
  standalone: true,
  host: {
    class: 'frame-command__empty',
    '[attr.hidden]': 'command.visibleCount() > 0 ? "" : null',
  },
})
export class FrCommandEmpty {
  protected readonly command = inject(FR_COMMAND);
}

