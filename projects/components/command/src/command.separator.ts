import { Directive } from '@angular/core';

/** Separator slot for command. */
@Directive({
  selector: '[frCommandSeparator]',
  standalone: true,
  host: {
    class: 'frame-command__separator',
    // A listbox may only hold options and groups, so the line is not announced.
    role: 'none',
  },
})
export class FrCommandSeparator {}
