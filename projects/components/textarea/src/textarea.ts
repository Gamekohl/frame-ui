import { Directive } from '@angular/core';
import { FrInvalidState } from '@frame-ui-ng/components/forms';

/** Textarea control with FrameUI field styling. */
@Directive({
  selector: 'textarea[frTextarea]',
  hostDirectives: [FrInvalidState],
  host: {
    class: 'frame-textarea',
  },
})
export class FrTextarea {}

