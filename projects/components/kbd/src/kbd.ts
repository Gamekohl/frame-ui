import { Directive } from '@angular/core';

/** Key or key combination, for example in help texts and shortcuts lists. */
@Directive({
  selector: 'kbd[frKbd]',
  host: {
    class: 'frame-kbd',
  },
})
export class FrKbd {}
