import { Directive, ElementRef, TemplateRef, inject } from '@angular/core';

/** Content slot for combobox. */
@Directive({
  selector: 'ng-template[frComboboxContent]',
  exportAs: 'frComboboxContent',
})
export class FrComboboxContent {
  readonly templateRef = inject(TemplateRef<unknown>);
}

/** Panel slot for combobox. */
@Directive({
  selector: '[frComboboxPanel], frame-combobox-panel',
  host: {
    class: 'frame-combobox__panel',
    role: 'listbox',
  },
})
export class FrComboboxPanel {}

/** List slot for combobox. */
@Directive({
  selector: '[frComboboxList], frame-combobox-list',
  host: {
    class: 'frame-combobox__list',
  },
})
export class FrComboboxList {}

/** Empty-state slot for combobox results. */
@Directive({
  selector: '[frComboboxEmpty], frame-combobox-empty',
  host: {
    class: 'frame-combobox__empty',
    '[attr.hidden]': 'hidden() ? "" : null',
  },
})
export class FrComboboxEmpty {
  private readonly root = inject(FrComboboxRootLookup);

  protected hidden(): boolean {
    return this.root.visibleCount() > 0;
  }
}

/** Group slot for combobox. */
@Directive({
  selector: '[frComboboxGroup], frame-combobox-group',
  host: {
    class: 'frame-combobox__group',
    '[attr.hidden]': 'hidden() ? "" : null',
  },
})
export class FrComboboxGroup {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly root = inject(FrComboboxRootLookup);

  protected hidden(): boolean {
    this.root.visibleCount();

    const items = Array.from(this.elementRef.nativeElement.querySelectorAll('.frame-combobox__item'));
    return items.length > 0 && items.every((item) => item.hasAttribute('data-hidden'));
  }
}

/** Label slot for combobox. */
@Directive({
  selector: '[frComboboxLabel], frame-combobox-label',
  host: {
    class: 'frame-combobox__label',
  },
})
export class FrComboboxLabel {}

/** Separator slot for combobox. */
@Directive({
  selector: '[frComboboxSeparator], frame-combobox-separator',
  host: {
    class: 'frame-combobox__separator',
    // A listbox may only hold options and groups, so the line is not announced.
    role: 'none',
  },
})
export class FrComboboxSeparator {}

/** Collection host for combobox options. */
@Directive({
  selector: '[frComboboxCollection], frame-combobox-collection',
  host: {
    class: 'frame-combobox__collection',
  },
})
export class FrComboboxCollection {}

// Resolved by the root file to avoid a circular import in decorator metadata.
/** Base API for combobox root lookup. */
export abstract class FrComboboxRootLookup {
  abstract visibleCount(): number;
}

