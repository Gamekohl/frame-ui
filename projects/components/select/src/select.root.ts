import { CdkMenuTrigger } from '@angular/cdk/menu';
import {
  AfterViewChecked,
  DoCheck,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FrDropdownMenu } from '@frame-ui-ng/components/dropdown-menu';
import { FrDropdownMenuTrigger } from '@frame-ui-ng/components/dropdown-menu';
import { FrControlValueAccessor, provideDsValueAccessor } from '@frame-ui-ng/components/forms';
import { FrSelectContent } from './select.content';

export const FR_SELECT_INDICATOR_POSITIONS = ['start', 'end'] as const;
export type FrSelectIndicatorPosition = (typeof FR_SELECT_INDICATOR_POSITIONS)[number];

/** Select control backed by dropdown menu primitives. */
@Directive({
  selector: 'button[frSelect]',
  hostDirectives: [
    {
      directive: FrDropdownMenu,
      inputs: ['closeDelay', 'triggerMode'],
    },
    {
      directive: FrDropdownMenuTrigger,
    },
  ],
  providers: [provideDsValueAccessor(FrSelect)],
  host: {
    class: 'frame-select__trigger',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.disabled]': 'disabled() ? "" : null',
    'aria-autocomplete': 'none',
    // Bound because CdkMenuTrigger writes its own role and popup type to the host.
    '[attr.aria-haspopup]': 'menuTrigger.menuTemplateRef ? "listbox" : null',
    '[attr.role]': '"combobox"',
    type: 'button',
    '(blur)': 'handleBlur()',
  },
})
export class FrSelect<T = string>
  extends FrControlValueAccessor<T | null>
  implements AfterViewChecked, DoCheck
{
  protected readonly menuTrigger = inject(CdkMenuTrigger, { self: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly dropdownTrigger = inject(FrDropdownMenuTrigger);
  private readonly elementRef = inject<ElementRef<HTMLButtonElement>>(ElementRef);
  private readonly selectedLabel = signal<string | null>(null);
  private readonly labels = new Map<T | null, string>();
  private lastContent: FrSelectContent | null = null;
  private lastContentDebugVisible = false;
  private lastDebugVisible = false;
  private lastTriggerWidth = 0;
  private resizeObserver: ResizeObserver | null = null;

  readonly value = model<T | null>(null);
  readonly menuContent = input<FrSelectContent | null>(null, { alias: 'frSelect' });
  readonly debugVisible = input(false, { transform: booleanAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly indicatorPosition = input<FrSelectIndicatorPosition>('start');
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });
  readonly openChange = output<boolean>();

  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  readonly invalid = computed(() => this.showInvalid(this.invalidInput()));

  readonly displayValue = computed(() => {
    const value = this.value();

    if (value === null) {
      return null;
    }

    // An empty string without an item of its own is the usual start value of a form, not a choice.
    return this.selectedLabel() ?? this.labels.get(value) ?? (String(value) || null);
  });

  constructor() {
    super();

    this.menuTrigger.opened.pipe(takeUntilDestroyed()).subscribe(() => this.openChange.emit(true));
    this.menuTrigger.closed.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openChange.emit(false);
      this.markAsTouched();
    });

    effect(() => {
      if (this.disabled()) {
        this.dropdownTrigger.close();
      }
    });

    afterNextRender(() => this.syncContent());

    queueMicrotask(() => {
      this.syncContent();
      this.attachResizeObserver();
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
    });
  }

  ngDoCheck(): void {
    this.syncContent();
  }

  ngAfterViewChecked(): void {
    this.syncContent();
  }

  registerItem(value: T | null, label: string): void {
    this.labels.set(value, label);

    if (this.value() === value) {
      this.selectedLabel.set(label);
    }
  }

  selectValue(value: T | null, label: string): void {
    if (this.disabled()) {
      return;
    }

    this.labels.set(value, label);
    this.selectedLabel.set(label);
    this.value.set(value);
    this.notifyValueChange(value);
    this.markAsTouched();
  }

  protected setViewValue(value: T | null): void {
    this.value.set(value);

    if (value === null) {
      this.selectedLabel.set(null);
      return;
    }

    this.selectedLabel.set(this.labels.get(value) ?? null);
  }

  protected handleBlur(): void {
    // Opening the menu moves focus into it, which is not leaving the control.
    if (!this.menuTrigger.isOpen()) {
      this.markAsTouched();
    }
  }

  private attachResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const element = this.elementRef.nativeElement;

    this.resizeObserver = new ResizeObserver(() => {
      const content = this.resolveContent();
      content?.setTriggerWidth(element.offsetWidth);
    });
    this.resizeObserver.observe(element);
  }

  private syncContent(): void {
    const content = this.resolveContent();

    if (!content) {
      this.lastContent = null;
      this.dropdownTrigger.setMenuContentOverride(null);
      return;
    }

    const debugVisible = this.debugVisible();
    const contentDebugVisible = debugVisible || content.debugVisible();
    const triggerWidth = this.elementRef.nativeElement.offsetWidth;

    if (
      content === this.lastContent &&
      debugVisible === this.lastDebugVisible &&
      contentDebugVisible === this.lastContentDebugVisible &&
      triggerWidth === this.lastTriggerWidth
    ) {
      return;
    }

    content.select = this as FrSelect<unknown>;
    content.setDebugVisibleOverride(debugVisible ? true : null);
    content.setTriggerWidth(triggerWidth);
    content.ensureItemsRegistered();
    this.dropdownTrigger.setMenuContentOverride(content);

    if (content.isDebugVisible()) {
      queueMicrotask(() => this.dropdownTrigger.open());
    }

    this.lastContent = content;
    this.lastContentDebugVisible = contentDebugVisible;
    this.lastDebugVisible = debugVisible;
    this.lastTriggerWidth = triggerWidth;
  }

  private resolveContent(): FrSelectContent | null {
    return this.menuContent() ?? (this.dropdownTrigger.menuContent() as FrSelectContent | null);
  }
}


